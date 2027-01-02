import {
  ProgresoUsuario,
  EstadoApartado,
  ProgresoPregunta,
  HistorialApartadoExamen,
  SesionExamenEjercicios,
  HistorialTest,
  PreguntaPool,
} from '../types';

export const LEGACY_MATES_STORAGE_KEY = 'matematicas_discretas_uax_progreso_v1';
export const THEME_STORAGE_KEY = 'uax_estudio_tema_v1';

export function cargarTemaGlobal(): 'claro' | 'oscuro' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'oscuro' || saved === 'claro') return saved;
    const legacyRaw = localStorage.getItem(LEGACY_MATES_STORAGE_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as Partial<ProgresoUsuario>;
      if (parsed.tema === 'oscuro' || parsed.tema === 'claro') return parsed.tema;
    }
  } catch {
    // ignore storage errors
  }
  return 'claro';
}

export function guardarTemaGlobal(tema: 'claro' | 'oscuro'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, tema);
  } catch {
    // ignore storage errors
  }
}

export function crearProgresoInicial(
  asignaturaId?: string,
  tema: 'claro' | 'oscuro' = cargarTemaGlobal()
): ProgresoUsuario {
  return {
    version: 1,
    ...(asignaturaId ? { asignaturaId } : {}),
    tema,
    ejerciciosEstado: {},
    ejerciciosExamenHistorial: {},
    historialExamenesEjercicios: [],
    preguntasEstado: {},
    historialTests: [],
    preguntasGeneradas: [],
    mejorRachaVF: 0,
    rachaActualVF: 0,
    flashcardsRevisadas: [],
    demostracionesCompletadas: [],
    emparejarCompletados: [],
    historialSimulacros: [],
    actualizadoEn: new Date().toISOString(),
  };
}

export function cargarProgreso(storageKey: string, asignaturaId?: string): ProgresoUsuario {
  const temaGlobal = cargarTemaGlobal();
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return crearProgresoInicial(asignaturaId, temaGlobal);
    const parsed = JSON.parse(raw) as Partial<ProgresoUsuario>;
    return {
      ...crearProgresoInicial(asignaturaId, temaGlobal),
      ...parsed,
      ...(asignaturaId ? { asignaturaId } : {}),
      tema: temaGlobal,
      ejerciciosEstado: parsed.ejerciciosEstado ?? {},
      ejerciciosExamenHistorial: parsed.ejerciciosExamenHistorial ?? {},
      historialExamenesEjercicios: Array.isArray(parsed.historialExamenesEjercicios)
        ? parsed.historialExamenesEjercicios
        : [],
      preguntasEstado: parsed.preguntasEstado ?? {},
      historialTests: Array.isArray(parsed.historialTests) ? parsed.historialTests : [],
      preguntasGeneradas: Array.isArray(parsed.preguntasGeneradas)
        ? parsed.preguntasGeneradas
        : [],
      flashcardsRevisadas: Array.isArray(parsed.flashcardsRevisadas)
        ? parsed.flashcardsRevisadas
        : [],
      demostracionesCompletadas: Array.isArray(parsed.demostracionesCompletadas)
        ? parsed.demostracionesCompletadas
        : [],
      emparejarCompletados: Array.isArray(parsed.emparejarCompletados)
        ? parsed.emparejarCompletados
        : [],
      historialSimulacros: Array.isArray(parsed.historialSimulacros)
        ? parsed.historialSimulacros
        : [],
    };
  } catch {
    return crearProgresoInicial(asignaturaId, temaGlobal);
  }
}

export function guardarProgreso(storageKey: string, progreso: ProgresoUsuario): void {
  try {
    const actualizado: ProgresoUsuario = {
      ...progreso,
      actualizadoEn: new Date().toISOString(),
    };
    localStorage.setItem(storageKey, JSON.stringify(actualizado));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function registrarResultadoPregunta(
  prev: ProgresoUsuario,
  preguntaId: string,
  correcta: boolean
): ProgresoUsuario {
  const ahora = new Date().toISOString();
  const actual: ProgresoPregunta = prev.preguntasEstado[preguntaId] ?? {
    aciertosSeguidos: 0,
    totalAciertos: 0,
    totalFallos: 0,
    dominada: false,
    ultimoResultado: null,
  };

  const nuevosSeguidos = correcta ? actual.aciertosSeguidos + 1 : 0;
  const dominada = correcta ? actual.dominada || nuevosSeguidos >= 2 : false;

  const siguiente: ProgresoPregunta = {
    aciertosSeguidos: nuevosSeguidos,
    totalAciertos: actual.totalAciertos + (correcta ? 1 : 0),
    totalFallos: actual.totalFallos + (correcta ? 0 : 1),
    dominada,
    ultimoResultado: correcta ? 'acierto' : 'fallo',
    ultimaVezRespondida: ahora,
  };

  return {
    ...prev,
    preguntasEstado: {
      ...prev.preguntasEstado,
      [preguntaId]: siguiente,
    },
    actualizadoEn: ahora,
  };
}

export function guardarHistorialTest(
  prev: ProgresoUsuario,
  entrada: Omit<HistorialTest, 'id' | 'fecha'>
): ProgresoUsuario {
  const ahora = new Date().toISOString();
  const nueva: HistorialTest = {
    ...entrada,
    id: `test-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    fecha: ahora,
  };
  return {
    ...prev,
    historialTests: [nueva, ...prev.historialTests].slice(0, 100),
    actualizadoEn: ahora,
  };
}

export function agregarPreguntasGeneradas(
  prev: ProgresoUsuario,
  nuevas: PreguntaPool[]
): ProgresoUsuario {
  if (nuevas.length === 0) return prev;
  const idsExistentes = new Set(prev.preguntasGeneradas.map((p) => p.id));
  const filtradas = nuevas.filter((p) => !idsExistentes.has(p.id));
  return {
    ...prev,
    preguntasGeneradas: [...prev.preguntasGeneradas, ...filtradas],
    actualizadoEn: new Date().toISOString(),
  };
}

export function reiniciarEjerciciosProgreso(
  prev: ProgresoUsuario,
  apartadoIds?: string[]
): ProgresoUsuario {
  const ahora = new Date().toISOString();
  if (!apartadoIds || apartadoIds.length === 0) {
    return {
      ...prev,
      ejerciciosEstado: {},
      ejerciciosExamenHistorial: {},
      historialExamenesEjercicios: [],
      actualizadoEn: ahora,
    };
  }
  const setIds = new Set(apartadoIds);
  const nuevoEstado: Record<string, EstadoApartado> = {};
  for (const [k, v] of Object.entries(prev.ejerciciosEstado)) {
    if (!setIds.has(k)) nuevoEstado[k] = v;
  }
  const nuevoHist: Record<string, HistorialApartadoExamen> = {};
  for (const [k, v] of Object.entries(prev.ejerciciosExamenHistorial)) {
    if (!setIds.has(k)) nuevoHist[k] = v;
  }
  return {
    ...prev,
    ejerciciosEstado: nuevoEstado,
    ejerciciosExamenHistorial: nuevoHist,
    actualizadoEn: ahora,
  };
}

export function reiniciarTestsProgreso(
  prev: ProgresoUsuario,
  incluirGeneradas = false
): ProgresoUsuario {
  return {
    ...prev,
    preguntasEstado: {},
    historialTests: [],
    historialSimulacros: [],
    preguntasGeneradas: incluirGeneradas ? [] : prev.preguntasGeneradas,
    actualizadoEn: new Date().toISOString(),
  };
}

export function actualizarEstadoApartado(
  prev: ProgresoUsuario,
  apartadoId: string,
  estado: EstadoApartado
): ProgresoUsuario {
  return {
    ...prev,
    ejerciciosEstado: {
      ...prev.ejerciciosEstado,
      [apartadoId]: estado,
    },
    actualizadoEn: new Date().toISOString(),
  };
}

export function registrarIntentoExamenApartado(
  prev: ProgresoUsuario,
  apartadoId: string,
  correcto: boolean,
  autoevaluado: boolean
): ProgresoUsuario {
  const actual: HistorialApartadoExamen = prev.ejerciciosExamenHistorial[apartadoId] ?? {
    intentos: 0,
    aciertos: 0,
    fallos: 0,
    ultimoResultado: correcto ? 'acierto' : 'fallo',
    ultimaFecha: new Date().toISOString(),
    autoevaluado,
  };

  const actualizado: HistorialApartadoExamen = {
    intentos: actual.intentos + 1,
    aciertos: actual.aciertos + (correcto ? 1 : 0),
    fallos: actual.fallos + (correcto ? 0 : 1),
    ultimoResultado: correcto ? 'acierto' : 'fallo',
    ultimaFecha: new Date().toISOString(),
    autoevaluado,
  };

  return {
    ...prev,
    ejerciciosEstado: {
      ...prev.ejerciciosEstado,
      [apartadoId]: correcto ? 'dominado' : 'me_cuesta',
    },
    ejerciciosExamenHistorial: {
      ...prev.ejerciciosExamenHistorial,
      [apartadoId]: actualizado,
    },
    actualizadoEn: new Date().toISOString(),
  };
}

export function guardarSesionExamenEjercicios(
  prev: ProgresoUsuario,
  sesion: Omit<SesionExamenEjercicios, 'fecha'>
): ProgresoUsuario {
  const nueva: SesionExamenEjercicios = {
    ...sesion,
    fecha: new Date().toISOString(),
  };
  return {
    ...prev,
    historialExamenesEjercicios: [nueva, ...prev.historialExamenesEjercicios].slice(0, 30),
    actualizadoEn: new Date().toISOString(),
  };
}

export function exportarProgresoJSON(progreso: ProgresoUsuario, asignaturaId?: string): void {
  const payload: ProgresoUsuario = {
    ...progreso,
    ...(asignaturaId ? { asignaturaId } : {}),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = asignaturaId ? `progreso-${asignaturaId}.json` : 'progreso.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export interface ResultadoValidacionImportacion {
  progreso: ProgresoUsuario | null;
  error?: string;
}

export function validarProgresoImportado(
  data: unknown,
  asignaturaEsperadaId?: string
): ResultadoValidacionImportacion {
  if (!data || typeof data !== 'object') {
    return { progreso: null, error: 'El archivo no tiene un formato válido de progreso JSON.' };
  }
  const obj = data as Partial<ProgresoUsuario>;
  if (typeof obj.version !== 'number') {
    return { progreso: null, error: 'El archivo no tiene un formato válido de progreso JSON.' };
  }
  if (
    asignaturaEsperadaId &&
    typeof obj.asignaturaId === 'string' &&
    obj.asignaturaId !== asignaturaEsperadaId
  ) {
    return {
      progreso: null,
      error: `Este archivo pertenece a otra asignatura («${obj.asignaturaId}»). Cada asignatura mantiene su progreso separado.`,
    };
  }
  return {
    progreso: {
      ...crearProgresoInicial(asignaturaEsperadaId),
      ...obj,
      ...(asignaturaEsperadaId ? { asignaturaId: asignaturaEsperadaId } : {}),
      ejerciciosEstado:
        obj.ejerciciosEstado && typeof obj.ejerciciosEstado === 'object'
          ? obj.ejerciciosEstado
          : {},
      ejerciciosExamenHistorial:
        obj.ejerciciosExamenHistorial && typeof obj.ejerciciosExamenHistorial === 'object'
          ? obj.ejerciciosExamenHistorial
          : {},
      historialExamenesEjercicios: Array.isArray(obj.historialExamenesEjercicios)
        ? obj.historialExamenesEjercicios
        : [],
      preguntasEstado:
        obj.preguntasEstado && typeof obj.preguntasEstado === 'object'
          ? obj.preguntasEstado
          : {},
      historialTests: Array.isArray(obj.historialTests) ? obj.historialTests : [],
      preguntasGeneradas: Array.isArray(obj.preguntasGeneradas) ? obj.preguntasGeneradas : [],
      flashcardsRevisadas: Array.isArray(obj.flashcardsRevisadas) ? obj.flashcardsRevisadas : [],
      demostracionesCompletadas: Array.isArray(obj.demostracionesCompletadas)
        ? obj.demostracionesCompletadas
        : [],
      emparejarCompletados: Array.isArray(obj.emparejarCompletados)
        ? obj.emparejarCompletados
        : [],
      historialSimulacros: Array.isArray(obj.historialSimulacros) ? obj.historialSimulacros : [],
      actualizadoEn: new Date().toISOString(),
    },
  };
}
