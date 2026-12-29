import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  ShieldAlert,
  Info,
  Eye,
  Play,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  SkipForward,
  FastForward,
  Delete,
  Eraser,
  BookOpen,
  GitBranch,
  Calculator,
  Star,
} from 'lucide-react';
import { ApartadoEjercicio, EjercicioClase, ProgresoUsuario } from '../types';
import { MathText, MathFormula } from './MathText';
import { DatosEnunciadoPanel } from './DatosEnunciadoPanel';
import { VennThreeSetsDiagram, VennExamDiagram } from './SvgDiagrams';
import { ExerciseGraphDiagram } from './GraphDiagrams';
import { InlineCalculator } from './InlineCalculator';
import { ImportanteBadge } from './ImportanteBadge';
import {
  CombinatoricsFormulasPanel,
  CombinatoricsTreeModal,
  obtenerGuiaCombinatoria,
} from './CombinatoricsHelper';
import {
  RespuestaExamenUsuario,
  ResultadoValidacion,
  tieneRespuestaIngresada,
  validarRespuestaApartado,
} from '../utils/examValidator';

export interface EjercicioConUnidad extends EjercicioClase {
  unidadId: string;
  unidadNumero: number;
  unidadTitulo: string;
}

interface ItemExamen {
  ejercicio: EjercicioConUnidad;
  apartado: ApartadoEjercicio;
}

interface EstadoCorreccionItem {
  corregido: boolean;
  omitido?: boolean;
  solucionReveladaParaAuto?: boolean;
  correcto?: boolean;
  detalle?: string;
  veredictoBooleanoCorrecto?: boolean;
  autoevaluado?: boolean;
}

interface EjerciciosExamenViewProps {
  ejerciciosDisponibles: EjercicioConUnidad[];
  unidadLabel: string;
  progreso: ProgresoUsuario;
  onRegistrarIntento: (apartadoId: string, correcto: boolean, autoevaluado: boolean) => void;
  onGuardarSesion: (aciertos: number, fallos: number, total: number, unidadLabel: string) => void;
}

type AlcanceExamen = 'todos' | 'importantes' | 'pendientes_fallados' | 'seleccion';
type FlujoCorreccion = 'instante' | 'al_final';
type FaseExamen = 'config' | 'en_curso' | 'resumen';

function barajar<T>(arr: T[]): T[] {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

export const EjerciciosExamenView: React.FC<EjerciciosExamenViewProps> = ({
  ejerciciosDisponibles,
  unidadLabel,
  progreso,
  onRegistrarIntento,
  onGuardarSesion,
}) => {
  const [fase, setFase] = useState<FaseExamen>('config');
  const [alcance, setAlcance] = useState<AlcanceExamen>('todos');
  const [ejerciciosElegidos, setEjerciciosElegidos] = useState<string[]>(() =>
    ejerciciosDisponibles.map((e) => e.id)
  );
  const [ordenAleatorio, setOrdenAleatorio] = useState(false);
  const [flujo, setFlujo] = useState<FlujoCorreccion>('instante');

  const [items, setItems] = useState<ItemExamen[]>([]);
  const [indiceActual, setIndiceActual] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, RespuestaExamenUsuario>>({});
  const [correcciones, setCorrecciones] = useState<Record<string, EstadoCorreccionItem>>({});
  const [sesionGuardada, setSesionGuardada] = useState(false);
  const [expandidosResumen, setExpandidosResumen] = useState<Record<string, boolean>>({});
  const [desgloseAbierto, setDesgloseAbierto] = useState<Record<string, boolean>>({});
  const [mostrarFormulasComb, setMostrarFormulasComb] = useState(false);
  const [modalArbolCombAbierto, setModalArbolCombAbierto] = useState(false);
  const [sesionExamenId, setSesionExamenId] = useState(0);
  const [formulaMountSeq, setFormulaMountSeq] = useState(0);

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  // Asegurar que la selección de ejercicios se mantiene coherente al cambiar el filtro de unidad
  const idsDisponibles = useMemo(
    () => new Set(ejerciciosDisponibles.map((e) => e.id)),
    [ejerciciosDisponibles]
  );

  const ejerciciosElegidosValidos = useMemo(() => {
    const filtrados = ejerciciosElegidos.filter((id) => idsDisponibles.has(id));
    return filtrados.length > 0 ? filtrados : ejerciciosDisponibles.map((e) => e.id);
  }, [ejerciciosElegidos, idsDisponibles, ejerciciosDisponibles]);

  const todosLosItemsDisponibles = useMemo<ItemExamen[]>(() => {
    return ejerciciosDisponibles
      .filter((ejercicio) => !ejercicio.noHacer)
      .flatMap((ejercicio) =>
        ejercicio.apartados
          .filter((apartado) => !apartado.noHacer)
          .map((apartado) => ({ ejercicio, apartado }))
      );
  }, [ejerciciosDisponibles]);

  const itemsImportantesDisponibles = useMemo<ItemExamen[]>(() => {
    return todosLosItemsDisponibles.filter(({ ejercicio }) => Boolean(ejercicio.importante));
  }, [todosLosItemsDisponibles]);

  const itemsCandidatos = useMemo<ItemExamen[]>(() => {
    if (alcance === 'importantes') {
      return itemsImportantesDisponibles;
    }
    if (alcance === 'pendientes_fallados') {
      return todosLosItemsDisponibles.filter(({ apartado }) => {
        const estado = progreso.ejerciciosEstado[apartado.id] ?? 'pendiente';
        const hist = progreso.ejerciciosExamenHistorial[apartado.id];
        return estado !== 'dominado' || hist?.ultimoResultado === 'fallo';
      });
    }
    if (alcance === 'seleccion') {
      const setElegidos = new Set(ejerciciosElegidosValidos);
      return todosLosItemsDisponibles.filter(({ ejercicio }) => setElegidos.has(ejercicio.id));
    }
    return todosLosItemsDisponibles;
  }, [
    alcance,
    todosLosItemsDisponibles,
    itemsImportantesDisponibles,
    ejerciciosElegidosValidos,
    progreso.ejerciciosEstado,
    progreso.ejerciciosExamenHistorial,
  ]);

  const estadisticasHistoricas = useMemo(() => {
    let intentos = 0;
    let aciertos = 0;
    let fallos = 0;
    for (const { apartado } of todosLosItemsDisponibles) {
      const h = progreso.ejerciciosExamenHistorial[apartado.id];
      if (h) {
        intentos += h.intentos;
        aciertos += h.aciertos;
        fallos += h.fallos;
      }
    }
    return { intentos, aciertos, fallos };
  }, [todosLosItemsDisponibles, progreso.ejerciciosExamenHistorial]);

  const iniciarExamen = (listaBase?: ItemExamen[]) => {
    const origen = listaBase ?? itemsCandidatos;
    if (origen.length === 0) return;
    const ordenados = ordenAleatorio && !listaBase ? barajar(origen) : [...origen];
    setItems(ordenados);
    setIndiceActual(0);
    setRespuestas({});
    setCorrecciones({});
    setSesionGuardada(false);
    setExpandidosResumen({});
    setDesgloseAbierto({});
    setMostrarFormulasComb(false);
    setModalArbolCombAbierto(false);
    setSesionExamenId((s) => s + 1);
    setFormulaMountSeq(0);
    setFase('en_curso');
  };

  const toggleEjercicioElegido = (id: string) => {
    setEjerciciosElegidos((prev) => {
      const base = prev.filter((x) => idsDisponibles.has(x));
      if (base.includes(id)) {
        return base.filter((x) => x !== id);
      }
      return [...base, id];
    });
  };

  const actualizarRespuesta = (apartadoId: string, parcial: Partial<RespuestaExamenUsuario>) => {
    setRespuestas((prev) => ({
      ...prev,
      [apartadoId]: {
        ...(prev[apartadoId] ?? {}),
        ...parcial,
      },
    }));
  };

  const toggleElementoConjunto = (apartadoId: string, elemento: string) => {
    const actual = respuestas[apartadoId] ?? {};
    const seleccion = new Set(actual.conjuntoSeleccion ?? []);
    if (seleccion.has(elemento)) {
      seleccion.delete(elemento);
    } else {
      seleccion.add(elemento);
    }
    const listaOrdenada = [...seleccion].sort((a, b) => Number(a) - Number(b));
    actualizarRespuesta(apartadoId, {
      conjuntoSeleccion: listaOrdenada,
      conjuntoVacioMarcado: false,
      conjuntoTexto: listaOrdenada.length > 0 ? `{${listaOrdenada.join(', ')}}` : '',
    });
  };

  const marcarConjuntoVacio = (apartadoId: string) => {
    const actual = respuestas[apartadoId] ?? {};
    const nuevoVacio = !actual.conjuntoVacioMarcado;
    actualizarRespuesta(apartadoId, {
      conjuntoSeleccion: [],
      conjuntoVacioMarcado: nuevoVacio,
      conjuntoTexto: nuevoVacio ? '∅' : '',
    });
  };

  const insertarSimboloEnCampo = (
    apartadoId: string,
    campo: 'tuplasTexto' | 'expresionTexto',
    simbolo: string
  ) => {
    const actual = respuestas[apartadoId]?.[campo] ?? '';
    const el = inputRef.current;
    if (el) {
      const start = el.selectionStart ?? actual.length;
      const end = el.selectionEnd ?? actual.length;
      const nuevo = actual.slice(0, start) + simbolo + actual.slice(end);
      actualizarRespuesta(apartadoId, { [campo]: nuevo });
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(start + simbolo.length, start + simbolo.length);
      });
    } else {
      actualizarRespuesta(apartadoId, { [campo]: actual + simbolo });
    }
  };

  const agregarTokenExpresion = (apartadoId: string, simbolo: string) => {
    setRespuestas((prev) => {
      const actual = prev[apartadoId] ?? {};
      const nuevos = [...(actual.expresionTokens ?? []), simbolo];
      return {
        ...prev,
        [apartadoId]: {
          ...actual,
          expresionTokens: nuevos,
          expresionTexto: nuevos.join(''),
        },
      };
    });
  };

  const quitarUltimoTokenExpresion = (apartadoId: string) => {
    setRespuestas((prev) => {
      const actual = prev[apartadoId] ?? {};
      const actuales = actual.expresionTokens ?? [];
      if (actuales.length === 0) return prev;
      const nuevos = actuales.slice(0, -1);
      return {
        ...prev,
        [apartadoId]: {
          ...actual,
          expresionTokens: nuevos,
          expresionTexto: nuevos.join(''),
        },
      };
    });
  };

  const quitarTokenExpresionEn = (apartadoId: string, idx: number) => {
    setRespuestas((prev) => {
      const actual = prev[apartadoId] ?? {};
      const actuales = actual.expresionTokens ?? [];
      if (idx < 0 || idx >= actuales.length) return prev;
      const nuevos = actuales.filter((_, i) => i !== idx);
      return {
        ...prev,
        [apartadoId]: {
          ...actual,
          expresionTokens: nuevos,
          expresionTexto: nuevos.join(''),
        },
      };
    });
  };

  const limpiarTokensExpresion = (apartadoId: string) => {
    actualizarRespuesta(apartadoId, {
      expresionTokens: [],
      expresionTexto: '',
    });
  };

  const comprobarApartadoDeterminista = (item: ItemExamen) => {
    const ev = item.apartado.evaluacion;
    if (!ev || ev.tipo === 'autoevaluacion') return;

    const resp = respuestas[item.apartado.id] ?? {};
    const res: ResultadoValidacion = validarRespuestaApartado(resp, ev);

    setCorrecciones((prev) => ({
      ...prev,
      [item.apartado.id]: {
        corregido: true,
        omitido: false,
        correcto: res.correcto,
        detalle: res.detalle,
        autoevaluado: false,
      },
    }));

    onRegistrarIntento(item.apartado.id, res.correcto, false);
  };

  const revelarAutoevaluacion = (item: ItemExamen) => {
    const ev = item.apartado.evaluacion;
    const resp = respuestas[item.apartado.id] ?? {};
    let veredictoBooleanoCorrecto: boolean | undefined;

    if (ev && typeof ev.respuestaBooleana === 'boolean' && typeof resp.booleano === 'boolean') {
      veredictoBooleanoCorrecto = resp.booleano === ev.respuestaBooleana;
    }

    setCorrecciones((prev) => ({
      ...prev,
      [item.apartado.id]: {
        ...(prev[item.apartado.id] ?? {}),
        corregido: false,
        omitido: false,
        solucionReveladaParaAuto: true,
        veredictoBooleanoCorrecto,
        autoevaluado: true,
      },
    }));
  };

  const registrarAutoevaluacion = (apartadoId: string, correcto: boolean) => {
    setCorrecciones((prev) => ({
      ...prev,
      [apartadoId]: {
        ...(prev[apartadoId] ?? {}),
        corregido: true,
        omitido: false,
        solucionReveladaParaAuto: true,
        correcto,
        detalle: correcto
          ? 'Marcado como correcto en tu autocorrección.'
          : 'Marcado como incorrecto o incompleto para repasar.',
        autoevaluado: true,
      },
    }));

    onRegistrarIntento(apartadoId, correcto, true);
  };

  const finalizarYCorregirTodo = (correccionesBase?: Record<string, EstadoCorreccionItem>) => {
    const nuevasCorrecciones: Record<string, EstadoCorreccionItem> = {
      ...(correccionesBase ?? correcciones),
    };

    let aciertosAuto = 0;
    let fallosAuto = 0;
    let hayPendientesAutoeval = false;

    for (const item of items) {
      const id = item.apartado.id;
      const existente = nuevasCorrecciones[id];
      const ev = item.apartado.evaluacion;
      const resp = respuestas[id] ?? {};

      if (existente?.omitido && (ev?.tipo === 'autoevaluacion' || !tieneRespuestaIngresada(resp, ev))) {
        continue;
      }

      if (existente?.corregido && !existente.omitido) {
        if (existente.correcto) aciertosAuto++;
        else fallosAuto++;
        continue;
      }

      if (!ev || ev.tipo === 'autoevaluacion') {
        hayPendientesAutoeval = true;
        let veredictoBooleanoCorrecto: boolean | undefined;
        if (ev && typeof ev.respuestaBooleana === 'boolean' && typeof resp.booleano === 'boolean') {
          veredictoBooleanoCorrecto = resp.booleano === ev.respuestaBooleana;
        }
        nuevasCorrecciones[id] = {
          corregido: false,
          omitido: false,
          solucionReveladaParaAuto: true,
          veredictoBooleanoCorrecto,
          autoevaluado: true,
        };
      } else {
        const res = validarRespuestaApartado(resp, ev);
        nuevasCorrecciones[id] = {
          corregido: true,
          omitido: false,
          correcto: res.correcto,
          detalle: res.detalle,
          autoevaluado: false,
        };
        onRegistrarIntento(id, res.correcto, false);
        if (res.correcto) aciertosAuto++;
        else fallosAuto++;
      }
    }

    setCorrecciones(nuevasCorrecciones);

    const evaluados = aciertosAuto + fallosAuto;
    if (!hayPendientesAutoeval && !sesionGuardada && evaluados > 0) {
      onGuardarSesion(aciertosAuto, fallosAuto, evaluados, unidadLabel);
      setSesionGuardada(true);
    }

    setFase('resumen');
  };

  // Si en el resumen se termina de autocorregir la última demostración pendiente, guardar sesión automáticamente
  const registrarAutoevaluacionEnResumen = (apartadoId: string, correcto: boolean) => {
    const siguiente: Record<string, EstadoCorreccionItem> = {
      ...correcciones,
      [apartadoId]: {
        ...(correcciones[apartadoId] ?? {}),
        corregido: true,
        omitido: false,
        solucionReveladaParaAuto: true,
        correcto,
        detalle: correcto
          ? 'Marcado como correcto en tu autocorrección.'
          : 'Marcado como incorrecto o incompleto para repasar.',
        autoevaluado: true,
      },
    };
    setCorrecciones(siguiente);
    onRegistrarIntento(apartadoId, correcto, true);

    const todosCorregidos = items.every((it) => siguiente[it.apartado.id]?.corregido);
    if (todosCorregidos && !sesionGuardada) {
      const ac = items.filter((it) => siguiente[it.apartado.id]?.correcto === true).length;
      const fa = items.filter(
        (it) => siguiente[it.apartado.id]?.correcto === false && !siguiente[it.apartado.id]?.omitido
      ).length;
      if (ac + fa > 0) {
        onGuardarSesion(ac, fa, ac + fa, unidadLabel);
        setSesionGuardada(true);
      }
    }
  };

  // ====== FASE 1: CONFIGURACIÓN ======
  if (fase === 'config') {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-sky-700 dark:text-sky-400">
                <ClipboardCheck className="w-4 h-4" />
                <span>Modo Examen — Sin pistas ni soluciones a la vista</span>
              </div>
              <h2 className="font-serif text-xl md:text-2xl font-semibold text-slate-900 dark:text-slate-50">
                Configura tu examen de ejercicios ({unidadLabel})
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                Responde directamente según cada tipo de ejercicio (Verdadero/Falso, cálculo numérico, conjuntos, producto cartesiano o demostraciones en papel con autocorrección). Al corregir verás el resultado en verde o rojo junto con la explicación paso a paso.
              </p>
            </div>

            {estadisticasHistoricas.intentos > 0 && (
              <div className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs space-y-0.5 shrink-0">
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  Histórico en {unidadLabel}
                </p>
                <p className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  <span className="text-emerald-700 dark:text-emerald-400">
                    {estadisticasHistoricas.aciertos} bien
                  </span>{' '}
                  ·{' '}
                  <span className="text-rose-700 dark:text-rose-400">
                    {estadisticasHistoricas.fallos} mal
                  </span>
                </p>
              </div>
            )}
          </div>

          {/* 1. Qué apartados incluir */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              1. Qué ejercicios practicar
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                {
                  id: 'todos' as const,
                  label: `Todos los apartados (${todosLosItemsDisponibles.length})`,
                },
                {
                  id: 'importantes' as const,
                  label: `Solo importantes (${itemsImportantesDisponibles.length})`,
                },
                {
                  id: 'pendientes_fallados' as const,
                  label: `Pendientes o fallados (${
                    todosLosItemsDisponibles.filter(({ apartado }) => {
                      const st = progreso.ejerciciosEstado[apartado.id] ?? 'pendiente';
                      const h = progreso.ejerciciosExamenHistorial[apartado.id];
                      return st !== 'dominado' || h?.ultimoResultado === 'fallo';
                    }).length
                  })`,
                },
                {
                  id: 'seleccion' as const,
                  label: 'Elegir ejercicios concretos',
                },
              ].map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setAlcance(op.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    alcance === op.id
                      ? op.id === 'importantes'
                        ? 'border-amber-600 bg-amber-500 text-white dark:border-amber-500 dark:bg-amber-600'
                        : 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                      : op.id === 'importantes'
                        ? 'border-amber-400/90 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-950/40'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {op.id === 'importantes' && (
                    <Star
                      className={`w-3.5 h-3.5 shrink-0 ${
                        alcance === 'importantes'
                          ? 'fill-white text-white'
                          : 'fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400'
                      }`}
                    />
                  )}
                  <span>{op.label}</span>
                </button>
              ))}
            </div>

            {alcance === 'seleccion' && (
              <div className="pt-2 space-y-2">
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setEjerciciosElegidos(ejerciciosDisponibles.map((e) => e.id))}
                    className="text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Seleccionar todos
                  </button>
                  <button
                    type="button"
                    onClick={() => setEjerciciosElegidos([])}
                    className="text-slate-500 dark:text-slate-400 hover:underline cursor-pointer"
                  >
                    Limpiar selección
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ejerciciosDisponibles.map((ej) => {
                    const activo = ejerciciosElegidos.includes(ej.id);
                    return (
                      <button
                        key={ej.id}
                        type="button"
                        onClick={() => toggleEjercicioElegido(ej.id)}
                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                          activo
                            ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/30 text-slate-900 dark:text-slate-100'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-400'
                        }`}
                      >
                        <div className="text-xs space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5 font-mono font-semibold text-sky-700 dark:text-sky-400">
                            <span>
                              U{ej.unidadNumero} · Ej. {ej.numero}
                            </span>
                            {ej.importante && <ImportanteBadge size="xs" />}
                          </div>
                          <div className="line-clamp-1 font-medium">
                            <MathText text={ej.titulo} disableGlossaryRefs />
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                          {ej.apartados.length} ap.
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 2. Flujo de corrección y orden */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                2. Cuándo corregir
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFlujo('instante')}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    flujo === 'instante'
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Al instante (tras cada apartado)
                </button>
                <button
                  type="button"
                  onClick={() => setFlujo('al_final')}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    flujo === 'al_final'
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Al finalizar todo el bloque
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                3. Orden de las preguntas
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setOrdenAleatorio(false)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    !ordenAleatorio
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  En orden oficial
                </button>
                <button
                  type="button"
                  onClick={() => setOrdenAleatorio(true)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    ordenAleatorio
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  Orden aleatorio
                </button>
              </div>
            </div>
          </div>

          {/* Nota de honestidad para ejercicios en papel */}
          <div className="p-4 rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 text-xs md:text-sm text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
            <p className="leading-relaxed">
              <strong>Sobre las demostraciones y contraejemplos:</strong> en esos apartados deberás resolverlos primero en papel y después mostrar la solución para autocorregirte. Es muy importante que seas totalmente sincero al marcar si lo hiciste bien o mal, ya que tu historial de fallos y dominio depende de esa honestidad.
            </p>
          </div>

          {/* Botón iniciar */}
          <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {itemsCandidatos.length === 0
                ? alcance === 'importantes'
                  ? `No hay ejercicios marcados como importantes en ${unidadLabel}. Selecciona «Todas las unidades» o una unidad con ejercicios importantes (U2, U4, U5 o U6).`
                  : 'No hay apartados disponibles con el filtro actual (¡todos dominados!).'
                : `Se incluirán ${itemsCandidatos.length} apartados sin pistas ni cronómetro obligatorio.`}
            </p>
            <button
              type="button"
              disabled={itemsCandidatos.length === 0}
              onClick={() => iniciarExamen()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Comenzar examen ({itemsCandidatos.length})</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ====== FASE 3: RESUMEN FINAL ======
  if (fase === 'resumen') {
    const pendientesAuto = items.filter((it) => !correcciones[it.apartado.id]?.corregido);
    const aciertos = items.filter((it) => correcciones[it.apartado.id]?.correcto === true).length;
    const fallos = items.filter(
      (it) =>
        correcciones[it.apartado.id]?.correcto === false && !correcciones[it.apartado.id]?.omitido
    ).length;
    const itemsFallados = items.filter(
      (it) =>
        correcciones[it.apartado.id]?.correcto === false && !correcciones[it.apartado.id]?.omitido
    );
    const itemsSaltados = items.filter((it) => correcciones[it.apartado.id]?.omitido === true);
    const evaluados = aciertos + fallos;
    const porcentaje = evaluados > 0 ? Math.round((aciertos / evaluados) * 100) : 0;

    return (
      <div className="space-y-6">
        <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Resumen del Modo Examen · {unidadLabel}
              </p>
              <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-slate-50">
                {pendientesAuto.length > 0
                  ? `Faltan ${pendientesAuto.length} demostraciones por autocorregir`
                  : evaluados === 0
                    ? `Sesión finalizada (${itemsSaltados.length} saltados)`
                    : `Resultado final: ${aciertos} de ${evaluados} (${porcentaje}%)`}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {itemsFallados.length > 0 && pendientesAuto.length === 0 && (
                <button
                  type="button"
                  onClick={() => iniciarExamen(itemsFallados)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-500 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Repetir fallados ({itemsFallados.length})</span>
                </button>
              )}
              {itemsSaltados.length > 0 && pendientesAuto.length === 0 && (
                <button
                  type="button"
                  onClick={() => iniciarExamen(itemsSaltados)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>Practicar saltados ({itemsSaltados.length})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setFase('config')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Configurar otro examen
              </button>
            </div>
          </div>

          <div
            className={`grid gap-3 ${
              itemsSaltados.length > 0 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
            }`}
          >
            <div className="p-3.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/20">
              <p className="text-xs text-emerald-800 dark:text-emerald-400">Correctos</p>
              <p className="font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
                {aciertos}
              </p>
            </div>
            <div className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/20">
              <p className="text-xs text-rose-800 dark:text-rose-400">Fallados</p>
              <p className="font-mono text-2xl font-semibold text-rose-700 dark:text-rose-300 tabular-nums mt-0.5">
                {fallos}
              </p>
            </div>
            {itemsSaltados.length > 0 && (
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">Saltados</p>
                <p className="font-mono text-2xl font-semibold text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                  {itemsSaltados.length}
                </p>
              </div>
            )}
            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pendientesAuto.length > 0 ? 'Por autocorregir' : 'Precisión'}
              </p>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {pendientesAuto.length > 0 ? pendientesAuto.length : evaluados > 0 ? `${porcentaje}%` : '—'}
              </p>
            </div>
          </div>

          {pendientesAuto.length > 0 && (
            <div className="p-3.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Revisa abajo los apartados marcados como «Pendiente de autocorrección», compáralos con lo que escribiste en papel y responde con sinceridad para guardar la sesión en tu histórico.
              </p>
            </div>
          )}
        </div>

        {/* Lista detallada de cada apartado del examen */}
        <div className="space-y-3">
          {items.map((item, idx) => {
            const corr = correcciones[item.apartado.id];
            const pendiente = !corr?.corregido;
            const omitido = Boolean(corr?.omitido);
            const abierto = Boolean(expandidosResumen[item.apartado.id]) || pendiente;
            const borderClass = pendiente
              ? 'border-amber-300 dark:border-amber-800'
              : omitido
                ? 'border-slate-200 dark:border-slate-800'
                : corr.correcto
                  ? 'border-emerald-300 dark:border-emerald-800/80'
                  : 'border-rose-300 dark:border-rose-800/80';

            return (
              <div
                key={item.apartado.id}
                className={`rounded-xl border ${borderClass} bg-white dark:bg-slate-900 overflow-hidden`}
              >
                <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono text-slate-400">#{idx + 1}</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Unidad {item.ejercicio.unidadNumero}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                        Ej. {item.ejercicio.numero} {item.apartado.letra}
                      </span>
                      {item.ejercicio.importante && <ImportanteBadge size="xs" />}
                      <span aria-hidden="true">·</span>
                      {pendiente ? (
                        <span className="font-medium text-amber-700 dark:text-amber-400">
                          Pendiente de autocorrección
                        </span>
                      ) : omitido ? (
                        <span className="inline-flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                          <SkipForward className="w-3.5 h-3.5" />
                          Saltado
                        </span>
                      ) : corr.correcto ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Correcto
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
                          <XCircle className="w-3.5 h-3.5" />
                          Incorrecto
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-slate-900 dark:text-slate-100">
                      <MathText text={item.apartado.enunciado} />
                    </div>
                    {corr?.detalle && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">{corr.detalle}</p>
                    )}
                  </div>

                  {!pendiente && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandidosResumen((prev) => ({
                          ...prev,
                          [item.apartado.id]: !prev[item.apartado.id],
                        }))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shrink-0"
                    >
                      <span>{abierto ? 'Ocultar explicación' : 'Ver explicación'}</span>
                      {abierto ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>

                {abierto && (
                  <div className="px-4 pb-5 pt-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-4">
                    {item.apartado.evaluacion?.clasificacionCombinatoria && (
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2 text-xs">
                        <p className="font-semibold text-slate-700 dark:text-slate-300">
                          Clasificación combinatoria (3 preguntas clave)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {(
                            [
                              {
                                key: 'usanTodos',
                                label: '¿Se usan todos?',
                                esperado:
                                  item.apartado.evaluacion.clasificacionCombinatoria.usanTodos,
                              },
                              {
                                key: 'importaOrden',
                                label: '¿Importa el orden?',
                                esperado:
                                  item.apartado.evaluacion.clasificacionCombinatoria.importaOrden,
                              },
                              {
                                key: 'hayRepeticion',
                                label: '¿Hay repetición?',
                                esperado:
                                  item.apartado.evaluacion.clasificacionCombinatoria.hayRepeticion,
                              },
                            ] as const
                          ).map((q) => {
                            const marcado =
                              respuestas[item.apartado.id]?.clasificacionCombinatoria?.[q.key];
                            const ok = marcado === q.esperado;
                            return (
                              <div
                                key={q.key}
                                className={`px-2.5 py-2 rounded-md border flex items-center justify-between gap-2 ${
                                  omitido
                                    ? 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                                    : ok
                                      ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200'
                                      : 'border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/25 text-rose-900 dark:text-rose-200'
                                }`}
                              >
                                <span className="font-medium">{q.label}</span>
                                <span className="font-mono font-semibold shrink-0">
                                  {q.esperado ? 'Sí' : 'No'}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        {item.apartado.evaluacion.clasificacionCombinatoria.formulaEsperada && (
                          <div className="text-slate-700 dark:text-slate-300 pt-1">
                            <MathText
                              text={
                                item.apartado.evaluacion.clasificacionCombinatoria.formulaEsperada
                              }
                            />
                          </div>
                        )}
                      </div>
                    )}
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                      {item.apartado.solucionPasos.map((paso, pIdx) => (
                        <li key={pIdx} className="leading-relaxed">
                          <MathText text={paso} />
                        </li>
                      ))}
                    </ol>
                    {item.apartado.tablaSolucion && (
                      <div className="overflow-x-auto pt-1">
                        <table className="w-auto min-w-[280px] text-center border-collapse text-xs md:text-sm border border-slate-200 dark:border-slate-700">
                          <thead>
                            <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                              {item.apartado.tablaSolucion.encabezados.map((h, hIdx) => (
                                <th
                                  key={hIdx}
                                  className={`py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 border-r last:border-r-0 border-slate-200 dark:border-slate-700 whitespace-nowrap ${
                                    hIdx === item.apartado.tablaSolucion!.encabezados.length - 1
                                      ? 'bg-emerald-50/80 dark:bg-emerald-950/40'
                                      : ''
                                  }`}
                                >
                                  <MathText text={h} disableGlossaryRefs />
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                            {item.apartado.tablaSolucion.filas.map((fila, fIdx) => (
                              <tr key={fIdx} className="bg-white dark:bg-slate-900/60">
                                {fila.map((celda, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`py-1.5 px-3 border-r last:border-r-0 border-slate-200 dark:border-slate-800 ${
                                      cIdx === fila.length - 1
                                        ? 'font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/20'
                                        : 'text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    {celda}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                    <div className="text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                      Resultado final: <MathText text={item.apartado.resultadoFinal} />
                    </div>

                    {item.apartado.notaErrata && (
                      <div className="p-3 rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 text-xs text-amber-950 dark:text-amber-200 space-y-1">
                        <div className="font-semibold flex items-center gap-1.5">
                          <Info className="w-3.5 h-3.5" />
                          <span>[Nota de corrección]</span>
                        </div>
                        <p>
                          <MathText text={item.apartado.notaErrata} />
                        </p>
                      </div>
                    )}

                    {pendiente && (
                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                        <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                          Compara con tu desarrollo en papel y sé sincero para que tu histórico sea real:
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick={() => registrarAutoevaluacionEnResumen(item.apartado.id, true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Lo hice bien
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              registrarAutoevaluacionEnResumen(item.apartado.id, false)
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" />
                            Lo hice mal / incompleto
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ====== FASE 2: EXAMEN EN CURSO ======
  const itemActual = items[indiceActual];
  const { ejercicio, apartado } = itemActual;
  const ev = apartado.evaluacion ?? { tipo: 'autoevaluacion' as const };
  const respActual = respuestas[apartado.id] ?? {};
  const corrActual = correcciones[apartado.id];
  const bloqueado = Boolean(corrActual?.corregido && !corrActual?.omitido);
  const esUltima = indiceActual === items.length - 1;

  const aciertosEnSesion = items.filter((it) => correcciones[it.apartado.id]?.correcto === true).length;
  const fallosEnSesion = items.filter(
    (it) =>
      correcciones[it.apartado.id]?.correcto === false && !correcciones[it.apartado.id]?.omitido
  ).length;
  const omitidosEnSesion = items.filter((it) => correcciones[it.apartado.id]?.omitido === true).length;
  const respondidasAlFinal = items.filter((it) =>
    tieneRespuestaIngresada(respuestas[it.apartado.id], it.apartado.evaluacion)
  ).length;

  const hayMasApartadosMismoEjercicio = items.some(
    (it, idx) => idx > indiceActual && it.ejercicio.id === ejercicio.id
  );
  const siguienteOtroEjercicioIdx = items.findIndex(
    (it, idx) => idx > indiceActual && it.ejercicio.id !== ejercicio.id
  );
  const restantesMismoEjercicio = items.filter(
    (it, idx) => idx >= indiceActual && it.ejercicio.id === ejercicio.id
  ).length;

  const cerrarEnModoInstante = (mapaCorrecciones: Record<string, EstadoCorreccionItem>) => {
    const todosCorregidos = items.every((it) => mapaCorrecciones[it.apartado.id]?.corregido);
    if (todosCorregidos && !sesionGuardada) {
      const ac = items.filter((it) => mapaCorrecciones[it.apartado.id]?.correcto === true).length;
      const fa = items.filter(
        (it) =>
          mapaCorrecciones[it.apartado.id]?.correcto === false &&
          !mapaCorrecciones[it.apartado.id]?.omitido
      ).length;
      if (ac + fa > 0) {
        onGuardarSesion(ac, fa, ac + fa, unidadLabel);
        setSesionGuardada(true);
      }
    }
    setFase('resumen');
  };

  const avanzarOSalirResumen = () => {
    if (!esUltima) {
      setIndiceActual((i) => i + 1);
      return;
    }
    if (flujo === 'al_final') {
      finalizarYCorregirTodo();
      return;
    }
    cerrarEnModoInstante(correcciones);
  };

  const saltarApartado = () => {
    const nuevasCorrecciones: Record<string, EstadoCorreccionItem> = { ...correcciones };
    const actualCorr = nuevasCorrecciones[apartado.id];
    if (!actualCorr?.corregido || actualCorr.omitido) {
      nuevasCorrecciones[apartado.id] = {
        corregido: true,
        omitido: true,
        detalle: 'Apartado saltado (no contabilizado en el histórico).',
      };
    }
    setCorrecciones(nuevasCorrecciones);

    if (!esUltima) {
      setIndiceActual((i) => i + 1);
      return;
    }
    if (flujo === 'al_final') {
      finalizarYCorregirTodo(nuevasCorrecciones);
      return;
    }
    cerrarEnModoInstante(nuevasCorrecciones);
  };

  const saltarEjercicio = () => {
    const nuevasCorrecciones: Record<string, EstadoCorreccionItem> = { ...correcciones };
    items.forEach((it, idx) => {
      if (idx >= indiceActual && it.ejercicio.id === ejercicio.id) {
        const c = nuevasCorrecciones[it.apartado.id];
        if (!c?.corregido || c.omitido) {
          nuevasCorrecciones[it.apartado.id] = {
            corregido: true,
            omitido: true,
            detalle: `Ejercicio ${ejercicio.numero} saltado (no contabilizado en el histórico).`,
          };
        }
      }
    });
    setCorrecciones(nuevasCorrecciones);

    if (siguienteOtroEjercicioIdx !== -1) {
      setIndiceActual(siguienteOtroEjercicioIdx);
      return;
    }
    if (flujo === 'al_final') {
      finalizarYCorregirTodo(nuevasCorrecciones);
      return;
    }
    cerrarEnModoInstante(nuevasCorrecciones);
  };

  return (
    <div className="space-y-6">
      {/* Barra superior de progreso de la sesión */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-400">
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              Apartado {indiceActual + 1} de {items.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {flujo === 'instante' ? 'Corrección inmediata' : 'Corrección al finalizar'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {flujo === 'instante' ? (
              <span className="font-mono tabular-nums">
                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  {aciertosEnSesion} bien
                </span>{' '}
                ·{' '}
                <span className="text-rose-700 dark:text-rose-400 font-semibold">
                  {fallosEnSesion} mal
                </span>
                {omitidosEnSesion > 0 && (
                  <>
                    {' '}
                    ·{' '}
                    <span className="text-slate-500 dark:text-slate-400">
                      {omitidosEnSesion} {omitidosEnSesion === 1 ? 'saltado' : 'saltados'}
                    </span>
                  </>
                )}
              </span>
            ) : (
              <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {respondidasAlFinal}/{items.length} respondidos
                {omitidosEnSesion > 0 && ` · ${omitidosEnSesion} saltados`}
              </span>
            )}

            <button
              type="button"
              onClick={() => setFase('config')}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-sky-600 transition-all"
            style={{ width: `${Math.round(((indiceActual + 1) / items.length) * 100)}%` }}
          />
        </div>
      </div>

      {/* Tarjeta principal del apartado */}
      <article
        className={`rounded-xl border overflow-hidden bg-white dark:bg-slate-900 ${
          ejercicio.importante
            ? 'border-amber-400/90 dark:border-amber-600/80'
            : 'border-slate-200 dark:border-slate-800'
        }`}
      >
        {/* Enunciado general del ejercicio (SIN desglose ni diagrama Venn resuelto para no hacer spoiler) */}
        <div
          className={`p-5 md:p-6 border-b border-slate-200 dark:border-slate-800 space-y-3 ${
            ejercicio.importante
              ? 'bg-amber-50/50 dark:bg-amber-950/20'
              : 'bg-slate-50/70 dark:bg-slate-900/90'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Unidad {ejercicio.unidadNumero}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
              Ejercicio {ejercicio.numero}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              Apartado {apartado.letra}
            </span>
            {ejercicio.importante && <ImportanteBadge />}
          </div>

          <h2 className="font-serif text-lg md:text-xl font-semibold text-slate-900 dark:text-slate-50">
            <MathText text={ejercicio.titulo} />
          </h2>

          <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            <MathText text={ejercicio.enunciadoGeneral} block />
          </div>

          {ejercicio.datosEnunciado && <DatosEnunciadoPanel datos={ejercicio.datosEnunciado} />}

          {ejercicio.diagramaVennId && (
            <div className="pt-2">
              <VennExamDiagram preset={ejercicio.diagramaVennId} />
            </div>
          )}

          {ejercicio.diagramaGrafoId && (
            <div className="pt-2">
              <ExerciseGraphDiagram id={ejercicio.diagramaGrafoId} />
            </div>
          )}
        </div>

        {/* Pregunta del apartado y zona de respuesta (+ calculadora lateral en ejercicios numéricos) */}
        <div className="p-5 md:p-6 space-y-5">
          {/* Barra de apoyos permitidos en Combinatoria (Unidad 5): Formulario + Árbol en modal */}
          {(ev.clasificacionCombinatoria || ejercicio.unidadId === 'unidad-5') && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Apoyos de combinatoria disponibles en el examen
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMostrarFormulasComb((v) => !v)}
                    aria-expanded={mostrarFormulasComb}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      mostrarFormulasComb
                        ? 'border-sky-600 bg-sky-600 text-white hover:bg-sky-500'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300'
                    }`}
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{mostrarFormulasComb ? 'Ocultar fórmulas' : 'Ver fórmulas'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalArbolCombAbierto(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Árbol de decisiones</span>
                  </button>
                </div>
              </div>

              {mostrarFormulasComb && <CombinatoricsFormulasPanel />}
            </div>
          )}

          {(() => {
            const tieneCalculadora =
              ev.tipo === 'numero' || ev.tipo === 'numeros_multiples';
            const clasifUsrParaGuia = respActual.clasificacionCombinatoria ?? {};
            const guiaLive =
              ev.clasificacionCombinatoria &&
              !bloqueado &&
              typeof clasifUsrParaGuia.usanTodos === 'boolean' &&
              typeof clasifUsrParaGuia.hayRepeticion === 'boolean'
                ? obtenerGuiaCombinatoria(
                    clasifUsrParaGuia.usanTodos,
                    clasifUsrParaGuia.importaOrden,
                    clasifUsrParaGuia.hayRepeticion
                  )
                : null;

            return (
          <div
            className={
              tieneCalculadora
                ? 'grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_288px] gap-6 items-start'
                : ''
            }
          >
            <div className="space-y-5">
              <div className="text-base md:text-lg font-medium text-slate-950 dark:text-slate-50 leading-relaxed">
                <MathText text={apartado.enunciado} />
              </div>

              {apartado.diagramaGrafoId && (
                <div>
                  <ExerciseGraphDiagram id={apartado.diagramaGrafoId} />
                </div>
              )}

              {/* === PASO 1: CLASIFICACIÓN COMBINATORIA (3 PREGUNTAS SÍ/NO) === */}
              {ev.clasificacionCombinatoria && (() => {
                const clasifEsperada = ev.clasificacionCombinatoria;
                const clasifUsr = respActual.clasificacionCombinatoria ?? {};
                const ordenDesactivado = clasifUsr.usanTodos === true;
                const preguntasComb = [
                  {
                    key: 'usanTodos' as const,
                    pregunta: '1. ¿Se usan todos los elementos?',
                    ayuda: 'k = n (se reorganiza todo el conjunto)',
                    esperado: clasifEsperada.usanTodos,
                  },
                  {
                    key: 'importaOrden' as const,
                    pregunta: '2. ¿Importa el orden?',
                    ayuda: 'Cambiar el orden produce un resultado distinto',
                    esperado: clasifEsperada.importaOrden,
                  },
                  {
                    key: 'hayRepeticion' as const,
                    pregunta: '3. ¿Hay repetición?',
                    ayuda: 'Un mismo elemento o opción puede repetirse',
                    esperado: clasifEsperada.hayRepeticion,
                  },
                ];

                const preguntasActivas = ordenDesactivado
                  ? preguntasComb.filter((q) => q.key !== 'importaOrden')
                  : preguntasComb;
                const respondidas = preguntasActivas.filter(
                  (q) => typeof clasifUsr[q.key] === 'boolean'
                ).length;

                const marcarClasif = (
                  campo: 'usanTodos' | 'importaOrden' | 'hayRepeticion',
                  valor: boolean
                ) => {
                  const next = {
                    ...clasifUsr,
                    [campo]: valor,
                  };
                  if (campo === 'usanTodos' && valor === true) {
                    next.importaOrden = null;
                  }
                  actualizarRespuesta(apartado.id, {
                    clasificacionCombinatoria: next,
                  });
                };

                return (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                        Paso 1 · Clasifica el problema
                      </p>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {respondidas}/{preguntasActivas.length} respondidas
                      </span>
                    </div>

                    <div className="space-y-2">
                      {preguntasComb.map((q) => {
                        const esOrdenOmitida = q.key === 'importaOrden' && ordenDesactivado;
                        const selActual = esOrdenOmitida ? null : clasifUsr[q.key] ?? null;
                        const acierto =
                          bloqueado &&
                          !(esOrdenOmitida && !clasifEsperada.usanTodos) &&
                          (esOrdenOmitida ? clasifEsperada.usanTodos : selActual === q.esperado);
                        const fallo =
                          bloqueado &&
                          !esOrdenOmitida &&
                          selActual !== q.esperado;
                        const ordenNoRespondidaPorErrorEnTodos =
                          bloqueado && esOrdenOmitida && !clasifEsperada.usanTodos;

                        const filaEstilo = esOrdenOmitida && !bloqueado
                          ? 'border-slate-200/80 dark:border-slate-800/80 bg-slate-100/70 dark:bg-slate-900/50 opacity-60'
                          : ordenNoRespondidaPorErrorEnTodos
                            ? 'border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/60'
                            : acierto
                              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25'
                              : fallo
                                ? 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/25'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';

                        const disabledFila = bloqueado || esOrdenOmitida;

                        return (
                          <div
                            key={q.key}
                            className={`flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border transition-colors ${filaEstilo}`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-sm font-medium text-slate-900 dark:text-slate-100">
                                {acierto && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                )}
                                {fallo && (
                                  <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                                )}
                                <span
                                  className={
                                    esOrdenOmitida && !bloqueado
                                      ? 'line-through decoration-slate-400 dark:decoration-slate-500 text-slate-500 dark:text-slate-400'
                                      : ''
                                  }
                                >
                                  {q.pregunta}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {esOrdenOmitida && !bloqueado
                                  ? 'Desactivada: al usar todos los elementos son permutaciones (solo decide si hay repetición).'
                                  : ordenNoRespondidaPorErrorEnTodos
                                    ? `En este ejercicio no se usaban todos; la respuesta correcta aquí era ${
                                        q.esperado ? 'Sí' : 'No'
                                      }.`
                                    : fallo
                                      ? `Respuesta correcta: ${q.esperado ? 'Sí' : 'No'} · ${q.ayuda}`
                                      : q.ayuda}
                              </p>
                            </div>

                            <div className="inline-flex items-center gap-1.5 shrink-0">
                              {[
                                { val: true, label: 'Sí' },
                                { val: false, label: 'No' },
                              ].map((btn) => {
                                const elegido = selActual === btn.val;
                                let cls =
                                  'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-500';
                                if (esOrdenOmitida && !bloqueado) {
                                  cls =
                                    'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600';
                                } else if (bloqueado) {
                                  if (btn.val === q.esperado && !(esOrdenOmitida && clasifEsperada.usanTodos)) {
                                    cls =
                                      'border-emerald-600 bg-emerald-600 text-white font-semibold';
                                  } else if (elegido && btn.val !== q.esperado) {
                                    cls = 'border-rose-600 bg-rose-600 text-white font-semibold';
                                  } else {
                                    cls =
                                      'border-slate-200 dark:border-slate-800 text-slate-400 opacity-45';
                                  }
                                } else if (elegido) {
                                  cls = 'border-sky-600 bg-sky-600 text-white font-semibold';
                                }

                                return (
                                  <button
                                    key={btn.label}
                                    type="button"
                                    disabled={disabledFila}
                                    onClick={() => marcarClasif(q.key, btn.val)}
                                    className={`min-w-12 px-3 py-1.5 rounded-md border text-xs transition-colors ${cls} ${
                                      disabledFila ? 'cursor-not-allowed' : 'cursor-pointer'
                                    }`}
                                  >
                                    {btn.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Guía en vivo basada únicamente en las respuestas seleccionadas (antes de corregir) */}
                    {guiaLive && (
                      <div className="rounded-lg border border-sky-200/90 dark:border-sky-800/80 bg-sky-50/75 dark:bg-sky-950/35 px-3.5 py-3">
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                          <div className="space-y-0.5">
                            <p className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
                              Guía según tu selección
                            </p>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                              {guiaLive.nombre}
                            </p>
                            {tieneCalculadora && (
                              <p className="text-[11px] text-sky-700/90 dark:text-sky-300/90 flex items-center gap-1 pt-0.5">
                                <Calculator className="w-3 h-3 shrink-0" />
                                <span>Fórmula montada automáticamente en la calculadora</span>
                              </p>
                            )}
                          </div>
                          {tieneCalculadora ? (
                            <button
                              type="button"
                              onClick={() => setFormulaMountSeq((s) => s + 1)}
                              title="Volver a montar y enfocar esta fórmula en la calculadora"
                              className="px-3 py-1.5 rounded-md bg-white dark:bg-slate-900 border border-sky-200/80 dark:border-sky-800/70 hover:border-sky-500 dark:hover:border-sky-500 text-slate-900 dark:text-slate-100 text-sm overflow-x-auto transition-colors cursor-pointer"
                            >
                              <MathFormula formula={guiaLive.formulaLatex} />
                            </button>
                          ) : (
                            <div className="px-3 py-1.5 rounded-md bg-white dark:bg-slate-900 border border-sky-200/80 dark:border-sky-800/70 text-slate-900 dark:text-slate-100 text-sm overflow-x-auto">
                              <MathFormula formula={guiaLive.formulaLatex} />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {bloqueado && (clasifEsperada.formulaEsperada || clasifEsperada.notaAclaratoria) && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                        {clasifEsperada.formulaEsperada && (
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            <MathText text={clasifEsperada.formulaEsperada} />
                          </div>
                        )}
                        {clasifEsperada.notaAclaratoria && (
                          <div className="flex items-start gap-1.5 text-slate-600 dark:text-slate-400">
                            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-sky-600 dark:text-sky-400" />
                            <span className="leading-relaxed">
                              <MathText text={clasifEsperada.notaAclaratoria} />
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {ev.clasificacionCombinatoria && (
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Paso 2 · Calcula el resultado numérico
                </p>
              )}

          {/* === INPUT: BOOLEANO (V/F o Sí/No) === */}
          {ev.tipo === 'booleano' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { val: true, label: ev.etiquetaTrue ?? 'Verdadero' },
                { val: false, label: ev.etiquetaFalse ?? 'Falso' },
              ].map((op) => {
                const seleccionada = respActual.booleano === op.val;
                let estilo =
                  'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-500';
                if (bloqueado) {
                  if (op.val === ev.respuestaBooleana) {
                    estilo =
                      'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold';
                  } else if (seleccionada && op.val !== ev.respuestaBooleana) {
                    estilo =
                      'border-rose-600 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold';
                  } else {
                    estilo =
                      'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 opacity-70';
                  }
                } else if (seleccionada) {
                  estilo =
                    'border-sky-600 bg-sky-50 dark:bg-sky-950/35 text-sky-950 dark:text-sky-100 font-semibold ring-1 ring-sky-600';
                }

                return (
                  <button
                    key={String(op.val)}
                    type="button"
                    disabled={bloqueado}
                    onClick={() => actualizarRespuesta(apartado.id, { booleano: op.val })}
                    className={`px-4 py-3.5 rounded-lg border text-sm text-left transition-colors ${estilo} ${
                      bloqueado ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    {op.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* === INPUT: NÚMERO ÚNICO === */}
          {ev.tipo === 'numero' && (
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="text"
                inputMode="decimal"
                disabled={bloqueado}
                value={respActual.numero ?? ''}
                onChange={(e) => actualizarRespuesta(apartado.id, { numero: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && flujo === 'instante' && !bloqueado) {
                    if (tieneRespuestaIngresada(respActual, ev)) {
                      comprobarApartadoDeterminista(itemActual);
                    }
                  }
                }}
                placeholder="Escribe el resultado numérico"
                className="w-56 px-3.5 py-2.5 text-base font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-70"
              />
              {ev.unidadTexto && (
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {ev.unidadTexto}
                </span>
              )}
            </div>
          )}

          {/* === INPUT: NÚMEROS MÚLTIPLES (Ej. 1) === */}
          {ev.tipo === 'numeros_multiples' && ev.camposNumericos && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
              {ev.camposNumericos.map((campo, cIdx) => {
                const vals = respActual.numerosMultiples ?? [];
                return (
                  <label key={cIdx} className="space-y-1.5 block">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300 block">
                      <MathText text={campo.etiqueta} disableGlossaryRefs />
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      disabled={bloqueado}
                      value={vals[cIdx] ?? ''}
                      onChange={(e) => {
                        const copia = [...vals];
                        copia[cIdx] = e.target.value;
                        actualizarRespuesta(apartado.id, { numerosMultiples: copia });
                      }}
                      placeholder="Número"
                      className="w-full px-3.5 py-2.5 text-base font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-70"
                    />
                  </label>
                );
              })}
            </div>
          )}

          {/* === INPUT: CONJUNTO FINITO (Ej. 6) === */}
          {ev.tipo === 'conjunto_finito' && (
            <div className="space-y-4">
              {ev.universoOpciones && (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <MathText
                      text="Marca los elementos del universo $U$ que pertenecen al resultado (o escríbelo abajo):"
                      disableGlossaryRefs
                    />
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {ev.universoOpciones.map((el) => {
                      const marcado = (respActual.conjuntoSeleccion ?? []).includes(el);
                      return (
                        <button
                          key={el}
                          type="button"
                          disabled={bloqueado}
                          onClick={() => toggleElementoConjunto(apartado.id, el)}
                          className={`min-w-10 h-10 px-3 font-mono text-sm font-semibold rounded-lg border transition-colors ${
                            marcado
                              ? 'border-sky-600 bg-sky-600 text-white'
                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-slate-500'
                          } ${bloqueado ? 'opacity-75 cursor-default' : 'cursor-pointer'}`}
                        >
                          {el}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={bloqueado}
                      onClick={() => marcarConjuntoVacio(apartado.id)}
                      className={`h-10 px-3.5 font-mono text-sm font-semibold rounded-lg border transition-colors ${
                        respActual.conjuntoVacioMarcado
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-500 dark:bg-sky-600'
                          : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-500'
                      } ${bloqueado ? 'opacity-75 cursor-default' : 'cursor-pointer'}`}
                    >
                      ∅ (Vacío)
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <input
                  type="text"
                  disabled={bloqueado}
                  value={respActual.conjuntoTexto ?? ''}
                  onChange={(e) => {
                    const txt = e.target.value;
                    actualizarRespuesta(apartado.id, {
                      conjuntoTexto: txt,
                      conjuntoSeleccion: [],
                      conjuntoVacioMarcado: false,
                    });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && flujo === 'instante' && !bloqueado) {
                      if (tieneRespuestaIngresada(respActual, ev)) {
                        comprobarApartadoDeterminista(itemActual);
                      }
                    }
                  }}
                  placeholder={ev.placeholder ?? 'Ej.: {1, 3, 5} o ∅'}
                  className="w-full max-w-lg px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-70"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  El orden de los elementos no importa. También acepta notación simbólica como A, B, C, U o ∅.
                </p>
              </div>
            </div>
          )}

          {/* === INPUT: TUPLAS ORDENADAS (Ej. 8 y Ej. 9) === */}
          {ev.tipo === 'tuplas' && (
            <div className="space-y-2.5">
              {ev.simbolosRapidos && ev.simbolosRapidos.length > 0 && !bloqueado && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                    Insertar símbolo:
                  </span>
                  {ev.simbolosRapidos.map((sim) => (
                    <button
                      key={sim}
                      type="button"
                      onClick={() => insertarSimboloEnCampo(apartado.id, 'tuplasTexto', sim)}
                      className="px-2.5 py-1 text-sm font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                    >
                      {sim}
                    </button>
                  ))}
                </div>
              )}

              <textarea
                ref={(el) => {
                  inputRef.current = el;
                }}
                rows={3}
                disabled={bloqueado}
                value={respActual.tuplasTexto ?? ''}
                onChange={(e) => actualizarRespuesta(apartado.id, { tuplasTexto: e.target.value })}
                placeholder={ev.placeholder ?? 'Escribe las tuplas entre paréntesis: (1, a), (1, b)...'}
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-70"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Escribe cada par o tupla entre paréntesis separados por comas. El orden entre tuplas no importa, pero sí el orden dentro de cada paréntesis.
              </p>
            </div>
          )}

          {/* === INPUT: EXPRESIÓN SIMBÓLICA EN CAJITAS (Ej. 7) === */}
          {ev.tipo === 'expresion' && (() => {
            const tokens = respActual.expresionTokens ?? [];
            const simbolos = ev.simbolosExpresion ?? [];
            const esOperador = (s: string) =>
              ['¬', '∧', '∨', '→', '↔', '⊆', '⊇', '=', '(', ')'].includes(s);

            if (simbolos.length === 0) {
              return (
                <input
                  ref={(el) => {
                    inputRef.current = el;
                  }}
                  type="text"
                  disabled={bloqueado}
                  value={respActual.expresionTexto ?? ''}
                  onChange={(e) =>
                    actualizarRespuesta(apartado.id, { expresionTexto: e.target.value })
                  }
                  placeholder={ev.placeholder ?? 'Escribe la expresión simbólica'}
                  className="w-full max-w-md px-3.5 py-2.5 text-base font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-70"
                />
              );
            }

            const bordeBandeja = bloqueado
              ? corrActual?.correcto
                ? 'border-emerald-300 dark:border-emerald-700/70 bg-emerald-50/40 dark:bg-emerald-950/20'
                : 'border-rose-300 dark:border-rose-700/70 bg-rose-50/40 dark:bg-rose-950/20'
              : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/70';

            return (
              <div className="space-y-4 max-w-xl">
                {/* Bandeja visual con las cajitas construidas + controles de borrado */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Tu expresión
                    </span>
                    {!bloqueado && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={tokens.length === 0}
                          onClick={() => quitarUltimoTokenExpresion(apartado.id)}
                          title="Borrar último símbolo"
                          aria-label="Borrar último símbolo"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <Delete className="w-3.5 h-3.5" />
                          <span>Borrar último</span>
                        </button>
                        <button
                          type="button"
                          disabled={tokens.length === 0}
                          onClick={() => limpiarTokensExpresion(apartado.id)}
                          title="Borrar toda la expresión"
                          aria-label="Borrar toda la expresión"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-rose-300 hover:text-rose-700 hover:bg-rose-50 dark:hover:border-rose-800 dark:hover:text-rose-300 dark:hover:bg-rose-950/30 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          <Eraser className="w-3.5 h-3.5" />
                          <span>Limpiar</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className={`min-h-[60px] px-3.5 py-2.5 rounded-xl border flex flex-wrap items-center gap-2 transition-colors ${bordeBandeja}`}
                  >
                    {tokens.length === 0 ? (
                      <span className="text-sm text-slate-400 dark:text-slate-500 select-none">
                        Pulsa las cajitas de abajo para montar la expresión…
                      </span>
                    ) : (
                      tokens.map((sim, idx) => (
                        <button
                          key={`${sim}-${idx}`}
                          type="button"
                          disabled={bloqueado}
                          onClick={() => quitarTokenExpresionEn(apartado.id, idx)}
                          title={bloqueado ? undefined : 'Pulsa para quitar esta cajita'}
                          className={`min-w-10 h-10 px-3 inline-flex items-center justify-center font-mono text-base font-semibold rounded-lg border transition-all ${
                            esOperador(sim)
                              ? 'border-sky-300/90 dark:border-sky-700/80 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200'
                              : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                          } ${
                            bloqueado
                              ? 'cursor-default'
                              : 'cursor-pointer hover:border-rose-400 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-500/80 dark:hover:bg-rose-950/40 dark:hover:text-rose-200'
                          }`}
                        >
                          {sim}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Paleta de cajitas seleccionables */}
                {!bloqueado && (
                  <div className="space-y-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 block">
                      Símbolos disponibles
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {simbolos.map((sim) => (
                        <button
                          key={sim}
                          type="button"
                          onClick={() => agregarTokenExpresion(apartado.id, sim)}
                          className={`min-w-11 h-11 px-3 inline-flex items-center justify-center text-base font-mono font-semibold rounded-lg border transition-all active:scale-95 cursor-pointer ${
                            esOperador(sim)
                              ? 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sky-800 dark:text-sky-300 hover:border-sky-500 hover:bg-sky-50 dark:hover:border-sky-500 dark:hover:bg-sky-950/40'
                              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:border-sky-500 hover:bg-sky-50 dark:hover:border-sky-500 dark:hover:bg-sky-950/40'
                          }`}
                        >
                          {sim}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Pulsa cada símbolo para añadirlo en orden. Puedes pulsar una cajita colocada para quitarla o usar «Borrar último» y «Limpiar».
                    </p>
                  </div>
                )}
              </div>
            );
          })()}

          {/* === INPUT: TABLA DE VERDAD INTERACTIVA PASO A PASO (Ej. 3 U2) === */}
          {ev.tipo === 'tabla_verdad' && ev.tablaVerdad && (() => {
            const tv = ev.tablaVerdad;
            const totalFilas = tv.filasEntrada.length;
            const totalPasos = tv.columnasPasos.length;
            const totalCeldas = totalFilas * totalPasos;
            let completadas = 0;
            for (let f = 0; f < totalFilas; f++) {
              for (let c = 0; c < totalPasos; c++) {
                if (typeof respActual.tablaSeleccion?.[f]?.[c] === 'boolean') {
                  completadas += 1;
                }
              }
            }

            const seleccionarCelda = (fIdx: number, cIdx: number, val: boolean) => {
              const matriz: Array<Array<boolean | null>> = Array.from(
                { length: totalFilas },
                (_, f) =>
                  Array.from(
                    { length: totalPasos },
                    (__, c) => respActual.tablaSeleccion?.[f]?.[c] ?? null
                  )
              );
              matriz[fIdx][cIdx] = val;
              actualizarRespuesta(apartado.id, { tablaSeleccion: matriz });
            };

            return (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <p>
                    Completa la tabla paso a paso eligiendo{' '}
                    <strong className="font-mono text-slate-700 dark:text-slate-200">V</strong> o{' '}
                    <strong className="font-mono text-slate-700 dark:text-slate-200">F</strong> en cada columna intermedia hasta llegar al resultado final:
                  </p>
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                    {completadas}/{totalCeldas} celdas
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                  <table className="w-full min-w-max text-center border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                        {tv.encabezadosEntrada.map((h, hIdx) => {
                          const esUltimaEntrada = hIdx === tv.encabezadosEntrada.length - 1;
                          return (
                            <th
                              key={`in-${hIdx}`}
                              className={`py-2.5 px-3.5 font-semibold text-slate-900 dark:text-slate-100 border-r ${
                                esUltimaEntrada
                                  ? 'border-r-2 border-slate-300 dark:border-slate-600'
                                  : 'border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              <div className="text-[10px] font-normal uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-0.5">
                                Dato
                              </div>
                              <MathText text={h} disableGlossaryRefs />
                            </th>
                          );
                        })}

                        {tv.columnasPasos.map((col, cIdx) => {
                          const esFinal = cIdx === totalPasos - 1;
                          return (
                            <th
                              key={`step-${cIdx}`}
                              className={`py-2.5 px-3 font-semibold whitespace-nowrap border-r last:border-r-0 border-slate-200 dark:border-slate-700 ${
                                esFinal
                                  ? 'border-l-2 border-l-slate-300 dark:border-l-slate-600 text-sky-900 dark:text-sky-200 bg-sky-50/80 dark:bg-sky-950/35'
                                  : 'text-slate-800 dark:text-slate-200 bg-slate-50/90 dark:bg-slate-800/40'
                              }`}
                            >
                              <div
                                className={`text-[10px] font-medium uppercase tracking-wider mb-0.5 ${
                                  esFinal
                                    ? 'text-sky-700 dark:text-sky-400'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              >
                                {esFinal ? 'Resultado' : `Paso ${cIdx + 1}`}
                              </div>
                              <MathText text={col.encabezado} disableGlossaryRefs />
                            </th>
                          );
                        })}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                      {tv.filasEntrada.map((fila, fIdx) => (
                        <tr key={fIdx} className="bg-white dark:bg-slate-900/60">
                          {fila.map((val, inIdx) => {
                            const esUltimaEntrada = inIdx === tv.encabezadosEntrada.length - 1;
                            return (
                              <td
                                key={`in-cell-${inIdx}`}
                                className={`py-2 px-3.5 text-slate-800 dark:text-slate-200 bg-slate-50/40 dark:bg-slate-950/30 border-r ${
                                  esUltimaEntrada
                                    ? 'border-r-2 border-slate-300 dark:border-slate-600'
                                    : 'border-slate-200 dark:border-slate-800'
                                }`}
                              >
                                {val ? 'V' : 'F'}
                              </td>
                            );
                          })}

                          {tv.columnasPasos.map((col, cIdx) => {
                            const esFinal = cIdx === totalPasos - 1;
                            const selActual = respActual.tablaSeleccion?.[fIdx]?.[cIdx] ?? null;
                            const esperado = col.valoresCorrectos[fIdx];
                            const celdaBien = bloqueado && selActual === esperado;
                            const celdaMal = bloqueado && selActual !== esperado;

                            const cellBg = celdaBien
                              ? 'bg-emerald-50/75 dark:bg-emerald-950/25'
                              : celdaMal
                                ? 'bg-rose-50/80 dark:bg-rose-950/30'
                                : esFinal
                                  ? 'bg-sky-50/30 dark:bg-sky-950/15'
                                  : '';

                            return (
                              <td
                                key={`step-cell-${cIdx}`}
                                className={`py-2 px-2.5 border-r last:border-r-0 border-slate-200 dark:border-slate-800 ${
                                  esFinal
                                    ? 'border-l-2 border-l-slate-300 dark:border-l-slate-600'
                                    : ''
                                } ${cellBg}`}
                              >
                                <div className="inline-flex items-center gap-1">
                                  {[
                                    { val: true, label: 'V' },
                                    { val: false, label: 'F' },
                                  ].map((btn) => {
                                    const elegido = selActual === btn.val;
                                    let cls =
                                      'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-500';
                                    if (bloqueado) {
                                      if (btn.val === esperado) {
                                        cls =
                                          'border-emerald-600 bg-emerald-600 text-white font-bold';
                                      } else if (elegido && btn.val !== esperado) {
                                        cls = 'border-rose-600 bg-rose-600 text-white font-bold';
                                      } else {
                                        cls =
                                          'border-slate-200 dark:border-slate-800 text-slate-400 opacity-45';
                                      }
                                    } else if (elegido) {
                                      cls = 'border-sky-600 bg-sky-600 text-white font-bold';
                                    }

                                    return (
                                      <button
                                        key={btn.label}
                                        type="button"
                                        disabled={bloqueado}
                                        onClick={() => seleccionarCelda(fIdx, cIdx, btn.val)}
                                        className={`w-7 h-7 rounded border text-xs font-mono transition-colors ${cls} ${
                                          bloqueado ? 'cursor-default' : 'cursor-pointer'
                                        }`}
                                      >
                                        {btn.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* === INPUT: PROPIEDADES MÚLTIPLES (SÍ / NO POR PROPIEDAD) === */}
          {ev.tipo === 'propiedades_multiples' && ev.propiedades && ev.propiedades.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Marca Sí o No para cada propiedad o clasificación de la relación:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ev.propiedades.map((prop, pIdx) => {
                  const selActual = respActual.propiedadesSeleccion?.[pIdx] ?? null;
                  const bien = bloqueado && selActual === prop.valorCorrecto;
                  const mal = bloqueado && selActual !== prop.valorCorrecto;

                  const cardBorder = bien
                    ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/25'
                    : mal
                      ? 'border-rose-400 dark:border-rose-700 bg-rose-50/55 dark:bg-rose-950/25'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40';

                  const marcarPropiedad = (valor: boolean) => {
                    const actual = Array.from(
                      { length: ev.propiedades!.length },
                      (_, i) => respActual.propiedadesSeleccion?.[i] ?? null
                    );
                    actual[pIdx] = valor;
                    actualizarRespuesta(apartado.id, { propiedadesSeleccion: actual });
                  };

                  return (
                    <div
                      key={prop.etiqueta}
                      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border transition-colors ${cardBorder}`}
                    >
                      <span className="text-xs md:text-sm font-medium text-slate-800 dark:text-slate-200">
                        {prop.etiqueta}
                      </span>
                      <div className="inline-flex items-center gap-1.5 shrink-0">
                        {[
                          { val: true, label: 'Sí' },
                          { val: false, label: 'No' },
                        ].map((btn) => {
                          const elegido = selActual === btn.val;
                          let cls =
                            'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-500';
                          if (bloqueado) {
                            if (btn.val === prop.valorCorrecto) {
                              cls = 'border-emerald-600 bg-emerald-600 text-white font-semibold';
                            } else if (elegido && btn.val !== prop.valorCorrecto) {
                              cls = 'border-rose-600 bg-rose-600 text-white font-semibold';
                            } else {
                              cls =
                                'border-slate-200 dark:border-slate-800 text-slate-400 opacity-45';
                            }
                          } else if (elegido) {
                            cls = 'border-sky-600 bg-sky-600 text-white font-semibold';
                          }

                          return (
                            <button
                              key={btn.label}
                              type="button"
                              disabled={bloqueado}
                              onClick={() => marcarPropiedad(btn.val)}
                              className={`px-3 py-1 rounded-md border text-xs transition-colors ${cls} ${
                                bloqueado ? 'cursor-default' : 'cursor-pointer'
                              }`}
                            >
                              {btn.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === INPUT: AUTOEVALUACIÓN EN PAPEL (Opción A) === */}
          {ev.tipo === 'autoevaluacion' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 text-xs md:text-sm text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
                <div className="space-y-1">
                  <p className="font-semibold">
                    Ejercicio de desarrollo en papel — Autocorrección honesta
                  </p>
                  <p className="leading-relaxed">
                    Resuelve primero la demostración o el contraejemplo en tu cuaderno sin mirar pistas. Cuando pulses mostrar solución, compara con rigor y <strong>di siempre la verdad</strong> al marcar si está bien o mal: tu historial solo sirve para detectar tus puntos débiles si es totalmente honesto.
                  </p>
                </div>
              </div>

              {typeof ev.respuestaBooleana === 'boolean' && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    Paso previo opcional: marca tu conclusión antes de ver la solución
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { val: true, label: ev.etiquetaTrue ?? 'Verdadera' },
                      { val: false, label: ev.etiquetaFalse ?? 'Falsa' },
                    ].map((op) => {
                      const seleccionada = respActual.booleano === op.val;
                      const revelada = Boolean(corrActual?.solucionReveladaParaAuto);
                      let estilo =
                        'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-500';
                      if (revelada) {
                        if (op.val === ev.respuestaBooleana) {
                          estilo =
                            'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-900 dark:text-emerald-200 font-semibold';
                        } else if (seleccionada && op.val !== ev.respuestaBooleana) {
                          estilo =
                            'border-rose-600 bg-rose-50 dark:bg-rose-950/35 text-rose-900 dark:text-rose-200 font-semibold';
                        }
                      } else if (seleccionada) {
                        estilo =
                          'border-sky-600 bg-sky-50 dark:bg-sky-950/35 text-sky-950 dark:text-sky-100 font-semibold ring-1 ring-sky-600';
                      }

                      return (
                        <button
                          key={String(op.val)}
                          type="button"
                          disabled={revelada}
                          onClick={() => actualizarRespuesta(apartado.id, { booleano: op.val })}
                          className={`px-4 py-3 rounded-lg border text-sm text-left transition-colors ${estilo} ${
                            revelada ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          {op.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {flujo === 'instante' && !corrActual?.solucionReveladaParaAuto && (
                <button
                  type="button"
                  onClick={() => revelarAutoevaluacion(itemActual)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>Ya lo tengo en papel — Mostrar solución y autocorregirme</span>
                </button>
              )}
            </div>
          )}

          {/* === BOTÓN COMPROBAR (modo al instante, tipos deterministas) === */}
          {flujo === 'instante' && ev.tipo !== 'autoevaluacion' && !bloqueado && (
            <div className="pt-1">
              <button
                type="button"
                disabled={!tieneRespuestaIngresada(respActual, ev)}
                onClick={() => comprobarApartadoDeterminista(itemActual)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span>Comprobar respuesta</span>
              </button>
            </div>
          )}
            </div>

            {tieneCalculadora && (
              <InlineCalculator
                key={`${sesionExamenId}-${indiceActual}-${apartado.id}`}
                disabled={bloqueado}
                formulaCombinatoria={guiaLive}
                formulaMountSeq={formulaMountSeq}
                onUsarResultado={
                  ev.tipo === 'numero'
                    ? (val) => actualizarRespuesta(apartado.id, { numero: val })
                    : undefined
                }
              />
            )}
          </div>
            );
          })()}

          {/* === RESULTADO (VERDE O ROJO) + EXPLICACIÓN COMPLETA === */}
          {flujo === 'instante' &&
            (bloqueado || corrActual?.solucionReveladaParaAuto) && (
              <div className="space-y-4 pt-2">
                {/* Banner verde o rojo una vez evaluado */}
                {bloqueado && (
                  <div
                    className={`p-4 rounded-lg border flex items-start gap-3 ${
                      corrActual?.correcto
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-200'
                        : 'border-rose-300 dark:border-rose-800 bg-rose-50/90 dark:bg-rose-950/35 text-rose-950 dark:text-rose-200'
                    }`}
                  >
                    {corrActual?.correcto ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
                    )}
                    <div className="space-y-0.5 text-sm">
                      <p className="font-semibold">
                        {corrActual?.correcto ? '¡Correcto!' : 'Incorrecto'}
                      </p>
                      {corrActual?.detalle && <p className="text-xs opacity-90">{corrActual.detalle}</p>}
                    </div>
                  </div>
                )}

                {/* Si reveló autoevaluación y había marcado V/F previo, mostrar feedback del V/F */}
                {!bloqueado &&
                  corrActual?.solucionReveladaParaAuto &&
                  typeof corrActual.veredictoBooleanoCorrecto === 'boolean' && (
                    <div
                      className={`p-3 rounded-lg border text-xs font-medium ${
                        corrActual.veredictoBooleanoCorrecto
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200'
                          : 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/25 text-rose-900 dark:text-rose-200'
                      }`}
                    >
                      {corrActual.veredictoBooleanoCorrecto
                        ? 'Acertaste si la afirmación era verdadera o falsa. Ahora comprueba tu demostración o contraejemplo paso a paso.'
                        : 'Tu conclusión de Verdadera/Falsa no coincidió con la solución oficial.'}
                    </div>
                  )}

                {/* Explicación paso a paso completa (SIEMPRE visible al corregir) */}
                <div className="p-4 md:p-5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Por qué es esta la respuesta (resolución paso a paso)
                  </p>
                  <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                    {apartado.solucionPasos.map((paso, idx) => (
                      <li key={idx} className="leading-relaxed">
                        <MathText text={paso} />
                      </li>
                    ))}
                  </ol>
                  {apartado.tablaSolucion && (
                    <div className="overflow-x-auto pt-1">
                      <table className="w-auto min-w-[280px] text-center border-collapse text-xs md:text-sm border border-slate-200 dark:border-slate-700">
                        <thead>
                          <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                            {apartado.tablaSolucion.encabezados.map((h, hIdx) => (
                              <th
                                key={hIdx}
                                className={`py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 border-r last:border-r-0 border-slate-200 dark:border-slate-700 whitespace-nowrap ${
                                  hIdx === apartado.tablaSolucion!.encabezados.length - 1
                                    ? 'bg-emerald-50/80 dark:bg-emerald-950/40'
                                    : ''
                                }`}
                              >
                                <MathText text={h} disableGlossaryRefs />
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                          {apartado.tablaSolucion.filas.map((fila, fIdx) => (
                            <tr key={fIdx} className="bg-white dark:bg-slate-900/60">
                              {fila.map((celda, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`py-1.5 px-3 border-r last:border-r-0 border-slate-200 dark:border-slate-800 ${
                                    cIdx === fila.length - 1
                                      ? 'font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/20'
                                      : 'text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {celda}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                    Resultado final: <MathText text={apartado.resultadoFinal} />
                  </div>

                  {/* Nota de corrección si aplica */}
                  {apartado.notaErrata && (
                    <div className="p-3 rounded-lg bg-amber-50/90 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-200 space-y-1">
                      <div className="font-semibold flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0" />
                        <span>[Nota de corrección]</span>
                      </div>
                      <p className="leading-relaxed">
                        <MathText text={apartado.notaErrata} />
                      </p>
                    </div>
                  )}

                  {/* Nota importante del profesor (solo DESPUÉS de responder, para no dar pistas) */}
                  {ejercicio.importante && ejercicio.notaImportante && (
                    <div className="p-3 rounded-lg bg-amber-50/90 dark:bg-amber-950/35 border border-amber-400/80 dark:border-amber-700/80 text-xs text-amber-950 dark:text-amber-100 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-300 uppercase tracking-wide text-[11px]">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
                        <span>Nota importante del profesor</span>
                      </div>
                      <p className="leading-relaxed">
                        <MathText text={ejercicio.notaImportante} />
                      </p>
                    </div>
                  )}

                  {/* Desglose y diagrama de Venn (solo DESPUÉS de responder, para apoyar la explicación) */}
                  {ejercicio.desglosePrevio && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() =>
                          setDesgloseAbierto((prev) => ({
                            ...prev,
                            [apartado.id]: !prev[apartado.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                      >
                        <span>
                          {desgloseAbierto[apartado.id]
                            ? 'Ocultar desglose de las 7 regiones y diagrama'
                            : 'Ver desglose de las 7 regiones y diagrama de Venn'}
                        </span>
                        {desgloseAbierto[apartado.id] ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {desgloseAbierto[apartado.id] && (
                        <div className="mt-3 space-y-3">
                          <ul className="p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                            {ejercicio.desglosePrevio.map((l, idx) => (
                              <li key={idx}>
                                <MathText text={l} />
                              </li>
                            ))}
                          </ul>
                          {ejercicio.diagramaVennId && (
                            <VennThreeSetsDiagram preset={ejercicio.diagramaVennId} />
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {!ejercicio.desglosePrevio && ejercicio.diagramaVennId && (
                    <div className="pt-2">
                      <VennThreeSetsDiagram preset={ejercicio.diagramaVennId} />
                    </div>
                  )}

                  {apartado.diagramaGrafoSolucionId && (
                    <div className="pt-2">
                      <ExerciseGraphDiagram id={apartado.diagramaGrafoSolucionId} />
                    </div>
                  )}
                </div>

                {/* Botones de autocorrección honesta (solo para autoevaluacion tras mostrar solución) */}
                {ev.tipo === 'autoevaluacion' &&
                  corrActual?.solucionReveladaParaAuto &&
                  !bloqueado && (
                    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                      <p className="text-xs md:text-sm font-medium text-slate-800 dark:text-slate-200">
                        Comparando con tu resolución en papel, ¿cómo lo hiciste? Recuerda ser totalmente sincero para mantener fiable tu histórico.
                      </p>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => registrarAutoevaluacion(apartado.id, true)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-500 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Lo hice bien</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => registrarAutoevaluacion(apartado.id, false)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-500 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Lo hice mal / incompleto</span>
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            )}
        </div>

        {/* Pie de navegación entre apartados y salto en dos niveles */}
        <div className="px-5 md:px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={indiceActual === 0}
            onClick={() => setIndiceActual((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Anterior</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Nivel 1: Saltar apartado actual (subejercicio) */}
            {!bloqueado && (
              <button
                type="button"
                onClick={saltarApartado}
                title={
                  hayMasApartadosMismoEjercicio
                    ? 'Saltar este apartado y pasar al siguiente subejercicio'
                    : 'Saltar este ejercicio sin contabilizarlo en el histórico'
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
                <span>
                  {hayMasApartadosMismoEjercicio || ejercicio.apartados.length > 1
                    ? 'Saltar apartado'
                    : 'Saltar ejercicio'}
                </span>
              </button>
            )}

            {/* Nivel 2: Saltar ejercicio completo (todos los apartados restantes del ejercicio actual) */}
            {hayMasApartadosMismoEjercicio && (
              <button
                type="button"
                onClick={saltarEjercicio}
                title={`Saltar los ${
                  bloqueado ? restantesMismoEjercicio - 1 : restantesMismoEjercicio
                } apartados restantes del Ejercicio ${ejercicio.numero} e ir al siguiente ejercicio`}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>
                  {bloqueado
                    ? `Saltar resto de Ej. ${ejercicio.numero}`
                    : `Saltar Ej. ${ejercicio.numero}`}
                </span>
              </button>
            )}

            {flujo === 'al_final' && !esUltima && (
              <button
                type="button"
                onClick={() => finalizarYCorregirTodo()}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Entregar ahora
              </button>
            )}

            <button
              type="button"
              disabled={flujo === 'instante' && !bloqueado}
              onClick={avanzarOSalirResumen}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>
                {esUltima
                  ? flujo === 'al_final'
                    ? 'Entregar y corregir examen'
                    : 'Ver resumen del examen'
                  : 'Siguiente apartado'}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </article>

      <CombinatoricsTreeModal
        open={modalArbolCombAbierto}
        onClose={() => setModalArbolCombAbierto(false)}
      />
    </div>
  );
};
