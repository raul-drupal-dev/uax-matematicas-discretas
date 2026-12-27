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
} from 'lucide-react';
import {
  TEMARIO,
  EJERCICIOS_POR_UNIDAD,
  obtenerTodasLasPreguntas,
  obtenerUnidadesDisponibles,
} from '../data';
import {
  DificultadPregunta,
  EjercicioClase,
  PreguntaPool,
  ProgresoUsuario,
} from '../types';
import { MathText } from './MathText';
import { DatosEnunciadoPanel } from './DatosEnunciadoPanel';
import { ExerciseGraphDiagram } from './GraphDiagrams';

type ModoTests = 'personalizado' | 'simulacro';

interface TestsViewProps {
  progreso: ProgresoUsuario;
  onRegistrarRespuestaPool: (preguntaId: string, correcta: boolean) => void;
  onGuardarSimulacro: (
    aciertosTest: number,
    totalTest: number,
    ejerciciosBien: number,
    totalEjercicios: number,
    tiempoSegundos: number | null
  ) => void;
}

function barajar<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
  const aceptadas = p.respuestasAceptadas ?? [String(p.respuestaCorrecta)];
  return aceptadas.some((a) => normalizarRespuesta(a) === norm);
}

function formatearTiempo(seg: number): string {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TestsView: React.FC<TestsViewProps> = ({
  progreso,
  onRegistrarRespuestaPool,
  onGuardarSimulacro,
}) => {
  const [modo, setModo] = useState<ModoTests>('personalizado');

  // --- Configuración Test Personalizado ---
  const [unidadesSel, setUnidadesSel] = useState<string[]>(() => obtenerUnidadesDisponibles());
  const [dificultad, setDificultad] = useState<'todas' | DificultadPregunta>('todas');
  const [cantidad, setCantidad] = useState<'5' | '10' | '20' | 'todas'>('10');
  const [soloFalladas, setSoloFalladas] = useState(false);
  const [timerActivoTest, setTimerActivoTest] = useState(false); // Desactivado por defecto
  const [minutosTest, setMinutosTest] = useState(15);

  // --- Sesión Test Personalizado ---
  const [testPreguntas, setTestPreguntas] = useState<PreguntaPool[] | null>(null);
  const [testRespuestas, setTestRespuestas] = useState<Record<string, string | boolean>>({});
  const [testEntregado, setTestEntregado] = useState(false);
  const [testSegundosRestantes, setTestSegundosRestantes] = useState<number | null>(null);

  // --- Simulacro Oficial 12+4 ---
  const [timerSimulacroActivo, setTimerSimulacroActivo] = useState(false); // Desactivado por defecto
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

  const poolCandidatas = useMemo(() => {
    const todas = obtenerTodasLasPreguntas(unidadesSel);
    return todas.filter((p) => {
      if (dificultad !== 'todas' && p.dificultad !== dificultad) return false;
      if (soloFalladas) {
        const st = progreso.preguntasEstado[p.id];
        if (!st || st.dominada || st.totalFallos === 0) return false;
      }
      return true;
    });
  }, [unidadesSel, dificultad, soloFalladas, progreso.preguntasEstado]);

  const totalPool = obtenerTodasLasPreguntas().length;
  const totalDominadas = useMemo(() => {
    return obtenerTodasLasPreguntas().filter((p) => progreso.preguntasEstado[p.id]?.dominada).length;
  }, [progreso.preguntasEstado]);

  const iniciarTestPersonalizado = () => {
    const barajadas = barajar(poolCandidatas);
    const limit = cantidad === 'todas' ? barajadas.length : Number(cantidad);
    const seleccion = barajadas.slice(0, limit);
    setTestPreguntas(seleccion);
    setTestRespuestas({});
    setTestEntregado(false);
    setTestSegundosRestantes(timerActivoTest ? minutosTest * 60 : null);
  };

  const entregarTest = () => {
    if (!testPreguntas || testEntregado) return;
    testPreguntas.forEach((p) => {
      const ok = evaluarPregunta(p, testRespuestas[p.id]);
      onRegistrarRespuestaPool(p.id, ok);
    });
    setTestEntregado(true);
  };

  const iniciarSimulacro = () => {
    const disponibles = TEMARIO.unidades.filter((u) => u.disponible).map((u) => u.id);
    const porUnidad = Math.ceil(TEMARIO.configExamen.preguntasTest / Math.max(1, disponibles.length));
    const seleccionTest: PreguntaPool[] = [];
    disponibles.forEach((uId) => {
      const preguntasU = barajar(obtenerTodasLasPreguntas([uId]));
      seleccionTest.push(...preguntasU.slice(0, porUnidad));
    });
    const docePreguntas = barajar(seleccionTest).slice(0, TEMARIO.configExamen.preguntasTest);

    const todosEjs = barajar(
      TEMARIO.unidades
        .filter((u) => u.disponible)
        .flatMap((u) =>
          (EJERCICIOS_POR_UNIDAD[u.id]?.ejercicios ?? [])
            .filter((ej) => !ej.noHacer)
            .map((ej) => ({
              ...ej,
              apartados: ej.apartados.filter((ap) => !ap.noHacer),
              unidadNumero: u.numero,
            }))
            .filter((ej) => ej.apartados.length > 0)
        )
    );
    const cuatroEjercicios = todosEjs.slice(0, TEMARIO.configExamen.ejerciciosPracticos);

    setSimPreguntas(docePreguntas);
    setSimEjercicios(cuatroEjercicios);
    setSimRespuestas({});
    setSimAutoEval({});
    setSimSolucionesVisibles({});
    setSimPistasVisibles({});
    setSimEntregado(false);
    setSimSegundosRestantes(
      timerSimulacroActivo ? TEMARIO.configExamen.duracionMinutos * 60 : null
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
        ? TEMARIO.configExamen.duracionMinutos * 60 - simSegundosRestantes
        : null;
    onGuardarSimulacro(aciertos, simPreguntas.length, ejBien, simEjercicios.length, tiempoUsado);
    setSimEntregado(true);
  };

  const renderPreguntaCard = (
    p: PreguntaPool,
    idx: number,
    respuestas: Record<string, string | boolean>,
    setRespuestas: React.Dispatch<React.SetStateAction<Record<string, string | boolean>>>,
    entregado: boolean
  ) => {
    const resp = respuestas[p.id];
    const esCorrecta = entregado ? evaluarPregunta(p, resp) : null;
    const progP = progreso.preguntasEstado[p.id];

    return (
      <div
        key={p.id}
        className={`rounded-xl border p-5 md:p-6 space-y-4 ${
          entregado
            ? esCorrecta
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/30 dark:bg-emerald-950/15'
              : 'border-rose-300 dark:border-rose-800 bg-rose-50/30 dark:bg-rose-950/15'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              Pregunta {idx + 1}
            </span>
            <span aria-hidden="true">·</span>
            <span>{p.subtema}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{p.dificultad}</span>
          </div>
          {progP?.dominada && (
            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
              Dominada (2/2)
            </span>
          )}
        </div>

        <div className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
          <MathText text={p.enunciado} block />
        </div>

        {/* Opciones múltiples */}
        {p.tipo === 'multiple' && p.opciones && (
          <div className="space-y-2">
            {p.opciones.map((op, oIdx) => {
              const elegida = resp === op;
              const esLaCorrecta = op === p.respuestaCorrecta;
              let estilo =
                'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600';
              if (!entregado && elegida) {
                estilo = 'border-sky-600 bg-sky-50 dark:bg-sky-950/40';
              } else if (entregado) {
                if (esLaCorrecta) {
                  estilo = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
                } else if (elegida && !esLaCorrecta) {
                  estilo = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
                }
              }
              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={entregado}
                  onClick={() => setRespuestas((prev) => ({ ...prev, [p.id]: op }))}
                  className={`w-full text-left p-3.5 rounded-lg border text-sm text-slate-800 dark:text-slate-200 transition-colors cursor-pointer disabled:cursor-default ${estilo}`}
                >
                  <MathText text={op} disableGlossaryRefs />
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
              if (!entregado && elegida) {
                estilo = 'border-sky-600 bg-sky-50 dark:bg-sky-950/40';
              } else if (entregado) {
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
                  disabled={entregado}
                  onClick={() => setRespuestas((prev) => ({ ...prev, [p.id]: item.val }))}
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
          <div className="space-y-2 max-w-sm">
            <input
              type="text"
              disabled={entregado}
              value={typeof resp === 'string' ? resp : ''}
              onChange={(e) =>
                setRespuestas((prev) => ({ ...prev, [p.id]: e.target.value }))
              }
              placeholder="Escribe tu respuesta..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            {entregado && (
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Respuesta esperada:{' '}
                <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                  {String(p.respuestaCorrecta)}
                </span>
              </p>
            )}
          </div>
        )}

        {/* Explicación tras entrega */}
        {entregado && (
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

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Cabecera */}
      <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            Pool dominado: {totalDominadas}/{totalPool} preguntas
          </span>
          <span aria-hidden="true">·</span>
          <span>Criterio de dominio: 2 aciertos seguidos sin fallar</span>
          <span aria-hidden="true">·</span>
          <span>Sin temporizador por defecto</span>
        </div>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Tests y Simulacro de Examen
        </h1>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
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
            Simulacro Oficial (12 + 4)
          </button>
        </div>
      </div>

      {/* ================= MODO 1: TEST PERSONALIZADO ================= */}
      {modo === 'personalizado' && (
        <>
          {!testPreguntas ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
              <div className="space-y-1">
                <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Configura tu test de práctica
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Elige unidades, dificultad y cantidad de preguntas. Cada pregunta pasa a estado «dominada» al acertarla 2 veces seguidas.
                </p>
              </div>

              {/* Unidades */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Unidades incluidas
                </p>
                <div className="flex flex-wrap gap-2">
                  {TEMARIO.unidades.map((u) => {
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

              {/* Opciones pedagógicas */}
              <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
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
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {poolCandidatas.length} preguntas disponibles con estos filtros.
                </p>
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
          ) : (
            <div className="space-y-6">
              {/* Barra superior de test activo */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                  Respondidas:{' '}
                  <strong className="font-mono">
                    {Object.keys(testRespuestas).length}/{testPreguntas.length}
                  </strong>
                  {testEntregado && (
                    <span className="ml-4 font-semibold text-emerald-700 dark:text-emerald-400">
                      Aciertos:{' '}
                      {testPreguntas.filter((p) => evaluarPregunta(p, testRespuestas[p.id])).length}/
                      {testPreguntas.length}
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

              {/* Preguntas */}
              <div className="space-y-4">
                {testPreguntas.map((p, idx) =>
                  renderPreguntaCard(p, idx, testRespuestas, setTestRespuestas, testEntregado)
                )}
              </div>

              {!testEntregado && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={entregarTest}
                    className="px-6 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
                  >
                    Corregir test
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
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                  Replica la estructura oficial de la asignatura: <strong>12 preguntas tipo test</strong> (repartidas entre las unidades activas) seguidas de <strong>4 ejercicios prácticos</strong> extraídos directamente de la hoja de «Ejercicios para hacer en clase», con respuestas ocultas para autocorrección.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Parte 1 · Test</p>
                  <p className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                    12 preguntas
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Parte 2 · Práctica</p>
                  <p className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                    4 ejercicios
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Duración oficial</p>
                  <p className="font-mono text-xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                    120 min (opcional)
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
                <span>Activar cronómetro de 120 minutos (desactivado por defecto)</span>
              </label>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={iniciarSimulacro}
                  className="px-6 py-2.5 text-sm font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
                >
                  Iniciar simulacro 12 + 4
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
                  </strong>{' '}
                  · Práctica autoevaluada:{' '}
                  <strong className="font-mono">
                    {Object.keys(simAutoEval).length}/{simEjercicios.length}
                  </strong>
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

              {simEntregado && (
                <div className="p-5 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 space-y-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Resumen del simulacro guardado en tu historial
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 tabular-nums">
                    Parte Test:{' '}
                    <strong>
                      {simPreguntas.filter((p) => evaluarPregunta(p, simRespuestas[p.id])).length}/
                      {simPreguntas.length}
                    </strong>{' '}
                    aciertos · Parte Práctica:{' '}
                    <strong>
                      {simEjercicios.filter((e) => simAutoEval[e.id] === 'bien').length}/
                      {simEjercicios.length}
                    </strong>{' '}
                    ejercicios resueltos correctamente.
                  </p>
                </div>
              )}

              {/* Parte 1: 12 preguntas tipo test */}
              <section className="space-y-4">
                <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-slate-100">
                  Parte 1: 12 Preguntas tipo test
                </h2>
                <div className="space-y-4">
                  {simPreguntas.map((p, idx) =>
                    renderPreguntaCard(p, idx, simRespuestas, setSimRespuestas, simEntregado)
                  )}
                </div>
              </section>

              {/* Parte 2: 4 ejercicios prácticos */}
              <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-slate-100">
                    Parte 2: 4 Ejercicios prácticos de clase
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Resuélvelos en papel como en el examen real y despliega las soluciones paso a paso al terminar para autoevaluarte.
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
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 md:p-6 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-sky-700 dark:text-sky-400">
                            Ejercicio práctico {idx + 1} (Unidad {ej.unidadNumero} · Ej. {ej.numero})
                          </span>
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
                                {abierta ? 'Ocultar soluciones' : 'Mostrar soluciones para autocorrección'}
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
    </div>
  );
};
