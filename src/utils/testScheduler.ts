import { DesgloseUnidadTest, PreguntaPool, ProgresoPregunta } from '../types';
import { TEMARIO } from '../data';

export function barajar<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function tiempoUltimaRespuesta(st?: ProgresoPregunta): number {
  if (!st?.ultimaVezRespondida) return 0;
  const parsed = Date.parse(st.ultimaVezRespondida);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export interface ResumenCoberturaPool {
  total: number;
  respondidas: number;
  sinResponder: number;
  falladasPendientes: number;
  dominadas: number;
  todasRespondidas: boolean;
  todasDominadas: boolean;
}

export function analizarCoberturaPool(
  preguntas: PreguntaPool[],
  estado: Record<string, ProgresoPregunta>
): ResumenCoberturaPool {
  let respondidas = 0;
  let falladasPendientes = 0;
  let dominadas = 0;

  for (const p of preguntas) {
    const st = estado[p.id];
    const intentos = (st?.totalAciertos ?? 0) + (st?.totalFallos ?? 0);
    if (intentos > 0) respondidas += 1;
    if (st?.dominada) {
      dominadas += 1;
    } else if (st && st.totalFallos > 0) {
      falladasPendientes += 1;
    }
  }

  const total = preguntas.length;
  const sinResponder = Math.max(0, total - respondidas);

  return {
    total,
    respondidas,
    sinResponder,
    falladasPendientes,
    dominadas,
    todasRespondidas: total > 0 && sinResponder === 0,
    todasDominadas: total > 0 && dominadas === total,
  };
}

/**
 * Selección adaptativa sutil para tests:
 * - Mezcla de forma natural preguntas falladas pendientes (~25-35%) para reforzarlas hasta que queden dominadas.
 * - Reintroduce ocasionalmente preguntas ya acertadas/dominadas (~15-20%), priorizando las respondidas hace más tiempo, para comprobar la memoria.
 * - Completa el resto priorizando preguntas nuevas (sin responder) y en progreso (1 acierto seguido).
 * - Baraja el orden final y baraja también las opciones de cada pregunta de opción múltiple.
 */
export function seleccionarPreguntasAdaptativas(
  candidatas: PreguntaPool[],
  estado: Record<string, ProgresoPregunta>,
  limite: number,
  soloFalladas: boolean
): PreguntaPool[] {
  if (candidatas.length === 0 || limite <= 0) return [];
  const cantidadReal = Math.min(limite, candidatas.length);

  if (soloFalladas || cantidadReal >= candidatas.length) {
    return barajar(candidatas)
      .slice(0, cantidadReal)
      .map(barajarOpcionesPregunta);
  }

  const falladasPendientes: PreguntaPool[] = [];
  const nuevas: PreguntaPool[] = [];
  const enProgreso: PreguntaPool[] = [];
  const dominadas: PreguntaPool[] = [];

  for (const p of candidatas) {
    const st = estado[p.id];
    const intentos = (st?.totalAciertos ?? 0) + (st?.totalFallos ?? 0);
    if (!st || intentos === 0) {
      nuevas.push(p);
    } else if (!st.dominada && st.totalFallos > 0) {
      falladasPendientes.push(p);
    } else if (!st.dominada) {
      enProgreso.push(p);
    } else {
      dominadas.push(p);
    }
  }

  // Priorizar falladas: primero las que fallaron en el último intento y con más fallos, con ligera aleatoriedad
  const falladasOrdenadas = [...falladasPendientes].sort((a, b) => {
    const sa = estado[a.id];
    const sb = estado[b.id];
    const aUltimoFallo = sa?.ultimoResultado === 'fallo' ? 1 : 0;
    const bUltimoFallo = sb?.ultimoResultado === 'fallo' ? 1 : 0;
    if (aUltimoFallo !== bUltimoFallo) return bUltimoFallo - aUltimoFallo;
    const diffFallos = (sb?.totalFallos ?? 0) - (sa?.totalFallos ?? 0);
    if (diffFallos !== 0) return diffFallos;
    return tiempoUltimaRespuesta(sa) - tiempoUltimaRespuesta(sb);
  });

  // Priorizar dominadas y en progreso que llevan más tiempo sin repasarse
  const dominadasOrdenadas = [...dominadas].sort(
    (a, b) => tiempoUltimaRespuesta(estado[a.id]) - tiempoUltimaRespuesta(estado[b.id])
  );
  const enProgresoOrdenadas = [...enProgreso].sort(
    (a, b) => tiempoUltimaRespuesta(estado[a.id]) - tiempoUltimaRespuesta(estado[b.id])
  );
  const nuevasBarajadas = barajar(nuevas);

  const seleccionadas: PreguntaPool[] = [];
  const usados = new Set<string>();

  const agregarDesde = (lista: PreguntaPool[], maxAgregar: number) => {
    let added = 0;
    for (const p of lista) {
      if (added >= maxAgregar || seleccionadas.length >= cantidadReal) break;
      if (usados.has(p.id)) continue;
      usados.add(p.id);
      seleccionadas.push(p);
      added += 1;
    }
  };

  // Cuotas sutiles cuando hay variedad:
  // ~30% falladas pendientes (al menos 1 si existen y el test es >= 4)
  const cuotaFalladas =
    falladasOrdenadas.length > 0
      ? Math.max(1, Math.min(falladasOrdenadas.length, Math.round(cantidadReal * 0.3)))
      : 0;

  // ~18% repaso de memoria de preguntas ya dominadas (al menos 1 si existen y el test es >= 5)
  const cuotaRepasoMemoria =
    dominadasOrdenadas.length > 0 && cantidadReal >= 5
      ? Math.max(1, Math.min(dominadasOrdenadas.length, Math.round(cantidadReal * 0.18)))
      : dominadasOrdenadas.length > 0 && nuevasBarajadas.length === 0
        ? 1
        : 0;

  // Tomar una pequeña ventana superior barajada de falladas y dominadas para que no salga siempre exactamente la misma ordenación
  const poolFalladasTop = barajar(falladasOrdenadas.slice(0, Math.max(cuotaFalladas * 2, 4)));
  const poolDominadasTop = barajar(dominadasOrdenadas.slice(0, Math.max(cuotaRepasoMemoria * 2, 4)));

  agregarDesde(poolFalladasTop, cuotaFalladas);
  agregarDesde(poolDominadasTop, cuotaRepasoMemoria);

  // Rellenar el grueso con nuevas (sin ver), luego en progreso, luego restantes falladas y dominadas
  agregarDesde(nuevasBarajadas, cantidadReal - seleccionadas.length);
  agregarDesde(enProgresoOrdenadas, cantidadReal - seleccionadas.length);
  agregarDesde(falladasOrdenadas, cantidadReal - seleccionadas.length);
  agregarDesde(dominadasOrdenadas, cantidadReal - seleccionadas.length);

  return barajar(seleccionadas).map(barajarOpcionesPregunta);
}

export function barajarOpcionesPregunta(p: PreguntaPool): PreguntaPool {
  if (p.tipo !== 'multiple' || !p.opciones || p.opciones.length <= 1) return p;
  return {
    ...p,
    opciones: barajar(p.opciones),
  };
}

export function calcularDesgloseUnidades(
  preguntas: PreguntaPool[],
  evaluar: (p: PreguntaPool) => boolean
): DesgloseUnidadTest[] {
  const mapa = new Map<string, { aciertos: number; total: number }>();

  for (const p of preguntas) {
    const entry = mapa.get(p.unidadId) ?? { aciertos: 0, total: 0 };
    entry.total += 1;
    if (evaluar(p)) entry.aciertos += 1;
    mapa.set(p.unidadId, entry);
  }

  return Array.from(mapa.entries())
    .map(([unidadId, stats]) => {
      const info = TEMARIO.unidades.find((u) => u.id === unidadId);
      return {
        unidadId,
        unidadNumero: info?.numero ?? 0,
        unidadTitulo: info?.titulo ?? unidadId,
        aciertos: stats.aciertos,
        total: stats.total,
      };
    })
    .sort((a, b) => a.unidadNumero - b.unidadNumero);
}

export type EstadoColorUnidad = 'verde' | 'rojo' | 'gris';

export function obtenerEstadoColorUnidad(aciertos: number, total: number): EstadoColorUnidad {
  if (total <= 0) return 'gris';
  if (aciertos === total) return 'verde';
  if (aciertos === 0) return 'rojo';
  return 'gris';
}
