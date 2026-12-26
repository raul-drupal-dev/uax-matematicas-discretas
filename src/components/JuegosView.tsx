import React, { useMemo, useState } from 'react';
import {
  RotateCcw,
  Shuffle,
  CheckCircle2,
  XCircle,
  ArrowUp,
  ArrowDown,
  Lock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  TEMARIO,
  TEORIA_POR_UNIDAD,
  obtenerTodasLasPreguntas,
  obtenerTodosLosEjercicios,
} from '../data';
import { ProgresoUsuario } from '../types';
import { MathText, MathFormula } from './MathText';

type SubJuego = 'flashcards' | 'racha_vf' | 'emparejar' | 'demostraciones';

interface JuegosViewProps {
  progreso: ProgresoUsuario;
  onActualizarProgreso: (fn: (prev: ProgresoUsuario) => ProgresoUsuario) => void;
  onRegistrarRespuestaPool: (preguntaId: string, correcta: boolean) => void;
}

interface FlashcardItem {
  id: string;
  unidadId: string;
  categoria: string;
  frente: string;
  reverso: string;
}

function barajarArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FLASHCARDS_U1: FlashcardItem[] = [
  {
    id: 'fc-u1-1',
    unidadId: 'unidad-1',
    categoria: 'Definición',
    frente: '¿Qué es un **conjunto**?',
    reverso: 'Una colección de objetos donde el orden no se tiene en cuenta (y las repeticiones no añaden elementos nuevos).',
  },
  {
    id: 'fc-u1-2',
    unidadId: 'unidad-1',
    categoria: 'Notación numérica',
    frente: 'Diferencia entre $\\mathbb{N}_0$ y $\\mathbb{N}^+$ (o $\\mathbb{N}^*, \\mathbb{N}_1$)',
    reverso: '$\\mathbb{N}^0 = \\mathbb{N}_0 = \\{0, 1, 2, 3, \\dots\\}$ (naturales con cero) frente a $\\mathbb{N}^+ = \\mathbb{N}^* = \\mathbb{N}_1 = \\{1, 2, 3, \\dots\\}$ (naturales sin cero).',
  },
  {
    id: 'fc-u1-3',
    unidadId: 'unidad-1',
    categoria: 'Notación numérica',
    frente: '¿Qué representa $A^{\\text{nonneg}}$ para $A \\in \\{\\mathbb{Z}, \\mathbb{Q}, \\mathbb{R}\\}$?',
    reverso: 'El conjunto de elementos positivos $A^+$ añadiendo el $0$. Por ejemplo, $\\mathbb{Z}^{\\text{nonneg}} = \\{0, 1, 2, 3, \\dots\\}$.',
  },
  {
    id: 'fc-u1-4',
    unidadId: 'unidad-1',
    categoria: 'Cardinalidad',
    frente: '¿Cuál es el cardinal de $\\emptyset$ y cuál el de $\\{\\emptyset\\}$?',
    reverso: '$|\\emptyset| = 0$ (no tiene elementos) y $|\\{\\emptyset\\}| = 1$ (su único elemento es el conjunto vacío).',
  },
  {
    id: 'fc-u1-5',
    unidadId: 'unidad-1',
    categoria: 'Igualdad',
    frente: 'Definición formal de igualdad de conjuntos ($A = B$)',
    reverso: '$A = B$ si y sólo si: (1) para todo $x$, si $x \\in A$ entonces $x \\in B$; y (2) para todo $x$, si $x \\in B$ entonces $x \\in A$.',
  },
  {
    id: 'fc-u1-6',
    unidadId: 'unidad-1',
    categoria: 'Funciones',
    frente: 'Definición de **función inyectiva** ($f : X \\to Y$)',
    reverso: 'Si $|X| \\le |Y|$, existe al menos una función inyectiva que asigna cada elemento de $X$ a un elemento diferente de $Y$ (no hay dos elementos en $X$ con la misma imagen).',
  },
  {
    id: 'fc-u1-7',
    unidadId: 'unidad-1',
    categoria: 'Funciones',
    frente: 'Definición de **función sobreyectiva** ($f : X \\to Y$)',
    reverso: 'Si $|X| \\ge |Y|$, existe al menos una función sobreyectiva tal que cada elemento en $Y$ es imagen de al menos un elemento en $X$.',
  },
  {
    id: 'fc-u1-8',
    unidadId: 'unidad-1',
    categoria: 'Funciones',
    frente: 'Definición de **función biyectiva** y existencia de inversa',
    reverso: 'Si $|X| = |Y|$, existe una biyección (inyectiva y sobreyectiva a la vez) que asigna uno a uno y cubre todo $Y$; en ese caso existe la función inversa $f^{-1} : Y \\to X$.',
  },
  {
    id: 'fc-u1-9',
    unidadId: 'unidad-1',
    categoria: 'Subconjuntos',
    frente: 'Diferencia entre $A \\subseteq B$ y $A \\subset B$ (subconjunto propio)',
    reverso: '$A \\subseteq B$ significa que todo $x \\in A$ cumple $x \\in B$. $A \\subset B$ (o $A \\subsetneq B$) exige además que $A \\neq B$.',
  },
  {
    id: 'fc-u1-10',
    unidadId: 'unidad-1',
    categoria: 'Conjunto potencia',
    frente: 'Definición de $\\mathcal{P}(A)$ y su cardinalidad',
    reverso: '$\\mathcal{P}(A)$ es el conjunto de todos los subconjuntos (propios o no) de $A$. Si $|A| = n$, entonces $|\\mathcal{P}(A)| = 2^n$.',
  },
  {
    id: 'fc-u1-11',
    unidadId: 'unidad-1',
    categoria: 'Operaciones',
    frente: 'Definición de conjuntos **disjuntos** y colección **disjunta por pares**',
    reverso: '$A$ y $B$ son disjuntos si $A \\cap B = \\emptyset$. Una colección $\\{A_1, A_2, \\dots\\}$ es disjunta por pares si $A_i \\cap A_j = \\emptyset \\; \\forall i \\neq j$.',
  },
  {
    id: 'fc-u1-12',
    unidadId: 'unidad-1',
    categoria: 'Complemento',
    frente: 'Definición de complemento $\\overline{X}$ y valor de $\\overline{\\mathbb{Z}^-}$ en $U = \\mathbb{Z}$',
    reverso: 'Para $X \\subseteq U$, $\\overline{X} = U - X$. Si el universo es $\\mathbb{Z}$, entonces $\\overline{\\mathbb{Z}^-} = \\mathbb{Z}^{\\text{nonneg}}$.',
  },
  {
    id: 'fc-u1-13',
    unidadId: 'unidad-1',
    categoria: 'Leyes de conjuntos',
    frente: 'Leyes de identidad vs. Leyes de acotación',
    reverso: '**Identidad:** $A \\cup \\emptyset = A$ y $A \\cap U = A$. **Acotación:** $A \\cup U = U$ y $A \\cap \\emptyset = \\emptyset$.',
  },
  {
    id: 'fc-u1-14',
    unidadId: 'unidad-1',
    categoria: 'Leyes de conjuntos',
    frente: 'Leyes de De Morgan',
    reverso: '$\\overline{(A \\cup B)} = \\overline{A} \\cap \\overline{B}$ y $\\overline{(A \\cap B)} = \\overline{A} \\cup \\overline{B}$.',
  },
  {
    id: 'fc-u1-15',
    unidadId: 'unidad-1',
    categoria: 'Leyes de conjuntos',
    frente: 'Leyes distributivas',
    reverso: '$A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$ y $A \\cup (B \\cap C) = (A \\cup B) \\cap (A \\cup C)$.',
  },
  {
    id: 'fc-u1-16',
    unidadId: 'unidad-1',
    categoria: 'Producto cartesiano',
    frente: 'Definición de producto cartesiano $A \\times B$',
    reverso: '$A \\times B := \\{(a, b) : a \\in A,\\; b \\in B\\}$, el conjunto de todos los pares ordenados con primera componente en $A$ y segunda en $B$.',
  },
];

interface ParEmparejar {
  id: string;
  izquierda: string;
  derecha: string;
}

const PARES_LEYES: ParEmparejar[] = [
  { id: 'ley-1', izquierda: '1. Leyes asociativas', derecha: '$(A \\cup B) \\cup C = A \\cup (B \\cup C)$' },
  { id: 'ley-2', izquierda: '2. Leyes conmutativas', derecha: '$A \\cup B = B \\cup A,\\; A \\cap B = B \\cap A$' },
  { id: 'ley-3', izquierda: '3. Leyes distributivas', derecha: '$A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$' },
  { id: 'ley-4', izquierda: '4. Leyes de identidad', derecha: '$A \\cup \\emptyset = A,\\; A \\cap U = A$' },
  { id: 'ley-5', izquierda: '5. Leyes del complemento', derecha: '$A \\cup \\overline{A} = U,\\; A \\cap \\overline{A} = \\emptyset$' },
  { id: 'ley-6', izquierda: '6. Leyes idempotentes', derecha: '$A \\cup A = A,\\; A \\cap A = A$' },
  { id: 'ley-7', izquierda: '7. Leyes de acotación', derecha: '$A \\cup U = U,\\; A \\cap \\emptyset = \\emptyset$' },
  { id: 'ley-8', izquierda: '8. Leyes de De Morgan', derecha: '$\\overline{(A \\cup B)} = \\overline{A} \\cap \\overline{B}$' },
];

const PARES_ANALOGIAS: ParEmparejar[] = [
  {
    id: 'an-1',
    izquierda: 'Biyectiva (uno a uno y sobre)',
    derecha: 'Asignar asientos en un teatro exitoso: cada persona obtiene un asiento y todos están ocupados.',
  },
  {
    id: 'an-2',
    izquierda: 'Inyectiva solamente (uno a uno)',
    derecha: 'Asignar taquillas en un gimnasio: cada persona obtiene una taquilla única, pero algunas quedan sin usar.',
  },
  {
    id: 'an-3',
    izquierda: 'Sobreyectiva solamente (sobre)',
    derecha: 'Múltiples llaves abren la misma puerta: cada puerta es abierta, pero algunas llaves son duplicados.',
  },
  {
    id: 'an-4',
    izquierda: 'Ni Inyectiva Ni Sobreyectiva',
    derecha: 'Asignar personas en mesas de un restaurante: algunas mesas están vacías y otras tienen varias personas.',
  },
];

export const JuegosView: React.FC<JuegosViewProps> = ({
  progreso,
  onActualizarProgreso,
  onRegistrarRespuestaPool,
}) => {
  const [unidadesActivas, setUnidadesActivas] = useState<string[]>(['unidad-1']);
  const [juegoActivo, setJuegoActivo] = useState<SubJuego>('flashcards');

  // --- Estado Flashcards ---
  const [cards, setCards] = useState<FlashcardItem[]>(FLASHCARDS_U1);
  const [cardIdx, setCardIdx] = useState(0);
  const [volteada, setVolteada] = useState(false);

  // --- Estado Racha V/F ---
  const preguntasVF = useMemo(
    () =>
      obtenerTodasLasPreguntas(unidadesActivas).filter((p) => p.tipo === 'verdadero_falso'),
    [unidadesActivas]
  );
  const [ordenVF, setOrdenVF] = useState<string[]>(() =>
    barajarArray(preguntasVF.map((p) => p.id))
  );
  const [vfIdx, setVfIdx] = useState(0);
  const [vfFeedback, setVfFeedback] = useState<{
    elegida: boolean;
    correcta: boolean;
  } | null>(null);

  // --- Estado Emparejar ---
  const [modoEmparejar, setModoEmparejar] = useState<'leyes' | 'analogias'>('leyes');
  const paresBase = modoEmparejar === 'leyes' ? PARES_LEYES : PARES_ANALOGIAS;
  const [derechaBarajada, setDerechaBarajada] = useState<ParEmparejar[]>(() =>
    barajarArray(PARES_LEYES)
  );
  const [selIzq, setSelIzq] = useState<string | null>(null);
  const [emparejados, setEmparejados] = useState<string[]>([]);
  const [errorEmparejar, setErrorEmparejar] = useState<string | null>(null);
  const [intentosEmparejar, setIntentosEmparejar] = useState(0);

  // --- Estado Constructor de Demostraciones ---
  const demostraciones = useMemo(() => {
    const ejercicios = obtenerTodosLosEjercicios(unidadesActivas);
    return ejercicios
      .flatMap((ej) => ej.apartados)
      .filter((ap) => Boolean(ap.pasosDemostracion));
  }, [unidadesActivas]);

  const [demoId, setDemoId] = useState<string>(() => demostraciones[1]?.id ?? demostraciones[0]?.id ?? '');
  const demoActual = demostraciones.find((d) => d.id === demoId) ?? demostraciones[0];

  const [pasosDisponibles, setPasosDisponibles] = useState<string[]>(() =>
    demoActual?.pasosDemostracion ? barajarArray(demoActual.pasosDemostracion.pasosOrdenados) : []
  );
  const [pasosConstruidos, setPasosConstruidos] = useState<string[]>([]);
  const [resultadoDemo, setResultadoDemo] = useState<'correcto' | 'incorrecto' | null>(null);

  // --- Handlers ---
  const toggleUnidad = (id: string) => {
    setUnidadesActivas((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((u) => u !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const cambiarModoEmparejar = (nuevo: 'leyes' | 'analogias') => {
    setModoEmparejar(nuevo);
    setDerechaBarajada(barajarArray(nuevo === 'leyes' ? PARES_LEYES : PARES_ANALOGIAS));
    setSelIzq(null);
    setEmparejados([]);
    setErrorEmparejar(null);
    setIntentosEmparejar(0);
  };

  const intentarEmparejar = (idDer: string) => {
    if (!selIzq || emparejados.includes(idDer)) return;
    setIntentosEmparejar((n) => n + 1);
    if (selIzq === idDer) {
      const nuevos = [...emparejados, idDer];
      setEmparejados(nuevos);
      setSelIzq(null);
      setErrorEmparejar(null);
      if (nuevos.length === paresBase.length) {
        onActualizarProgreso((prev) => ({
          ...prev,
          emparejarCompletados: Array.from(new Set([...prev.emparejarCompletados, modoEmparejar])),
        }));
      }
    } else {
      setErrorEmparejar('Esa pareja no coincide. Revisa la definición e inténtalo de nuevo.');
    }
  };

  const seleccionarDemo = (id: string) => {
    setDemoId(id);
    const d = demostraciones.find((x) => x.id === id);
    setPasosDisponibles(
      d?.pasosDemostracion ? barajarArray(d.pasosDemostracion.pasosOrdenados) : []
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
    if (!demoActual?.pasosDemostracion) return;
    const esperados = demoActual.pasosDemostracion.pasosOrdenados;
    const ok =
      pasosConstruidos.length === esperados.length &&
      pasosConstruidos.every((p, idx) => p === esperados[idx]);
    setResultadoDemo(ok ? 'correcto' : 'incorrecto');
    if (ok) {
      onActualizarProgreso((prev) => ({
        ...prev,
        demostracionesCompletadas: Array.from(
          new Set([...prev.demostracionesCompletadas, demoActual.id])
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

  // Referencia de teoría usada para confirmar disponibilidad
  const tieneTeoria = unidadesActivas.some((u) => Boolean(TEORIA_POR_UNIDAD[u]));

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Cabecera */}
      <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Práctica lúdica sin cronómetro</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">Mejor racha V/F: {progreso.mejorRachaVF}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Demostraciones completadas: {progreso.demostracionesCompletadas.length}/{demostraciones.length}
          </span>
        </div>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Juegos de repaso
        </h1>

        {/* Selector de unidades */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Unidades:
          </span>
          {TEMARIO.unidades.map((u) => {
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

        {/* Selector de los 4 juegos */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
          {[
            { id: 'flashcards' as const, label: 'Flashcards' },
            { id: 'racha_vf' as const, label: 'Racha V/F' },
            { id: 'emparejar' as const, label: 'Emparejar' },
            { id: 'demostraciones' as const, label: 'Constructor de Demostraciones' },
          ].map((tab) => (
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
      </div>

      {/* ================= 1. FLASHCARDS ================= */}
      {juegoActivo === 'flashcards' && tieneTeoria && cardActual && (
        <div className="space-y-5 max-w-2xl mx-auto">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              Tarjeta {cardIdx + 1} de {cards.length} · {cardActual.categoria}
            </span>
            <button
              type="button"
              onClick={() => {
                setCards(barajarArray(FLASHCARDS_U1));
                setCardIdx(0);
                setVolteada(false);
              }}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Barajar mazo
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setVolteada((v) => !v);
              onActualizarProgreso((prev) => ({
                ...prev,
                flashcardsRevisadas: Array.from(
                  new Set([...prev.flashcardsRevisadas, cardActual.id])
                ),
              }));
            }}
            className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 md:p-10 min-h-64 flex flex-col justify-between hover:border-sky-400 dark:hover:border-sky-600 transition-colors cursor-pointer"
          >
            <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
              {volteada ? 'Respuesta (pulsa para volver al frente)' : 'Pregunta (pulsa para voltear)'}
            </div>

            <div className="my-6 text-lg md:text-xl leading-relaxed text-slate-900 dark:text-slate-100">
              <MathText
                text={volteada ? cardActual.reverso : cardActual.frente}
                block
                disableGlossaryRefs
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
              <span>{cardActual.categoria}</span>
              <span>
                {progreso.flashcardsRevisadas.includes(cardActual.id) ? 'Revisada' : 'Sin revisar'}
              </span>
            </div>
          </button>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setCardIdx((i) => (i - 1 + cards.length) % cards.length);
                setVolteada(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>

            <button
              type="button"
              onClick={() => setVolteada((v) => !v)}
              className="px-5 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer"
            >
              {volteada ? 'Ver frente' : 'Voltear tarjeta'}
            </button>

            <button
              type="button"
              onClick={() => {
                setCardIdx((i) => (i + 1) % cards.length);
                setVolteada(false);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Siguiente
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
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

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-6">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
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

      {/* ================= 3. EMPAREJAR ================= */}
      {juegoActivo === 'emparejar' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg">
              <button
                type="button"
                onClick={() => cambiarModoEmparejar('leyes')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  modoEmparejar === 'leyes'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                8 Leyes de conjuntos ↔ Fórmulas
              </button>
              <button
                type="button"
                onClick={() => cambiarModoEmparejar('analogias')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  modoEmparejar === 'analogias'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Tipos de función ↔ Analogías
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">
                Emparejados: {emparejados.length}/{paresBase.length} · Intentos: {intentosEmparejar}
              </span>
              <button
                type="button"
                onClick={() => cambiarModoEmparejar(modoEmparejar)}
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

          {emparejados.length === paresBase.length && (
            <div className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Tablero completado en {intentosEmparejar} intentos sin presión de reloj.
                </span>
              </div>
              <button
                type="button"
                onClick={() => cambiarModoEmparejar(modoEmparejar)}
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
                      <span className="font-medium">{p.izquierda}</span>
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

      {/* ================= 4. CONSTRUCTOR DE DEMOSTRACIONES (EJ. 10) ================= */}
      {juegoActivo === 'demostraciones' && demoActual?.pasosDemostracion && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {demostraciones.map((d) => {
              const completada = progreso.demostracionesCompletadas.includes(d.id);
              const activa = d.id === demoActual.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => seleccionarDemo(d.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap ${
                    activa
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>Ej. 10{d.letra}</span>
                  {completada && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 md:p-6 space-y-5">
            <div className="space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {demoActual.pasosDemostracion.tipo === 'demostracion'
                  ? 'Demostración formal'
                  : 'Refutación por contraejemplo'}{' '}
                · Ejercicio 10{demoActual.letra}
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                <MathText text={demoActual.pasosDemostracion.titulo} />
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
                    {demoActual.pasosDemostracion.pasosOrdenados.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => seleccionarDemo(demoActual.id)}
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
                        demoActual.pasosDemostracion!.pasosOrdenados[idx] === paso;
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
