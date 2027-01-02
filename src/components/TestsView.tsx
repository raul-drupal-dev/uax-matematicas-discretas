import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  Lock,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  History,
  Sparkles,
  Trash2,
  Send,
  Star,
} from 'lucide-react';
import { useSubject } from '../context/SubjectContext';
import {
  DesgloseUnidadTest,
  DificultadPregunta,
  EjercicioClase,
  HistorialTest,
  PreguntaPool,
  ProgresoUsuario,
} from '../types';
import {
  analizarCoberturaPool,
  barajar,
  barajarOpcionesPregunta,
  calcularDesgloseUnidades,
  obtenerEstadoColorUnidad,
  seleccionarPreguntasAdaptativas,
} from '../utils/testScheduler';
import { GenerarPreguntasModal } from './GenerarPreguntasModal';
import { MathText } from './MathText';
import { DatosEnunciadoPanel } from './DatosEnunciadoPanel';
import { ExerciseGraphDiagram } from './GraphDiagrams';
import { ImportanteBadge } from './ImportanteBadge';

type ModoTests = 'personalizado' | 'simulacro' | 'historico';
type FlujoCorreccionTest = 'instante' | 'al_final';

interface TestsViewProps {
  progreso: ProgresoUsuario;
  onRegistrarRespuestaPool: (preguntaId: string, correcta: boolean) => void;
  onGuardarHistorialTest: (entrada: Omit<HistorialTest, 'id' | 'fecha'>) => void;
  onAgregarPreguntasGeneradas: (nuevas: PreguntaPool[]) => void;
  onReiniciarTests: (incluirGeneradas: boolean) => void;
  onGuardarSimulacro: (
    aciertosTest: number,
    totalTest: number,
    ejerciciosBien: number,
    totalEjercicios: number,
    tiempoSegundos: number | null
  ) => void;
}

function normalizarRespuesta(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function evaluarPregunta(p: PreguntaPool, respuesta: string | boolean | undefined): boolean {
  if (respuesta === undefined) return false;
  if (p.tipo === 'verdadero_falso') {
    return respuesta === p.respuestaCorrecta;
  }
  if (p.tipo === 'multiple') {
    return respuesta === p.respuestaCorrecta;
  }
  if (typeof respuesta !== 'string') return false;
  const norm = normalizarRespuesta(respuesta);
  if (!norm) return false;
  const aceptadas = p.respuestasAceptadas ?? [String(p.respuestaCorrecta)];
  return aceptadas.some((a) => normalizarRespuesta(a) === norm);
}

function formatearTiempo(seg: number): string {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatearNota(aciertos: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((aciertos / total) * 100) / 10;
}

function formatearFechaHora(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })} · ${d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`;
}

function claseBadgeUnidad(aciertos: number, total: number): string {
  const estado = obtenerEstadoColorUnidad(aciertos, total);
  if (estado === 'verde') {
    return 'border-emerald-400 dark:border-emerald-700 bg-emerald-100/90 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200';
  }
  if (estado === 'rojo') {
    return 'border-rose-400 dark:border-rose-700 bg-rose-100/90 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200';
  }
  return 'border-slate-300 dark:border-slate-600 bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200';
}

export const TestsView: React.FC<TestsViewProps> = ({
  progreso,
  onRegistrarRespuestaPool,
  onGuardarHistorialTest,
  onAgregarPreguntasGeneradas,
  onReiniciarTests,
  onGuardarSimulacro,
}) => {
  const { temario, ejerciciosPorUnidad, unidadesDisponibles, obtenerPreguntas } = useSubject();
  const totalTestSimulacro = temario.configExamen.preguntasTest;
  const totalEjerciciosSimulacro = temario.configExamen.ejerciciosPracticos;
  const duracionSimulacro = temario.configExamen.duracionMinutos;
  const tienePartePractica = totalEjerciciosSimulacro > 0;
  const etiquetaSimulacro = tienePartePractica
    ? `${totalTestSimulacro} + ${totalEjerciciosSimulacro}`
    : `${totalTestSimulacro} test`;
  const [modo, setModo] = useState<ModoTests>('personalizado');

  // --- Configuración Test Personalizado ---
  const [unidadesSel, setUnidadesSel] = useState<string[]>(() => unidadesDisponibles);
  const [dificultad, setDificultad] = useState<'todas' | DificultadPregunta>('todas');
  const [cantidad, setCantidad] = useState<'5' | '10' | '20' | 'todas'>('10');
  const [soloFalladas, setSoloFalladas] = useState(false);
  const [soloImportantes, setSoloImportantes] = useState(false);
  const [flujoTest, setFlujoTest] = useState<FlujoCorreccionTest>('instante');
  const [timerActivoTest, setTimerActivoTest] = useState(false);
  const [minutosTest, setMinutosTest] = useState(15);
  const [mensajeGeneracion, setMensajeGeneracion] = useState<string | null>(null);
  const [modalGenerarAbierto, setModalGenerarAbierto] = useState(false);
  const [cantidadModalInicial, setCantidadModalInicial] = useState<number>(8);

  // --- Sesión Test Personalizado ---
  const [testPreguntas, setTestPreguntas] = useState<PreguntaPool[] | null>(null);
  const [testRespuestas, setTestRespuestas] = useState<Record<string, string | boolean>>({});
  const [testCorregidas, setTestCorregidas] = useState<Record<string, boolean>>({});
  const [testEntregado, setTestEntregado] = useState(false);
  const [testHistorialGuardado, setTestHistorialGuardado] = useState(false);
  const [testSegundosRestantes, setTestSegundosRestantes] = useState<number | null>(null);

  // --- Confirmación de reinicio en histórico ---
  const [confirmandoResetTests, setConfirmandoResetTests] = useState(false);

  // --- Simulacro Oficial 12+4 ---
  const [timerSimulacroActivo, setTimerSimulacroActivo] = useState(false);
  const [simPreguntas, setSimPreguntas] = useState<PreguntaPool[] | null>(null);
  const [simEjercicios, setSimEjercicios] = useState<
    Array<EjercicioClase & { unidadNumero: number }>
  >([]);
  const [simRespuestas, setSimRespuestas] = useState<Record<string, string | boolean>>({});
  const [simAutoEval, setSimAutoEval] = useState<Record<string, 'bien' | 'repasar'>>({});
  const [simSolucionesVisibles, setSimSolucionesVisibles] = useState<Record<string, boolean>>({});
  const [simPistasVisibles, setSimPistasVisibles] = useState<Record<string, boolean>>({});
  const [simEntregado, setSimEntregado] = useState(false);
  const [simSegundosRestantes, setSimSegundosRestantes] = useState<number | null>(null);

  // Temporizador Test Personalizado
  useEffect(() => {
    if (!testPreguntas || testEntregado || testSegundosRestantes === null) return;
    if (testSegundosRestantes <= 0) return;
    const id = window.setInterval(() => {
      setTestSegundosRestantes((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [testPreguntas, testEntregado, testSegundosRestantes]);

  // Temporizador Simulacro Oficial
  useEffect(() => {
    if (!simPreguntas || simEntregado || simSegundosRestantes === null) return;
    if (simSegundosRestantes <= 0) return;
    const id = window.setInterval(() => {
      setSimSegundosRestantes((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [simPreguntas, simEntregado, simSegundosRestantes]);

  const todasLasPreguntasGlobal = useMemo(
    () => obtenerPreguntas(undefined, progreso.preguntasGeneradas),
    [obtenerPreguntas, progreso.preguntasGeneradas]
  );

  const preguntasUnidadesSel = useMemo(
    () => obtenerPreguntas(unidadesSel, progreso.preguntasGeneradas),
    [obtenerPreguntas, unidadesSel, progreso.preguntasGeneradas]
  );

  const coberturaUnidadesSel = useMemo(
    () => analizarCoberturaPool(preguntasUnidadesSel, progreso.preguntasEstado),
    [preguntasUnidadesSel, progreso.preguntasEstado]
  );

  const totalImportantesUnidadesSel = useMemo(
    () => preguntasUnidadesSel.filter((p) => Boolean(p.importante)).length,
    [preguntasUnidadesSel]
  );

  const poolCandidatas = useMemo(() => {
    return preguntasUnidadesSel.filter((p) => {
      if (dificultad !== 'todas' && p.dificultad !== dificultad) return false;
      if (soloImportantes && !p.importante) return false;
      if (soloFalladas) {
        const st = progreso.preguntasEstado[p.id];
        if (!st || st.dominada || st.totalFallos === 0) return false;
      }
      return true;
    });
  }, [preguntasUnidadesSel, dificultad, soloImportantes, soloFalladas, progreso.preguntasEstado]);

  const totalPool = todasLasPreguntasGlobal.length;
  const totalDominadas = useMemo(() => {
    return todasLasPreguntasGlobal.filter((p) => progreso.preguntasEstado[p.id]?.dominada).length;
  }, [todasLasPreguntasGlobal, progreso.preguntasEstado]);

  const estadisticasHistorico = useMemo(() => {
    const lista = progreso.historialTests;
    if (lista.length === 0) {
      return { totalTests: 0, notaMedia: 0, mejorNota: 0, precisionGlobal: 0 };
    }
    const sumaNotas = lista.reduce((acc, t) => acc + t.nota, 0);
    const mejorNota = lista.reduce((max, t) => Math.max(max, t.nota), 0);
    const totalAc = lista.reduce((acc, t) => acc + t.aciertos, 0);
    const totalPreg = lista.reduce((acc, t) => acc + t.total, 0);
    return {
      totalTests: lista.length,
      notaMedia: Math.round((sumaNotas / lista.length) * 10) / 10,
      mejorNota,
      precisionGlobal: totalPreg > 0 ? Math.round((totalAc / totalPreg) * 100) : 0,
    };
  }, [progreso.historialTests]);

  const abrirModalGenerar = (cantidadSugerida = 8) => {
    setCantidadModalInicial(cantidadSugerida);
    setModalGenerarAbierto(true);
  };

  const handlePreguntasGeneradasModal = (nuevas: PreguntaPool[]) => {
    if (nuevas.length === 0) return;
    onAgregarPreguntasGeneradas(nuevas);
    setMensajeGeneracion(
      `Se han añadido ${nuevas.length} preguntas nuevas personalizadas a tu banco de tests.`
    );
  };

  const iniciarTestConPreguntas = (preguntas: PreguntaPool[]) => {
    if (preguntas.length === 0) return;
    setModo('personalizado');
    setTestPreguntas(barajar(preguntas).map(barajarOpcionesPregunta));
    setTestRespuestas({});
    setTestCorregidas({});
    setTestEntregado(false);
    setTestHistorialGuardado(false);
    setTestSegundosRestantes(timerActivoTest ? minutosTest * 60 : null);
    setMensajeGeneracion(null);
  };

  const iniciarTestPersonalizado = () => {
    const limit = cantidad === 'todas' ? poolCandidatas.length : Number(cantidad);
    const seleccion = seleccionarPreguntasAdaptativas(
      poolCandidatas,
      progreso.preguntasEstado,
      limit,
      soloFalladas
    );
    setTestPreguntas(seleccion);
    setTestRespuestas({});
    setTestCorregidas({});
    setTestEntregado(false);
    setTestHistorialGuardado(false);
    setTestSegundosRestantes(timerActivoTest ? minutosTest * 60 : null);
    setMensajeGeneracion(null);
  };

  const guardarResultadoTestEnHistorial = (
    preguntas: PreguntaPool[],
    respuestasFinales: Record<string, string | boolean>,
    tipo: 'personalizado' | 'simulacro'
  ) => {
    const aciertos = preguntas.filter((p) => evaluarPregunta(p, respuestasFinales[p.id])).length;
    const total = preguntas.length;
    const desgloseUnidades = calcularDesgloseUnidades(
      preguntas,
      (p) => evaluarPregunta(p, respuestasFinales[p.id]),
      temario.unidades
    );
    onGuardarHistorialTest({
      tipo,
      aciertos,
      total,
      nota: formatearNota(aciertos, total),
      desgloseUnidades,
    });
  };

  const responderYCorregirAlInstante = (p: PreguntaPool, valor: string | boolean) => {
    if (!testPreguntas || testEntregado || testCorregidas[p.id]) return;

    const nuevasRespuestas: Record<string, string | boolean> = {
      ...testRespuestas,
      [p.id]: valor,
    };
    const nuevasCorregidas: Record<string, boolean> = {
      ...testCorregidas,
      [p.id]: true,
    };

    setTestRespuestas(nuevasRespuestas);
    setTestCorregidas(nuevasCorregidas);

    const ok = evaluarPregunta(p, valor);
    onRegistrarRespuestaPool(p.id, ok);

    const todasHechas = testPreguntas.every((q) => nuevasCorregidas[q.id]);
    if (todasHechas && !testHistorialGuardado) {
      setTestEntregado(true);
      setTestHistorialGuardado(true);
      guardarResultadoTestEnHistorial(testPreguntas, nuevasRespuestas, 'personalizado');
    }
  };

  const entregarTest = () => {
    if (!testPreguntas || testEntregado) return;
    const nuevasCorregidas: Record<string, boolean> = { ...testCorregidas };
    testPreguntas.forEach((p) => {
      if (!nuevasCorregidas[p.id]) {
        const ok = evaluarPregunta(p, testRespuestas[p.id]);
        onRegistrarRespuestaPool(p.id, ok);
        nuevasCorregidas[p.id] = true;
      }
    });
    setTestCorregidas(nuevasCorregidas);
    setTestEntregado(true);
    if (!testHistorialGuardado) {
      setTestHistorialGuardado(true);
      guardarResultadoTestEnHistorial(testPreguntas, testRespuestas, 'personalizado');
    }
  };

  const iniciarSimulacro = () => {
    const disponibles = temario.unidades.filter((u) => u.disponible).map((u) => u.id);
    const porUnidad = Math.ceil(
      temario.configExamen.preguntasTest / Math.max(1, disponibles.length)
    );
    const seleccionTest: PreguntaPool[] = [];
    disponibles.forEach((uId) => {
      const preguntasU = obtenerPreguntas([uId], progreso.preguntasGeneradas);
      const elegidas = seleccionarPreguntasAdaptativas(
        preguntasU,
        progreso.preguntasEstado,
        porUnidad,
        false
      );
      seleccionTest.push(...elegidas);
    });
    const docePreguntas = barajar(seleccionTest)
      .slice(0, temario.configExamen.preguntasTest)
      .map(barajarOpcionesPregunta);

    const todosEjs = barajar(
      temario.unidades
        .filter((u) => u.disponible)
        .flatMap((u) =>
          (ejerciciosPorUnidad[u.id]?.ejercicios ?? [])
            .filter((ej) => !ej.noHacer)
            .map((ej) => ({
              ...ej,
              apartados: ej.apartados.filter((ap) => !ap.noHacer),
              unidadNumero: u.numero,
            }))
            .filter((ej) => ej.apartados.length > 0)
        )
    );
    const cuatroEjercicios =
      totalEjerciciosSimulacro > 0 ? todosEjs.slice(0, totalEjerciciosSimulacro) : [];

    setSimPreguntas(docePreguntas);
    setSimEjercicios(cuatroEjercicios);
    setSimRespuestas({});
    setSimAutoEval({});
    setSimSolucionesVisibles({});
    setSimPistasVisibles({});
    setSimEntregado(false);
    setSimSegundosRestantes(
      timerSimulacroActivo ? temario.configExamen.duracionMinutos * 60 : null
    );
  };

  const entregarSimulacro = () => {
    if (!simPreguntas || simEntregado) return;
    let aciertos = 0;
    simPreguntas.forEach((p) => {
      const ok = evaluarPregunta(p, simRespuestas[p.id]);
      if (ok) aciertos += 1;
      onRegistrarRespuestaPool(p.id, ok);
    });
    const ejBien = simEjercicios.filter((e) => simAutoEval[e.id] === 'bien').length;
    const tiempoUsado =
      simSegundosRestantes !== null
        ? temario.configExamen.duracionMinutos * 60 - simSegundosRestantes
        : null;
    onGuardarSimulacro(aciertos, simPreguntas.length, ejBien, simEjercicios.length, tiempoUsado);
    guardarResultadoTestEnHistorial(simPreguntas, simRespuestas, 'simulacro');
    setSimEntregado(true);
  };

  const renderDesgloseUnidades = (desglose: DesgloseUnidadTest[]) => (
    <div className="flex flex-wrap items-center gap-2">
      {desglose.map((u) => (
        <span
          key={u.unidadId}
          title={u.unidadTitulo}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border tabular-nums ${claseBadgeUnidad(
            u.aciertos,
            u.total
          )}`}
        >
          <span className="font-semibold">U{u.unidadNumero}</span>
          <span className="font-mono">
            {u.aciertos}/{u.total}
          </span>
        </span>
      ))}
    </div>
  );

  const renderPreguntaCard = (
    p: PreguntaPool,
    idx: number,
    respuestas: Record<string, string | boolean>,
    setRespuestas: React.Dispatch<React.SetStateAction<Record<string, string | boolean>>>,
    estaCorregida: boolean,
    modoInstante: boolean
  ) => {
    const resp = respuestas[p.id];
    const esCorrecta = estaCorregida ? evaluarPregunta(p, resp) : null;
    const progP = progreso.preguntasEstado[p.id];
    const unidadInfo = temario.unidades.find((u) => u.id === p.unidadId);

    const handleElegirOpcion = (valor: string | boolean) => {
      if (estaCorregida) return;
      if (modoInstante) {
        responderYCorregirAlInstante(p, valor);
      } else {
        setRespuestas((prev) => ({ ...prev, [p.id]: valor }));
      }
    };

    return (
      <div
        key={p.id}
        className={`rounded-xl border p-5 md:p-6 space-y-4 ${
          estaCorregida
            ? esCorrecta
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/25 dark:bg-emerald-950/15'
              : 'border-rose-300 dark:border-rose-800 bg-rose-50/25 dark:bg-rose-950/15'
            : p.importante
              ? 'border-amber-400/90 dark:border-amber-600/80 bg-white dark:bg-slate-900'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              Pregunta {idx + 1}
            </span>
            {p.importante && <ImportanteBadge referencia={p.ejercicioImportanteRef} />}
            {unidadInfo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-sky-700 dark:text-sky-400">
                  Unidad {unidadInfo.numero}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{p.subtema}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{p.dificultad}</span>
            {p.generada && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-sky-700 dark:text-sky-400 font-medium">Generada</span>
              </>
            )}
          </div>
          {estaCorregida && progP?.dominada && (
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
              Dominada (2/2)
            </span>
          )}
        </div>

        <div className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
          <MathText text={p.enunciado} block />
        </div>

        {/* Opciones múltiples con explicación individual debajo de cada opción incorrecta */}
        {p.tipo === 'multiple' && p.opciones && (
          <div className="space-y-2.5">
            {p.opciones.map((op, oIdx) => {
              const elegida = resp === op;
              const esLaCorrecta = op === p.respuestaCorrecta;
              const explicacionIndividual =
                estaCorregida && !esLaCorrecta ? p.explicacionesOpciones?.[op] : undefined;

              let estilo =
                'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600';
              if (!estaCorregida && elegida) {
                estilo = 'border-sky-600 bg-sky-50 dark:bg-sky-950/40';
              } else if (estaCorregida) {
                if (esLaCorrecta) {
                  estilo = 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/40';
                } else if (elegida && !esLaCorrecta) {
                  estilo = 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/40';
                } else {
                  estilo =
                    'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40';
                }
              }

              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={estaCorregida}
                  onClick={() => handleElegirOpcion(op)}
                  className={`w-full text-left p-3.5 rounded-lg border text-sm text-slate-800 dark:text-slate-200 transition-colors cursor-pointer disabled:cursor-default ${estilo}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="leading-relaxed">
                      <MathText text={op} disableGlossaryRefs />
                    </div>
                    {estaCorregida && esLaCorrecta && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correcta</span>
                      </span>
                    )}
                    {estaCorregida && elegida && !esLaCorrecta && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0 mt-0.5">
                        <XCircle className="w-4 h-4" />
                        <span>Tu respuesta</span>
                      </span>
                    )}
                  </div>

                  {explicacionIndividual && (
                    <div
                      className={`mt-2.5 pt-2.5 border-t text-xs leading-relaxed ${
                        elegida
                          ? 'border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                          : 'border-slate-200/90 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <span className="font-semibold mr-1">Por qué no es correcta:</span>
                      <MathText text={explicacionIndividual} />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Verdadero / Falso */}
        {p.tipo === 'verdadero_falso' && (
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Verdadero', val: true },
              { label: 'Falso', val: false },
            ].map((item) => {
              const elegida = resp === item.val;
              const esLaCorrecta = p.respuestaCorrecta === item.val;
              let estilo =
                'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400';
              if (!estaCorregida && elegida) {
                estilo = 'border-sky-600 bg-sky-50 dark:bg-sky-950/40';
              } else if (estaCorregida) {
                if (esLaCorrecta) {
                  estilo = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
                } else if (elegida && !esLaCorrecta) {
                  estilo = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
                }
              }
              return (
                <button
                  key={item.label}
                  type="button"
                  disabled={estaCorregida}
                  onClick={() => handleElegirOpcion(item.val)}
                  className={`py-3 px-4 rounded-lg border text-sm font-medium text-slate-900 dark:text-slate-100 transition-colors cursor-pointer disabled:cursor-default ${estilo}`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Respuesta corta */}
        {p.tipo === 'respuesta_corta' && (
          <div className="space-y-2 max-w-md">
            <div className="flex items-center gap-2">
              <input
                type="text"
                disabled={estaCorregida}
                value={typeof resp === 'string' ? resp : ''}
                onChange={(e) =>
                  setRespuestas((prev) => ({ ...prev, [p.id]: e.target.value }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && modoInstante && !estaCorregida) {
                    const val = typeof resp === 'string' ? resp : '';
                    if (val.trim().length > 0) {
                      responderYCorregirAlInstante(p, val);
                    }
                  }
                }}
                placeholder="Escribe tu respuesta..."
                className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
              {modoInstante && !estaCorregida && (
                <button
                  type="button"
                  disabled={typeof resp !== 'string' || resp.trim().length === 0}
                  onClick={() =>
                    responderYCorregirAlInstante(p, typeof resp === 'string' ? resp : '')
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Comprobar</span>
                </button>
              )}
            </div>
            {estaCorregida && (
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Respuesta esperada:{' '}
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {String(p.respuestaCorrecta)}
                </span>
              </p>
            )}
          </div>
        )}

        {/* Explicación general tras corrección */}
        {estaCorregida && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
            <div
              className={`flex items-center gap-1.5 text-xs font-semibold ${
                esCorrecta
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {esCorrecta ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Correcta</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>Incorrecta</span>
                </>
              )}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <MathText text={p.explicacion} />
            </p>
          </div>
        )}
      </div>
    );
  };

  // Resumen del test personalizado finalizado
  const resumenTestActivo = useMemo(() => {
    if (!testPreguntas || !testEntregado) return null;
    const aciertos = testPreguntas.filter((p) => evaluarPregunta(p, testRespuestas[p.id])).length;
    const total = testPreguntas.length;
    const nota = formatearNota(aciertos, total);
    const desglose = calcularDesgloseUnidades(
      testPreguntas,
      (p) => evaluarPregunta(p, testRespuestas[p.id]),
      temario.unidades
    );
    return { aciertos, total, nota, desglose };
  }, [testPreguntas, testEntregado, testRespuestas, temario.unidades]);

  const resumenSimulacroActivo = useMemo(() => {
    if (!simPreguntas || !simEntregado) return null;
    const aciertos = simPreguntas.filter((p) => evaluarPregunta(p, simRespuestas[p.id])).length;
    const total = simPreguntas.length;
    const nota = formatearNota(aciertos, total);
    const desglose = calcularDesgloseUnidades(
      simPreguntas,
      (p) => evaluarPregunta(p, simRespuestas[p.id]),
      temario.unidades
    );
    return { aciertos, total, nota, desglose };
  }, [simPreguntas, simEntregado, simRespuestas, temario.unidades]);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Cabecera */}
      <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            Pool dominado: {totalDominadas}/{totalPool} preguntas
          </span>
          {progreso.preguntasGeneradas.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-sky-700 dark:text-sky-400 font-medium">
                +{progreso.preguntasGeneradas.length} generadas
              </span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>Repaso adaptativo de fallos y memoria</span>
        </div>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Tests y Simulacro de Examen
        </h1>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setModo('personalizado')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              modo === 'personalizado'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Test Personalizado
          </button>
          <button
            type="button"
            onClick={() => setModo('simulacro')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              modo === 'simulacro'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Simulacro Oficial ({etiquetaSimulacro})
          </button>
          <button
            type="button"
            onClick={() => setModo('historico')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              modo === 'historico'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Histórico de tests</span>
            <span className="font-mono text-[11px] opacity-75 tabular-nums">
              ({progreso.historialTests.length})
            </span>
          </button>
        </div>
      </div>

      {/* ================= MODO 1: TEST PERSONALIZADO ================= */}
      {modo === 'personalizado' && (
        <>
          {!testPreguntas ? (
            <div className="space-y-5">
              {/* Aviso automático cuando ya se han respondido TODAS las preguntas de las unidades elegidas */}
              {coberturaUnidadesSel.todasRespondidas && (
                <div className="rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 dark:text-sky-300">
                      <Sparkles className="w-4 h-4" />
                      <span>Has completado todas las preguntas de estas unidades</span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      Ya has respondido las{' '}
                      <strong className="font-mono">{coberturaUnidadesSel.total}</strong> preguntas
                      disponibles en las unidades seleccionadas. ¿Quieres generar más preguntas
                      nuevas para seguir practicando?
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => abrirModalGenerar(12)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-500 text-white cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generar nuevas preguntas...</span>
                    </button>
                  </div>
                </div>
              )}

              {mensajeGeneracion && (
                <div className="p-3.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{mensajeGeneracion}</span>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
                      Configura tu test de práctica
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                      El sistema mezcla de forma sutil las preguntas que has fallado hasta que las
                      domines y reintroduce de tanto en tanto preguntas ya acertadas para comprobar
                      si las recuerdas.
                    </p>
                  </div>
                  <div className="px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-xs space-y-0.5 tabular-nums shrink-0">
                    <p className="text-slate-500 dark:text-slate-400">
                      Respondidas:{' '}
                      <strong className="font-mono text-slate-900 dark:text-slate-100">
                        {coberturaUnidadesSel.respondidas}/{coberturaUnidadesSel.total}
                      </strong>
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      Sin ver:{' '}
                      <strong className="font-mono text-sky-700 dark:text-sky-400">
                        {coberturaUnidadesSel.sinResponder}
                      </strong>{' '}
                      · Por reforzar:{' '}
                      <strong className="font-mono text-rose-700 dark:text-rose-400">
                        {coberturaUnidadesSel.falladasPendientes}
                      </strong>
                    </p>
                  </div>
                </div>

                {/* Unidades */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Unidades incluidas
                    </p>
                    <button
                      type="button"
                      onClick={() => setUnidadesSel(unidadesDisponibles)}
                      className="text-xs text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      Seleccionar todas
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {temario.unidades.map((u) => {
                      const sel = unidadesSel.includes(u.id);
                      return (
                        <button
                          key={u.id}
                          type="button"
                          disabled={!u.disponible}
                          onClick={() =>
                            setUnidadesSel((prev) =>
                              prev.includes(u.id)
                                ? prev.length > 1
                                  ? prev.filter((x) => x !== u.id)
                                  : prev
                                : [...prev, u.id]
                            )
                          }
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border inline-flex items-center gap-1.5 ${
                            !u.disponible
                              ? 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                              : sel
                                ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600 cursor-pointer'
                                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer'
                          }`}
                        >
                          <span>Unidad {u.numero}</span>
                          {!u.disponible && <Lock className="w-3 h-3" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Dificultad y Cantidad */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Nivel de dificultad
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'todas' as const, label: 'Todas' },
                        { id: 'basico' as const, label: 'Básico' },
                        { id: 'medio' as const, label: 'Medio' },
                        { id: 'trampa' as const, label: 'Trampa' },
                      ].map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDificultad(d.id)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                            dificultad === d.id
                              ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Cantidad de preguntas
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(['5', '10', '20', 'todas'] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setCantidad(n)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer capitalize ${
                            cantidad === n
                              ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                              : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {n === 'todas' ? 'Todas' : n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Cuándo corregir */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Cuándo mostrar las explicaciones
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setFlujoTest('instante')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                        flujoTest === 'instante'
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Al instante (al responder cada pregunta)
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlujoTest('al_final')}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer ${
                        flujoTest === 'al_final'
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      Al finalizar todo el test
                    </button>
                  </div>
                </div>

                {/* Opciones pedagógicas */}
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  {(totalImportantesUnidadesSel > 0 || soloImportantes) && (
                    <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={soloImportantes}
                        onChange={(e) => setSoloImportantes(e.target.checked)}
                        className="rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                      />
                      <span className="inline-flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
                        <span>
                          Sólo preguntas importantes del profesor{' '}
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            ({totalImportantesUnidadesSel})
                          </span>
                        </span>
                      </span>
                    </label>
                  )}

                  <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={soloFalladas}
                      onChange={(e) => setSoloFalladas(e.target.checked)}
                      className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                    />
                    <span>Sólo preguntas falladas pendientes de dominar</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={timerActivoTest}
                        onChange={(e) => setTimerActivoTest(e.target.checked)}
                        className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                      />
                      <span>Activar temporizador opcional (desactivado por defecto)</span>
                    </label>
                    {timerActivoTest && (
                      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={minutosTest}
                          onChange={(e) =>
                            setMinutosTest(Math.max(1, Math.min(120, Number(e.target.value) || 10)))
                          }
                          className="w-16 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono tabular-nums"
                        />
                        <span>minutos</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {poolCandidatas.length} preguntas disponibles con estos filtros.
                    </p>
                    <button
                      type="button"
                      onClick={() => abrirModalGenerar(8)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generar preguntas a medida...</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={poolCandidatas.length === 0}
                    onClick={iniciarTestPersonalizado}
                    className="px-5 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Comenzar test
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Barra superior de test activo */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="text-sm text-slate-700 dark:text-slate-300 tabular-nums flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>
                    {flujoTest === 'instante' ? 'Corregidas' : 'Respondidas'}:{' '}
                    <strong className="font-mono">
                      {flujoTest === 'instante'
                        ? Object.keys(testCorregidas).length
                        : Object.keys(testRespuestas).length}
                      /{testPreguntas.length}
                    </strong>
                  </span>
                  {resumenTestActivo && (
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                      Nota: {resumenTestActivo.nota.toFixed(1)}/10 ({resumenTestActivo.aciertos}/
                      {resumenTestActivo.total})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {testSegundosRestantes !== null && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      <Clock className="w-4 h-4 text-sky-600" />
                      {formatearTiempo(testSegundosRestantes)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setTestPreguntas(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Nuevo test
                  </button>
                </div>
              </div>

              {/* Resumen guardado al finalizar el test */}
              {resumenTestActivo && (
                <div className="p-5 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-sky-800 dark:text-sky-300">
                        Resultado guardado en tu histórico de tests
                      </p>
                      <p className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums mt-0.5">
                        Nota: {resumenTestActivo.nota.toFixed(1)} / 10{' '}
                        <span className="text-sm font-sans font-normal text-slate-600 dark:text-slate-400">
                          ({resumenTestActivo.aciertos} de {resumenTestActivo.total} aciertos)
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setModo('historico')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>Ver histórico</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Desglose por unidad (verde: todas bien · gris: parcial · rojo: todas falladas):
                    </p>
                    {renderDesgloseUnidades(resumenTestActivo.desglose)}
                  </div>

                  {coberturaUnidadesSel.todasRespondidas && (
                    <div className="pt-3 border-t border-sky-200 dark:border-sky-900/60 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        ¡Ya has respondido todas las preguntas de estas unidades! ¿Quieres generar
                        más preguntas nuevas?
                      </p>
                      <button
                        type="button"
                        onClick={() => abrirModalGenerar(12)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-500 text-white cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Generar nuevas preguntas...</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Preguntas */}
              <div className="space-y-4">
                {testPreguntas.map((p, idx) =>
                  renderPreguntaCard(
                    p,
                    idx,
                    testRespuestas,
                    setTestRespuestas,
                    testEntregado || Boolean(testCorregidas[p.id]),
                    flujoTest === 'instante'
                  )
                )}
              </div>

              {!testEntregado && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={entregarTest}
                    className="px-6 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
                  >
                    {flujoTest === 'instante'
                      ? 'Finalizar test y guardar nota'
                      : 'Corregir test y guardar nota'}
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ================= MODO 2: SIMULACRO OFICIAL (12 + 4) ================= */}
      {modo === 'simulacro' && (
        <>
          {!simPreguntas ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
              <div className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Simulacro Oficial de Examen (UAX)
                </h2>
                {tienePartePractica ? (
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                    Replica la estructura oficial de la asignatura:{' '}
                    <strong>{totalTestSimulacro} preguntas tipo test</strong> (repartidas entre las
                    unidades activas) seguidas de{' '}
                    <strong>{totalEjerciciosSimulacro} ejercicios prácticos</strong> extraídos
                    directamente de la hoja de «Ejercicios para hacer en clase», con respuestas
                    ocultas para autocorrección.
                  </p>
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                    Replica la estructura oficial del examen tipo test de la asignatura:{' '}
                    <strong>{totalTestSimulacro} preguntas de opción múltiple</strong> (4 opciones,
                    una única respuesta correcta), repartidas de forma equilibrada entre todas las
                    unidades activas del temario.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tienePartePractica ? 'Parte 1 · Test' : 'Examen tipo test'}
                  </p>
                  <p className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                    {totalTestSimulacro} preguntas
                  </p>
                </div>
                {tienePartePractica ? (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Parte 2 · Práctica</p>
                    <p className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                      {totalEjerciciosSimulacro} ejercicios
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Distribución</p>
                    <p className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                      {temario.configExamen.preguntasPorUnidad} por unidad
                    </p>
                  </div>
                )}
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Duración oficial</p>
                  <p className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                    {duracionSimulacro} min (opcional)
                  </p>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={timerSimulacroActivo}
                  onChange={(e) => setTimerSimulacroActivo(e.target.checked)}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                <span>
                  Activar cronómetro de {duracionSimulacro} minutos (desactivado por defecto)
                </span>
              </label>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={iniciarSimulacro}
                  className="px-6 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
                >
                  Iniciar simulacro ({etiquetaSimulacro})
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Barra de estado del simulacro */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                  Test:{' '}
                  <strong className="font-mono">
                    {Object.keys(simRespuestas).length}/{simPreguntas.length}
                  </strong>
                  {simEjercicios.length > 0 && (
                    <>
                      {' '}
                      · Práctica autoevaluada:{' '}
                      <strong className="font-mono">
                        {Object.keys(simAutoEval).length}/{simEjercicios.length}
                      </strong>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {simSegundosRestantes !== null && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      <Clock className="w-4 h-4 text-sky-600" />
                      {formatearTiempo(simSegundosRestantes)}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setSimPreguntas(null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Salir del simulacro
                  </button>
                </div>
              </div>

              {resumenSimulacroActivo && (
                <div className="p-5 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 space-y-3">
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Resumen del simulacro guardado en tu historial
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                      {simEjercicios.length > 0 ? 'Parte Test: ' : 'Resultado Test: '}
                      <strong>
                        {resumenSimulacroActivo.nota.toFixed(1)}/10 (
                        {resumenSimulacroActivo.aciertos}/{resumenSimulacroActivo.total})
                      </strong>
                      {simEjercicios.length > 0 && (
                        <>
                          {' '}
                          · Parte Práctica:{' '}
                          <strong>
                            {simEjercicios.filter((e) => simAutoEval[e.id] === 'bien').length}/
                            {simEjercicios.length}
                          </strong>{' '}
                          ejercicios resueltos correctamente.
                        </>
                      )}
                    </p>
                  </div>
                  {renderDesgloseUnidades(resumenSimulacroActivo.desglose)}
                </div>
              )}

              {/* Parte 1: preguntas tipo test */}
              <section className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  {simEjercicios.length > 0
                    ? `Parte 1: ${simPreguntas.length} Preguntas tipo test`
                    : `${simPreguntas.length} Preguntas tipo test`}
                </h2>
                <div className="space-y-4">
                  {simPreguntas.map((p, idx) =>
                    renderPreguntaCard(p, idx, simRespuestas, setSimRespuestas, simEntregado, false)
                  )}
                </div>
              </section>

              {/* Parte 2: ejercicios prácticos (solo si la asignatura incluye parte práctica) */}
              {simEjercicios.length > 0 && (
                <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <div className="space-y-1">
                    <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-slate-100">
                      Parte 2: {simEjercicios.length} Ejercicios prácticos de clase
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Resuélvelos en papel como en el examen real y despliega las soluciones paso a
                      paso al terminar para autoevaluarte.
                    </p>
                  </div>

                <div className="space-y-5">
                  {simEjercicios.map((ej, idx) => {
                    const abierta = Boolean(simSolucionesVisibles[ej.id]);
                    const pistaAbierta = Boolean(simPistasVisibles[ej.id]);
                    const evalActual = simAutoEval[ej.id];
                    return (
                      <div
                        key={ej.id}
                        className={`rounded-xl border bg-white dark:bg-slate-900 p-5 md:p-6 space-y-4 ${
                          ej.importante
                            ? 'border-amber-400/90 dark:border-amber-600/80'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                              Ejercicio práctico {idx + 1} (Unidad {ej.unidadNumero} · Ej. {ej.numero})
                            </span>
                            {ej.importante && <ImportanteBadge />}
                          </div>
                          <span className="tabular-nums">
                            {ej.apartados.length}{' '}
                            {ej.apartados.length === 1 ? 'apartado' : 'apartados'}
                          </span>
                        </div>

                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                          <MathText text={ej.titulo} />
                        </h3>

                        <div className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                          <MathText text={ej.enunciadoGeneral} block />
                        </div>

                        {ej.datosEnunciado && <DatosEnunciadoPanel datos={ej.datosEnunciado} />}

                        {ej.diagramaGrafoId && (
                          <div className="pt-1">
                            <ExerciseGraphDiagram id={ej.diagramaGrafoId} />
                          </div>
                        )}

                        <ul className="space-y-2 text-sm text-slate-800 dark:text-slate-200 pl-4 list-disc">
                          {ej.apartados.map((ap) => (
                            <li key={ap.id} className="space-y-2">
                              <div>
                                <span className="font-mono font-semibold mr-1.5">{ap.letra}</span>
                                <MathText text={ap.enunciado} />
                              </div>
                              {ap.diagramaGrafoId && (
                                <ExerciseGraphDiagram id={ap.diagramaGrafoId} />
                              )}
                            </li>
                          ))}
                        </ul>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setSimPistasVisibles((prev) => ({
                                  ...prev,
                                  [ej.id]: !prev[ej.id],
                                }))
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                            >
                              <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                              {pistaAbierta ? 'Ocultar pistas' : 'Ver pistas'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSimSolucionesVisibles((prev) => ({
                                  ...prev,
                                  [ej.id]: !prev[ej.id],
                                }))
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white cursor-pointer"
                            >
                              <span>
                                {abierta
                                  ? 'Ocultar soluciones'
                                  : 'Mostrar soluciones para autocorrección'}
                              </span>
                              {abierta ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setSimAutoEval((prev) => ({ ...prev, [ej.id]: 'bien' }))
                              }
                              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                                evalActual === 'bien'
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              Me salió bien
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setSimAutoEval((prev) => ({ ...prev, [ej.id]: 'repasar' }))
                              }
                              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                                evalActual === 'repasar'
                                  ? 'border-rose-600 bg-rose-600 text-white'
                                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              Necesito repasar
                            </button>
                          </div>
                        </div>

                        {pistaAbierta && (
                          <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 space-y-1 text-xs text-slate-800 dark:text-slate-200">
                            {ej.apartados.map((ap) => (
                              <p key={ap.id}>
                                <strong className="font-mono mr-1">{ap.letra}:</strong>
                                <MathText text={ap.pista} />
                              </p>
                            ))}
                          </div>
                        )}

                        {abierta && (
                          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3 text-sm">
                            {ej.importante && ej.notaImportante && (
                              <div className="p-3 rounded-lg bg-amber-50/90 dark:bg-amber-950/35 border border-amber-400/80 dark:border-amber-700/80 text-xs text-amber-950 dark:text-amber-100 space-y-1">
                                <div className="font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-300 uppercase tracking-wide text-[11px]">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
                                  <span>Nota importante del profesor</span>
                                </div>
                                <p className="leading-relaxed">
                                  <MathText text={ej.notaImportante} />
                                </p>
                              </div>
                            )}
                            {ej.apartados.map((ap) => (
                              <div
                                key={ap.id}
                                className="pb-3 last:pb-0 border-b last:border-b-0 border-slate-200 dark:border-slate-800 space-y-1"
                              >
                                <p className="font-semibold text-slate-900 dark:text-slate-100">
                                  <span className="font-mono mr-1.5">{ap.letra}</span>
                                  <MathText text={ap.resultadoFinal} />
                                </p>
                                <ol className="list-decimal pl-5 text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                                  {ap.solucionPasos.map((s, sIdx) => (
                                    <li key={sIdx}>
                                      <MathText text={s} />
                                    </li>
                                  ))}
                                </ol>
                                {ap.tablaSolucion && (
                                  <div className="overflow-x-auto pt-1.5">
                                    <table className="w-auto min-w-[260px] text-center border-collapse text-xs border border-slate-200 dark:border-slate-700">
                                      <thead>
                                        <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                                          {ap.tablaSolucion.encabezados.map((h, hIdx) => (
                                            <th
                                              key={hIdx}
                                              className="py-1.5 px-2.5 font-semibold text-slate-900 dark:text-slate-100 border-r last:border-r-0 border-slate-200 dark:border-slate-700 whitespace-nowrap"
                                            >
                                              <MathText text={h} disableGlossaryRefs />
                                            </th>
                                          ))}
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                                        {ap.tablaSolucion.filas.map((fila, fIdx) => (
                                          <tr key={fIdx} className="bg-white dark:bg-slate-900/60">
                                            {fila.map((celda, cIdx) => (
                                              <td
                                                key={cIdx}
                                                className={`py-1 px-2.5 border-r last:border-r-0 border-slate-200 dark:border-slate-800 ${
                                                  cIdx === fila.length - 1
                                                    ? 'font-bold text-emerald-800 dark:text-emerald-300'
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
                                {ap.diagramaGrafoSolucionId && (
                                  <div className="pt-2">
                                    <ExerciseGraphDiagram id={ap.diagramaGrafoSolucionId} />
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
              )}

              {!simEntregado && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={entregarSimulacro}
                    className="px-6 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
                  >
                    Finalizar y corregir simulacro
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ================= MODO 3: HISTÓRICO DE TESTS ================= */}
      {modo === 'historico' && (
        <div className="space-y-6">
          {/* Resumen global + leyenda */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Histórico de tests y notas
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Consulta la evolución de tus notas y qué unidades dominaste o fallaste en cada
                  test.
                </p>
              </div>

              {!confirmandoResetTests ? (
                <button
                  type="button"
                  onClick={() => setConfirmandoResetTests(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reiniciar tests</span>
                </button>
              ) : (
                <div className="p-3 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 space-y-2 max-w-sm">
                  <p className="text-xs text-rose-900 dark:text-rose-200">
                    ¿Quieres volver a empezar los tests desde cero (borrando notas y dominio del
                    pool)?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onReiniciarTests(false);
                        setConfirmandoResetTests(false);
                      }}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-rose-600 text-white cursor-pointer"
                    >
                      Reiniciar (mantener generadas)
                    </button>
                    {progreso.preguntasGeneradas.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          onReiniciarTests(true);
                          setConfirmandoResetTests(false);
                        }}
                        className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-rose-400 text-rose-800 dark:text-rose-200 cursor-pointer"
                      >
                        Reiniciar todo
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmandoResetTests(false)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">Tests realizados</p>
                <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                  {estadisticasHistorico.totalTests}
                </p>
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">Nota media</p>
                <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                  {estadisticasHistorico.totalTests > 0
                    ? `${estadisticasHistorico.notaMedia.toFixed(1)}/10`
                    : '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">Mejor nota</p>
                <p className="font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                  {estadisticasHistorico.totalTests > 0
                    ? `${estadisticasHistorico.mejorNota.toFixed(1)}/10`
                    : '—'}
                </p>
              </div>
              <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50">
                <p className="text-xs text-slate-500 dark:text-slate-400">Precisión global</p>
                <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                  {estadisticasHistorico.totalTests > 0
                    ? `${estadisticasHistorico.precisionGlobal}%`
                    : '—'}
                </p>
              </div>
            </div>

            {/* Leyenda de colores por unidad */}
            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Código por unidad:
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-emerald-400 dark:border-emerald-700 bg-emerald-100/90 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-medium">
                Verde: todas correctas
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-600 bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-medium">
                Gris: algunas correctas y algunas falladas
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-rose-400 dark:border-rose-700 bg-rose-100/90 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 font-medium">
                Rojo: todas falladas
              </span>
            </div>
          </div>

          {/* Lista de tests */}
          {progreso.historialTests.length === 0 ? (
            <div className="py-14 px-6 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Todavía no has completado ningún test. Haz tu primer test personalizado o simulacro
                para ver aquí tu nota y el desglose por unidad.
              </p>
              <button
                type="button"
                onClick={() => setModo('personalizado')}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white cursor-pointer"
              >
                Configurar un test
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {progreso.historialTests.map((t) => {
                const pct = t.total > 0 ? Math.round((t.aciertos / t.total) * 100) : 0;
                const aprobado = t.nota >= 5;
                return (
                  <div
                    key={t.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {t.tipo === 'simulacro' ? 'Simulacro Oficial (12 + 4)' : 'Test Personalizado'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{formatearFechaHora(t.fecha)}</span>
                      </div>
                      {renderDesgloseUnidades(t.desgloseUnidades)}
                    </div>

                    <div className="flex md:flex-col items-baseline md:items-end justify-between gap-1 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 dark:border-slate-800">
                      <span
                        className={`font-mono text-2xl font-semibold tabular-nums ${
                          aprobado
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {t.nota.toFixed(1)}
                        <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                          /10
                        </span>
                      </span>
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                        {t.aciertos}/{t.total} aciertos ({pct}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <GenerarPreguntasModal
        abierto={modalGenerarAbierto}
        onCerrar={() => setModalGenerarAbierto(false)}
        unidadesIniciales={unidadesSel}
        dificultadInicial={dificultad}
        cantidadInicial={cantidadModalInicial}
        progreso={progreso}
        preguntasExistentes={todasLasPreguntasGlobal}
        onPreguntasGeneradas={handlePreguntasGeneradasModal}
        onIniciarTestConPreguntas={iniciarTestConPreguntas}
      />
    </div>
  );
};
