import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  Lock,
} from 'lucide-react';
import { useSubject } from '../context/SubjectContext';
import { ApartadoEjercicio, FlashcardItem, ParEmparejar, ProgresoUsuario } from '../types';
import { MathText, MathFormula } from './MathText';
import { ImportanteBadge } from './ImportanteBadge';
import { FlashcardDeck } from './FlashcardDeck';

type SubJuego = 'flashcards' | 'racha_vf' | 'emparejar' | 'demostraciones';

interface JuegosViewProps {
  progreso: ProgresoUsuario;
  onActualizarProgreso: (fn: (prev: ProgresoUsuario) => ProgresoUsuario) => void;
  onRegistrarRespuestaPool: (preguntaId: string, correcta: boolean) => void;
}

function barajarArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface DemoConMeta {
  unidadNumero: number;
  ejercicioNumero: number;
  importante: boolean;
  apartado: ApartadoEjercicio;
}

export const JuegosView: React.FC<JuegosViewProps> = ({
  progreso,
  onActualizarProgreso,
  onRegistrarRespuestaPool,
}) => {
  const {
    temario,
    teoriaPorUnidad,
    ejerciciosPorUnidad,
    juegos,
    unidadesDisponibles,
    obtenerPreguntas,
  } = useSubject();

  const [unidadesActivas, setUnidadesActivas] = useState<string[]>(() => unidadesDisponibles);

  // --- Flashcards ---
  const flashcardsBase = useMemo(
    () => juegos.flashcards.filter((f) => unidadesActivas.includes(f.unidadId)),
    [juegos.flashcards, unidadesActivas]
  );
  const [cards, setCards] = useState<FlashcardItem[]>(() => flashcardsBase);
  const [cardIdx, setCardIdx] = useState(0);
  const [volteada, setVolteada] = useState(false);

  useEffect(() => {
    setCards(flashcardsBase);
    setCardIdx(0);
    setVolteada(false);
  }, [flashcardsBase]);

  // --- Racha V/F ---
  const preguntasVF = useMemo(
    () =>
      obtenerPreguntas(unidadesActivas).filter((p) => p.tipo === 'verdadero_falso'),
    [obtenerPreguntas, unidadesActivas]
  );
  const [ordenVF, setOrdenVF] = useState<string[]>(() =>
    barajarArray(preguntasVF.map((p) => p.id))
  );
  const [vfIdx, setVfIdx] = useState(0);
  const [vfFeedback, setVfFeedback] = useState<{
    elegida: boolean;
    correcta: boolean;
  } | null>(null);

  useEffect(() => {
    setOrdenVF(barajarArray(preguntasVF.map((p) => p.id)));
    setVfIdx(0);
    setVfFeedback(null);
  }, [preguntasVF]);

  // --- Emparejar ---
  const tablerosDisponibles = useMemo(
    () => juegos.tablerosEmparejar.filter((t) => unidadesActivas.includes(t.unidadId)),
    [juegos.tablerosEmparejar, unidadesActivas]
  );
  const [modoEmparejar, setModoEmparejar] = useState<string>(
    () => juegos.tablerosEmparejar[0]?.id ?? ''
  );
  const tableroActual =
    tablerosDisponibles.find((t) => t.id === modoEmparejar) ??
    tablerosDisponibles[0] ??
    juegos.tablerosEmparejar[0] ??
    null;
  const paresBase = tableroActual?.pares ?? [];

  const [derechaBarajada, setDerechaBarajada] = useState<ParEmparejar[]>(() =>
    barajarArray(paresBase)
  );
  const [selIzq, setSelIzq] = useState<string | null>(null);
  const [emparejados, setEmparejados] = useState<string[]>([]);
  const [errorEmparejar, setErrorEmparejar] = useState<string | null>(null);
  const [intentosEmparejar, setIntentosEmparejar] = useState(0);

  useEffect(() => {
    if (!tablerosDisponibles.some((t) => t.id === modoEmparejar) && tablerosDisponibles[0]) {
      const primero = tablerosDisponibles[0];
      setModoEmparejar(primero.id);
      setDerechaBarajada(barajarArray(primero.pares));
      setSelIzq(null);
      setEmparejados([]);
      setErrorEmparejar(null);
      setIntentosEmparejar(0);
    }
  }, [tablerosDisponibles, modoEmparejar]);

  // --- Constructor de Demostraciones ---
  const demostracionesTotales = useMemo<DemoConMeta[]>(() => {
    return temario.unidades
      .filter((u) => u.disponible)
      .flatMap((u) => {
        const ejs = ejerciciosPorUnidad[u.id]?.ejercicios ?? [];
        return ejs
          .filter((ej) => !ej.noHacer)
          .flatMap((ej) =>
            ej.apartados
              .filter((ap) => !ap.noHacer && Boolean(ap.pasosDemostracion))
              .map((apartado) => ({
                unidadNumero: u.numero,
                ejercicioNumero: ej.numero,
                importante: Boolean(ej.importante),
                apartado,
              }))
          );
      });
  }, [temario.unidades, ejerciciosPorUnidad]);

  const demostraciones = useMemo<DemoConMeta[]>(() => {
    return temario.unidades
      .filter((u) => u.disponible && unidadesActivas.includes(u.id))
      .flatMap((u) => {
        const ejs = ejerciciosPorUnidad[u.id]?.ejercicios ?? [];
        return ejs
          .filter((ej) => !ej.noHacer)
          .flatMap((ej) =>
            ej.apartados
              .filter((ap) => !ap.noHacer && Boolean(ap.pasosDemostracion))
              .map((apartado) => ({
                unidadNumero: u.numero,
                ejercicioNumero: ej.numero,
                importante: Boolean(ej.importante),
                apartado,
              }))
          );
      });
  }, [temario.unidades, ejerciciosPorUnidad, unidadesActivas]);

  const tabsDisponibles = useMemo(() => {
    const tabs: Array<{ id: SubJuego; label: string }> = [];
    if (juegos.flashcards.length > 0) {
      tabs.push({ id: 'flashcards', label: 'Flashcards' });
    }
    if (obtenerPreguntas().some((p) => p.tipo === 'verdadero_falso')) {
      tabs.push({ id: 'racha_vf', label: 'Racha V/F' });
    }
    if (juegos.tablerosEmparejar.length > 0) {
      tabs.push({ id: 'emparejar', label: 'Emparejar' });
    }
    if (demostracionesTotales.length > 0) {
      tabs.push({ id: 'demostraciones', label: 'Constructor de Demostraciones' });
    }
    return tabs;
  }, [juegos.flashcards.length, juegos.tablerosEmparejar.length, demostracionesTotales.length, obtenerPreguntas]);

  const [juegoActivo, setJuegoActivo] = useState<SubJuego>(
    () => tabsDisponibles[0]?.id ?? 'flashcards'
  );

  useEffect(() => {
    if (tabsDisponibles.length > 0 && !tabsDisponibles.some((t) => t.id === juegoActivo)) {
      setJuegoActivo(tabsDisponibles[0].id);
    }
  }, [tabsDisponibles, juegoActivo]);

  const [demoId, setDemoId] = useState<string>(
    () => demostraciones[0]?.apartado.id ?? ''
  );
  const demoActual =
    demostraciones.find((d) => d.apartado.id === demoId) ?? demostraciones[0];

  const [pasosDisponibles, setPasosDisponibles] = useState<string[]>(() =>
    demoActual?.apartado.pasosDemostracion
      ? barajarArray(demoActual.apartado.pasosDemostracion.pasosOrdenados)
      : []
  );
  const [pasosConstruidos, setPasosConstruidos] = useState<string[]>([]);
  const [resultadoDemo, setResultadoDemo] = useState<'correcto' | 'incorrecto' | null>(null);

  useEffect(() => {
    if (!demostraciones.some((d) => d.apartado.id === demoId) && demostraciones[0]) {
      const primero = demostraciones[0];
      setDemoId(primero.apartado.id);
      setPasosDisponibles(
        primero.apartado.pasosDemostracion
          ? barajarArray(primero.apartado.pasosDemostracion.pasosOrdenados)
          : []
      );
      setPasosConstruidos([]);
      setResultadoDemo(null);
    }
  }, [demostraciones, demoId]);

  // --- Handlers ---
  const toggleUnidad = (id: string) => {
    setUnidadesActivas((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((u) => u !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const cambiarModoEmparejar = (nuevo: string) => {
    const tab =
      juegos.tablerosEmparejar.find((t) => t.id === nuevo) ?? juegos.tablerosEmparejar[0];
    if (!tab) return;
    setModoEmparejar(tab.id);
    setDerechaBarajada(barajarArray(tab.pares));
    setSelIzq(null);
    setEmparejados([]);
    setErrorEmparejar(null);
    setIntentosEmparejar(0);
  };

  const intentarEmparejar = (idDer: string) => {
    if (!selIzq || emparejados.includes(idDer) || !tableroActual) return;
    setIntentosEmparejar((n) => n + 1);
    if (selIzq === idDer) {
      const nuevos = [...emparejados, idDer];
      setEmparejados(nuevos);
      setSelIzq(null);
      setErrorEmparejar(null);
      if (nuevos.length === paresBase.length) {
        onActualizarProgreso((prev) => ({
          ...prev,
          emparejarCompletados: Array.from(
            new Set([...prev.emparejarCompletados, tableroActual.id])
          ),
        }));
      }
    } else {
      setErrorEmparejar('Esa pareja no coincide. Revisa la definición e inténtalo de nuevo.');
    }
  };

  const seleccionarDemo = (id: string) => {
    setDemoId(id);
    const d = demostraciones.find((x) => x.apartado.id === id);
    setPasosDisponibles(
      d?.apartado.pasosDemostracion ? barajarArray(d.apartado.pasosDemostracion.pasosOrdenados) : []
    );
    setPasosConstruidos([]);
    setResultadoDemo(null);
  };

  const moverPaso = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pasosConstruidos.length) return;
    const next = [...pasosConstruidos];
    [next[idx], next[target]] = [next[target], next[idx]];
    setPasosConstruidos(next);
    setResultadoDemo(null);
  };

  const comprobarDemo = () => {
    if (!demoActual?.apartado.pasosDemostracion) return;
    const esperados = demoActual.apartado.pasosDemostracion.pasosOrdenados;
    const ok =
      pasosConstruidos.length === esperados.length &&
      pasosConstruidos.every((p, idx) => p === esperados[idx]);
    setResultadoDemo(ok ? 'correcto' : 'incorrecto');
    if (ok) {
      onActualizarProgreso((prev) => ({
        ...prev,
        demostracionesCompletadas: Array.from(
          new Set([...prev.demostracionesCompletadas, demoActual.apartado.id])
        ),
      }));
    }
  };

  const preguntaVFActual = useMemo(() => {
    if (preguntasVF.length === 0) return null;
    const idActual = ordenVF[vfIdx % ordenVF.length];
    return preguntasVF.find((p) => p.id === idActual) ?? preguntasVF[0];
  }, [preguntasVF, ordenVF, vfIdx]);

  const responderVF = (valor: boolean) => {
    if (!preguntaVFActual || vfFeedback) return;
    const correcta = preguntaVFActual.respuestaCorrecta === valor;
    setVfFeedback({ elegida: valor, correcta });
    onRegistrarRespuestaPool(preguntaVFActual.id, correcta);
    onActualizarProgreso((prev) => {
      const nuevaRacha = correcta ? prev.rachaActualVF + 1 : 0;
      return {
        ...prev,
        rachaActualVF: nuevaRacha,
        mejorRachaVF: Math.max(prev.mejorRachaVF, nuevaRacha),
      };
    });
  };

  const siguienteVF = () => {
    setVfFeedback(null);
    if (vfIdx + 1 >= ordenVF.length) {
      setOrdenVF(barajarArray(preguntasVF.map((p) => p.id)));
      setVfIdx(0);
    } else {
      setVfIdx((i) => i + 1);
    }
  };

  const cardActual = cards[cardIdx];

  const handleFlipCard = useCallback(() => {
    if (!cardActual) return;
    setVolteada((v) => !v);
    onActualizarProgreso((prev) => ({
      ...prev,
      flashcardsRevisadas: Array.from(
        new Set([...prev.flashcardsRevisadas, cardActual.id])
      ),
    }));
  }, [cardActual, onActualizarProgreso]);

  const handlePrevCard = useCallback(() => {
    setCardIdx((i) => (i - 1 + cards.length) % cards.length);
    setVolteada(false);
  }, [cards.length]);

  const handleNextCard = useCallback(() => {
    setCardIdx((i) => (i + 1) % cards.length);
    setVolteada(false);
  }, [cards.length]);

  const handleShuffleCards = useCallback(() => {
    setCards(barajarArray(flashcardsBase));
    setCardIdx(0);
    setVolteada(false);
  }, [flashcardsBase]);

  const tieneTeoria = unidadesActivas.some((u) => Boolean(teoriaPorUnidad[u]));

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Cabecera */}
      <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Práctica lúdica sin cronómetro</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Mejor racha V/F: {progreso.mejorRachaVF}</span>
          {demostracionesTotales.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Demostraciones completadas:{' '}
                {
                  demostraciones.filter((d) =>
                    progreso.demostracionesCompletadas.includes(d.apartado.id)
                  ).length
                }
                /{demostraciones.length}
              </span>
            </>
          )}
        </div>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Juegos de repaso
        </h1>

        {/* Selector de unidades */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Unidades:
          </span>
          {temario.unidades.map((u) => {
            const seleccionada = unidadesActivas.includes(u.id);
            return (
              <button
                key={u.id}
                type="button"
                disabled={!u.disponible}
                onClick={() => u.disponible && toggleUnidad(u.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                  !u.disponible
                    ? 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : seleccionada
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600 cursor-pointer'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer'
                }`}
              >
                <span>Unidad {u.numero}</span>
                {!u.disponible && <Lock className="w-3 h-3" />}
              </button>
            );
          })}
        </div>

        {/* Selector de juegos disponibles */}
        {tabsDisponibles.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
            {tabsDisponibles.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setJuegoActivo(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  juegoActivo === tab.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ================= 1. FLASHCARDS ================= */}
      {juegoActivo === 'flashcards' && tieneTeoria && cardActual && (
        <FlashcardDeck
          cards={cards}
          cardIdx={cardIdx}
          volteada={volteada}
          revisadas={progreso.flashcardsRevisadas}
          onFlip={handleFlipCard}
          onPrev={handlePrevCard}
          onNext={handleNextCard}
          onShuffle={handleShuffleCards}
        />
      )}

      {juegoActivo === 'flashcards' && !cardActual && (
        <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400">
          No hay flashcards para las unidades seleccionadas.
        </div>
      )}

      {/* ================= 2. RACHA VERDADERO / FALSO ================= */}
      {juegoActivo === 'racha_vf' && preguntaVFActual && (
        <div className="space-y-6 max-w-2xl mx-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Racha actual</p>
              <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                {progreso.rachaActualVF}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Mejor racha histórica</p>
              <p className="font-mono text-2xl font-semibold text-sky-700 dark:text-sky-400 tabular-nums mt-1">
                {progreso.mejorRachaVF}
              </p>
            </div>
          </div>

          <div
            className={`rounded-xl border bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6 ${
              preguntaVFActual.importante
                ? 'border-amber-400/90 dark:border-amber-600/80'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              {preguntaVFActual.importante && (
                <ImportanteBadge referencia={preguntaVFActual.ejercicioImportanteRef} />
              )}
              <span>{preguntaVFActual.subtema}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">Nivel {preguntaVFActual.dificultad}</span>
            </div>

            <div className="text-lg font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
              <MathText text={preguntaVFActual.enunciado} block />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Verdadero', valor: true },
                { label: 'Falso', valor: false },
              ].map((op) => {
                const elegida = vfFeedback?.elegida === op.valor;
                const esCorrecta = preguntaVFActual.respuestaCorrecta === op.valor;
                let estilo =
                  'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800';
                if (vfFeedback) {
                  if (esCorrecta) {
                    estilo =
                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                  } else if (elegida && !esCorrecta) {
                    estilo =
                      'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                  } else {
                    estilo = 'border-slate-200 dark:border-slate-800 opacity-60';
                  }
                }
                return (
                  <button
                    key={op.label}
                    type="button"
                    disabled={Boolean(vfFeedback)}
                    onClick={() => responderVF(op.valor)}
                    className={`py-3.5 px-4 text-sm font-semibold rounded-lg border transition-colors cursor-pointer disabled:cursor-default ${estilo}`}
                  >
                    {op.label}
                  </button>
                );
              })}
            </div>

            {vfFeedback && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div
                  className={`flex items-center gap-2 text-sm font-semibold ${
                    vfFeedback.correcta
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {vfFeedback.correcta ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Correcto — racha aumentada</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      <span>Incorrecto — racha reiniciada a 0</span>
                    </>
                  )}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <MathText text={preguntaVFActual.explicacion} />
                </p>
                <button
                  type="button"
                  onClick={siguienteVF}
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
                >
                  Siguiente afirmación
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {juegoActivo === 'racha_vf' && !preguntaVFActual && (
        <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400">
          No hay afirmaciones Verdadero/Falso para las unidades seleccionadas.
        </div>
      )}

      {/* ================= 3. EMPAREJAR ================= */}
      {juegoActivo === 'emparejar' && tableroActual && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
              {tablerosDisponibles.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => cambiarModoEmparejar(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    tableroActual.id === tab.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                Emparejados: {emparejados.length}/{paresBase.length} · Intentos: {intentosEmparejar}
              </span>
              <button
                type="button"
                onClick={() => cambiarModoEmparejar(tableroActual.id)}
                className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          {errorEmparejar && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-400">{errorEmparejar}</p>
          )}

          {emparejados.length === paresBase.length && paresBase.length > 0 && (
            <div className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Tablero completado en {intentosEmparejar} intentos sin presión de reloj.
                </span>
              </div>
              <button
                type="button"
                onClick={() => cambiarModoEmparejar(tableroActual.id)}
                className="px-3 py-1.5 text-xs font-medium rounded-md bg-emerald-700 text-white cursor-pointer whitespace-nowrap"
              >
                Jugar de nuevo
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                1. Selecciona un concepto
              </p>
              {paresBase.map((p) => {
                const hecho = emparejados.includes(p.id);
                const activo = selIzq === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={hecho}
                    onClick={() => {
                      setSelIzq(p.id);
                      setErrorEmparejar(null);
                    }}
                    className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors ${
                      hecho
                        ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 cursor-default'
                        : activo
                          ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-slate-900 dark:text-slate-100 cursor-pointer'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-slate-400 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">
                        <MathText text={p.izquierda} disableGlossaryRefs />
                      </span>
                      {hecho && <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                2. Haz clic en su pareja correspondiente
              </p>
              {derechaBarajada.map((p) => {
                const hecho = emparejados.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={hecho || !selIzq}
                    onClick={() => intentarEmparejar(p.id)}
                    className={`w-full text-left p-3.5 rounded-lg border text-sm transition-colors ${
                      hecho
                        ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 cursor-default'
                        : selIzq
                          ? 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-sky-500 cursor-pointer'
                          : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <MathText text={p.derecha} disableGlossaryRefs />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= 4. CONSTRUCTOR DE DEMOSTRACIONES ================= */}
      {juegoActivo === 'demostraciones' && demoActual?.apartado.pasosDemostracion && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {demostraciones.map((d) => {
              const completada = progreso.demostracionesCompletadas.includes(d.apartado.id);
              const activa = d.apartado.id === demoActual.apartado.id;
              return (
                <button
                  key={d.apartado.id}
                  type="button"
                  onClick={() => seleccionarDemo(d.apartado.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    activa
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>
                    U{d.unidadNumero} · Ej. {d.ejercicioNumero}
                    {d.apartado.letra}
                  </span>
                  {d.importante && <ImportanteBadge size="xs" />}
                  {completada && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          <div
            className={`rounded-xl border bg-white dark:bg-slate-900 p-5 md:p-6 space-y-5 ${
              demoActual.importante
                ? 'border-amber-400/90 dark:border-amber-600/80'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {demoActual.apartado.pasosDemostracion.tipo === 'demostracion'
                    ? 'Demostración formal'
                    : 'Refutación por contraejemplo'}{' '}
                  · Unidad {demoActual.unidadNumero} · Ejercicio {demoActual.ejercicioNumero}
                  {demoActual.apartado.letra}
                </span>
                {demoActual.importante && <ImportanteBadge />}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                <MathText text={demoActual.apartado.pasosDemostracion.titulo} />
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Banco de pasos desordenados */}
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Pasos disponibles (haz clic para añadir a tu demostración)
                </p>
                {pasosDisponibles.length === 0 ? (
                  <p className="text-xs text-slate-400 dark:text-slate-500 py-6 text-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
                    Todos los pasos están colocados. Comprueba el orden lógico.
                  </p>
                ) : (
                  pasosDisponibles.map((paso, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setPasosConstruidos((prev) => [...prev, paso]);
                        setPasosDisponibles((prev) => prev.filter((_, i) => i !== idx));
                        setResultadoDemo(null);
                      }}
                      className="w-full text-left p-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 hover:border-sky-500 text-sm text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      <MathText text={paso} disableGlossaryRefs />
                    </button>
                  ))
                )}
              </div>

              {/* Secuencia construida por el estudiante */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Tu orden lógico ({pasosConstruidos.length}/
                    {demoActual.apartado.pasosDemostracion.pasosOrdenados.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => seleccionarDemo(demoActual.apartado.id)}
                    className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Reiniciar pasos
                  </button>
                </div>

                {pasosConstruidos.length === 0 ? (
                  <div className="py-10 text-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
                    Selecciona pasos de la izquierda para construir la secuencia ordenada.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {pasosConstruidos.map((paso, idx) => {
                      const pasoCorrecto =
                        resultadoDemo &&
                        demoActual.apartado.pasosDemostracion!.pasosOrdenados[idx] === paso;
                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg border text-sm flex items-start justify-between gap-3 ${
                            resultadoDemo
                              ? pasoCorrecto
                                ? 'border-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/25'
                                : 'border-rose-400 bg-rose-50/60 dark:bg-rose-950/25'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                          }`}
                        >
                          <div className="flex gap-2.5">
                            <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 mt-0.5 tabular-nums">
                              {idx + 1}.
                            </span>
                            <span className="text-slate-800 dark:text-slate-200 leading-relaxed">
                              <MathText text={paso} />
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label="Subir paso"
                              onClick={() => moverPaso(idx, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Bajar paso"
                              onClick={() => moverPaso(idx, 1)}
                              disabled={idx === pasosConstruidos.length - 1}
                              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Quitar paso"
                              onClick={() => {
                                setPasosDisponibles((prev) => [...prev, paso]);
                                setPasosConstruidos((prev) => prev.filter((_, i) => i !== idx));
                                setResultadoDemo(null);
                              }}
                              className="p-1 text-xs text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={pasosDisponibles.length > 0}
                    onClick={comprobarDemo}
                    className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Comprobar demostración
                  </button>

                  {resultadoDemo === 'correcto' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Demostración lógicamente correcta
                    </span>
                  )}
                  {resultadoDemo === 'incorrecto' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                      <XCircle className="w-4 h-4" />
                      Algún paso está fuera de orden (revisa los marcados en rojo)
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nota silenciosa para referencia de MathFormula si se necesitara */}
      <span className="sr-only">
        <MathFormula formula="A \subseteq B" />
      </span>
    </div>
  );
};
