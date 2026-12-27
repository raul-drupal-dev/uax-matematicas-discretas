import React, { useEffect, useState } from 'react';
import { Maximize2, X, RotateCcw, GitBranch } from 'lucide-react';
import { MathFormula } from './MathText';

export type CombinatoricsLeafId = 'P' | 'PR' | 'V' | 'VR' | 'C' | 'CR';

export interface CombinatoricsGuideResult {
  id: CombinatoricsLeafId;
  nombre: string;
  formulaLatex: string;
}

/**
 * Devuelve el nombre y la fórmula combinatoria que corresponde exclusivamente
 * a las respuestas Sí/No elegidas por el alumno (sin revelar si acierta el ejercicio).
 * Cuando usanTodos === true, el orden queda implícito (permutaciones) y solo cuenta hayRepeticion.
 */
export function obtenerGuiaCombinatoria(
  usanTodos: boolean,
  importaOrden: boolean | null | undefined,
  hayRepeticion: boolean
): CombinatoricsGuideResult | null {
  if (usanTodos) {
    return hayRepeticion
      ? {
          id: 'PR',
          nombre: 'Permutaciones con repetición',
          formulaLatex: 'PR(n_1, \\dots, n_k) = \\dfrac{m!}{n_1! \\cdots n_k!}',
        }
      : {
          id: 'P',
          nombre: 'Permutaciones (sin repetición)',
          formulaLatex: 'P(n) = n!',
        };
  }

  if (typeof importaOrden !== 'boolean') return null;

  if (importaOrden) {
    return hayRepeticion
      ? {
          id: 'VR',
          nombre: 'Variaciones con repetición',
          formulaLatex: 'VR(n, k) = n^k',
        }
      : {
          id: 'V',
          nombre: 'Variaciones (sin repetición)',
          formulaLatex: 'V(n, k) = \\dfrac{n!}{(n - k)!}',
        };
  }

  return hayRepeticion
    ? {
        id: 'CR',
        nombre: 'Combinaciones con repetición',
        formulaLatex: 'CR(n, k) = \\binom{n + k - 1}{k}',
      }
    : {
        id: 'C',
        nombre: 'Combinaciones (sin repetición)',
        formulaLatex: 'C(n, k) = \\binom{n}{k} = \\dfrac{n!}{k!(n - k)!}',
      };
}

interface LeafMeta {
  id: CombinatoricsLeafId;
  nombre: string;
  nombreCorto: string;
  subtitulo: string;
  formulaLatex: string;
  ejemplo: string;
  ruta: {
    todos: boolean;
    orden: boolean;
    repeticion: boolean;
  };
  cx: number;
  x: number;
}

const LEAVES: LeafMeta[] = [
  {
    id: 'P',
    nombre: 'Permutaciones sin repetición',
    nombreCorto: 'Permutaciones',
    subtitulo: 'Sin repetición',
    formulaLatex: 'P(n) = n!',
    ejemplo: 'Colocar 4 amigos en fila: 4! = 24',
    ruta: { todos: true, orden: true, repeticion: false },
    cx: 90,
    x: 16,
  },
  {
    id: 'PR',
    nombre: 'Permutaciones con repetición',
    nombreCorto: 'Permutaciones',
    subtitulo: 'Con repetición',
    formulaLatex: 'PR(n_1, \\dots, n_k) = \\dfrac{m!}{n_1! \\cdots n_k!}',
    ejemplo: 'Ordenar letras de «MISSISSIPPI»',
    ruta: { todos: true, orden: true, repeticion: true },
    cx: 250,
    x: 176,
  },
  {
    id: 'V',
    nombre: 'Variaciones sin repetición',
    nombreCorto: 'Variaciones',
    subtitulo: 'Sin repetición',
    formulaLatex: 'V(n, k) = \\dfrac{n!}{(n - k)!}',
    ejemplo: 'Podio (oro, plata, bronce) de 8',
    ruta: { todos: false, orden: true, repeticion: false },
    cx: 410,
    x: 336,
  },
  {
    id: 'VR',
    nombre: 'Variaciones con repetición',
    nombreCorto: 'Variaciones',
    subtitulo: 'Con repetición',
    formulaLatex: 'VR(n, k) = n^k',
    ejemplo: 'Números o PIN de 4 dígitos (0–9)',
    ruta: { todos: false, orden: true, repeticion: true },
    cx: 570,
    x: 496,
  },
  {
    id: 'C',
    nombre: 'Combinaciones sin repetición',
    nombreCorto: 'Combinaciones',
    subtitulo: 'Sin repetición',
    formulaLatex: 'C(n, k) = \\binom{n}{k} = \\dfrac{n!}{k!(n - k)!}',
    ejemplo: 'Mano de 5 cartas de una baraja',
    ruta: { todos: false, orden: false, repeticion: false },
    cx: 730,
    x: 656,
  },
  {
    id: 'CR',
    nombre: 'Combinaciones con repetición',
    nombreCorto: 'Combinaciones',
    subtitulo: 'Con repetición',
    formulaLatex: 'CR(n, k) = \\binom{n + k - 1}{k}',
    ejemplo: '8 sabores de helado para 5 amigos',
    ruta: { todos: false, orden: false, repeticion: true },
    cx: 890,
    x: 816,
  },
];

const LEAF_BY_ID: Record<CombinatoricsLeafId, LeafMeta> = LEAVES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CombinatoricsLeafId, LeafMeta>
);

interface CombinatoricsDecisionTreeSvgProps {
  /** Permite mostrar una hoja seleccionada por defecto o interactiva */
  interactive?: boolean;
  /** Altura máxima opcional para controlar proporciones en modal */
  large?: boolean;
}

export const CombinatoricsDecisionTreeSvg: React.FC<CombinatoricsDecisionTreeSvgProps> = ({
  interactive = true,
  large = false,
}) => {
  const [selectedLeaf, setSelectedLeaf] = useState<CombinatoricsLeafId | null>(null);

  const toggleLeaf = (id: CombinatoricsLeafId) => {
    if (!interactive) return;
    setSelectedLeaf((prev) => (prev === id ? null : id));
  };

  const activeMeta = selectedLeaf ? LEAF_BY_ID[selectedLeaf] : null;

  // Helpers para saber si una rama o nodo pertenece al recorrido resaltado
  const isAllBranch = selectedLeaf === 'P' || selectedLeaf === 'PR';
  const isSubsetBranch =
    selectedLeaf === 'V' || selectedLeaf === 'VR' || selectedLeaf === 'C' || selectedLeaf === 'CR';
  const isOrderYesBranch = selectedLeaf === 'V' || selectedLeaf === 'VR';
  const isOrderNoBranch = selectedLeaf === 'C' || selectedLeaf === 'CR';

  const edgeOpacity = (active: boolean) => (!selectedLeaf ? 1 : active ? 1 : 0.22);
  const edgeWidth = (active: boolean) => (selectedLeaf && active ? 3.2 : 2.2);

  const renderEdgeBadge = (
    x: number,
    y: number,
    label: 'SÍ' | 'NO',
    active: boolean
  ) => {
    const isYes = label === 'SÍ';
    const opacity = edgeOpacity(active);
    return (
      <g opacity={opacity} className="transition-opacity duration-200">
        <rect
          x={x - 20}
          y={y - 12}
          width={40}
          height={24}
          rx={6}
          className={
            isYes
              ? 'fill-emerald-600 dark:fill-emerald-500'
              : 'fill-rose-600 dark:fill-rose-500'
          }
        />
        <text
          x={x}
          y={y + 4.5}
          textAnchor="middle"
          fontSize={12}
          fontWeight={700}
          className="fill-white"
        >
          {label}
        </text>
      </g>
    );
  };

  const renderFormulaSvg = (leaf: LeafMeta) => {
    const cx = leaf.cx;
    const baseY = 456;
    switch (leaf.id) {
      case 'P':
        return (
          <text
            x={cx}
            y={baseY + 4}
            textAnchor="middle"
            fontSize={16}
            fontWeight={700}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            className="fill-slate-900 dark:fill-slate-100"
          >
            P(n) = n!
          </text>
        );
      case 'PR':
        return (
          <g
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            className="fill-slate-900 dark:fill-slate-100"
          >
            <text x={cx - 42} y={baseY + 4} textAnchor="middle" fontSize={13} fontWeight={700}>
              PR =
            </text>
            <text x={cx + 20} y={baseY - 6} textAnchor="middle" fontSize={13} fontWeight={700}>
              m!
            </text>
            <line
              x1={cx - 16}
              y1={baseY}
              x2={cx + 58}
              y2={baseY}
              strokeWidth={1.6}
              className="stroke-slate-700 dark:stroke-slate-300"
            />
            <text x={cx + 21} y={baseY + 15} textAnchor="middle" fontSize={11.5} fontWeight={700}>
              n₁!···nₖ!
            </text>
          </g>
        );
      case 'V':
        return (
          <g
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            className="fill-slate-900 dark:fill-slate-100"
          >
            <text x={cx - 38} y={baseY + 4} textAnchor="middle" fontSize={13} fontWeight={700}>
              V =
            </text>
            <text x={cx + 18} y={baseY - 6} textAnchor="middle" fontSize={13} fontWeight={700}>
              n!
            </text>
            <line
              x1={cx - 14}
              y1={baseY}
              x2={cx + 52}
              y2={baseY}
              strokeWidth={1.6}
              className="stroke-slate-700 dark:stroke-slate-300"
            />
            <text x={cx + 19} y={baseY + 15} textAnchor="middle" fontSize={12} fontWeight={700}>
              (n − k)!
            </text>
          </g>
        );
      case 'VR':
        return (
          <text
            x={cx}
            y={baseY + 5}
            textAnchor="middle"
            fontSize={15}
            fontWeight={700}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            className="fill-slate-900 dark:fill-slate-100"
          >
            VR(n,k) = n
            <tspan dy={-6} fontSize={11}>
              k
            </tspan>
          </text>
        );
      case 'C':
        return (
          <g
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            className="fill-slate-900 dark:fill-slate-100"
          >
            <text x={cx - 24} y={baseY + 4} textAnchor="middle" fontSize={13.5} fontWeight={700}>
              C(n,k) =
            </text>
            <text x={cx + 22} y={baseY + 8} textAnchor="middle" fontSize={28} fontWeight={300}>
              (
            </text>
            <text x={cx + 35} y={baseY - 5} textAnchor="middle" fontSize={13} fontWeight={700}>
              n
            </text>
            <text x={cx + 35} y={baseY + 13} textAnchor="middle" fontSize={13} fontWeight={700}>
              k
            </text>
            <text x={cx + 48} y={baseY + 8} textAnchor="middle" fontSize={28} fontWeight={300}>
              )
            </text>
          </g>
        );
      case 'CR':
        return (
          <g
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            className="fill-slate-900 dark:fill-slate-100"
          >
            <text x={cx - 44} y={baseY + 4} textAnchor="middle" fontSize={13} fontWeight={700}>
              CR =
            </text>
            <text x={cx - 12} y={baseY + 8} textAnchor="middle" fontSize={28} fontWeight={300}>
              (
            </text>
            <text x={cx + 22} y={baseY - 5} textAnchor="middle" fontSize={11.5} fontWeight={700}>
              n+k−1
            </text>
            <text x={cx + 22} y={baseY + 13} textAnchor="middle" fontSize={12.5} fontWeight={700}>
              k
            </text>
            <text x={cx + 55} y={baseY + 8} textAnchor="middle" fontSize={28} fontWeight={300}>
              )
            </text>
          </g>
        );
    }
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 980 546"
          role="img"
          aria-label="Árbol de decisiones de combinatoria: permutaciones, variaciones y combinaciones con y sin repetición"
          className={`w-full h-auto select-none ${large ? 'min-w-[740px]' : 'min-w-[680px]'}`}
        >
          {/* ====== ARISTAS (CONEXIONES) ====== */}
          {/* Nivel 1 -> Nivel 2 */}
          {/* Q1 (490, 92) -> Q2-Perm (170, 168) [SÍ] */}
          <path
            d="M 410 92 C 300 105, 200 118, 170 168"
            fill="none"
            strokeWidth={edgeWidth(isAllBranch)}
            opacity={edgeOpacity(isAllBranch)}
            className="stroke-emerald-600 dark:stroke-emerald-400 transition-all duration-200"
          />
          {/* Q1 (490, 92) -> Q2-Orden (650, 146) [NO] */}
          <path
            d="M 555 92 C 615 104, 645 114, 650 146"
            fill="none"
            strokeWidth={edgeWidth(isSubsetBranch)}
            opacity={edgeOpacity(isSubsetBranch)}
            className="stroke-rose-600 dark:stroke-rose-400 transition-all duration-200"
          />

          {/* Nivel 2 (Permutaciones) -> Hojas P y PR */}
          <path
            d="M 135 234 C 110 278, 90 315, 90 374"
            fill="none"
            strokeWidth={edgeWidth(selectedLeaf === 'P')}
            opacity={edgeOpacity(selectedLeaf === 'P')}
            className="stroke-rose-600 dark:stroke-rose-400 transition-all duration-200"
          />
          <path
            d="M 205 234 C 230 278, 250 315, 250 374"
            fill="none"
            strokeWidth={edgeWidth(selectedLeaf === 'PR')}
            opacity={edgeOpacity(selectedLeaf === 'PR')}
            className="stroke-emerald-600 dark:stroke-emerald-400 transition-all duration-200"
          />

          {/* Nivel 2 (Orden) -> Nivel 3 (Repetición Variaciones / Combinaciones) */}
          <path
            d="M 595 212 C 535 224, 502 234, 490 264"
            fill="none"
            strokeWidth={edgeWidth(isOrderYesBranch)}
            opacity={edgeOpacity(isOrderYesBranch)}
            className="stroke-emerald-600 dark:stroke-emerald-400 transition-all duration-200"
          />
          <path
            d="M 705 212 C 765 224, 798 234, 810 264"
            fill="none"
            strokeWidth={edgeWidth(isOrderNoBranch)}
            opacity={edgeOpacity(isOrderNoBranch)}
            className="stroke-rose-600 dark:stroke-rose-400 transition-all duration-200"
          />

          {/* Nivel 3 -> Hojas V, VR, C, CR */}
          <path
            d="M 455 322 C 428 338, 412 350, 410 374"
            fill="none"
            strokeWidth={edgeWidth(selectedLeaf === 'V')}
            opacity={edgeOpacity(selectedLeaf === 'V')}
            className="stroke-rose-600 dark:stroke-rose-400 transition-all duration-200"
          />
          <path
            d="M 525 322 C 552 338, 568 350, 570 374"
            fill="none"
            strokeWidth={edgeWidth(selectedLeaf === 'VR')}
            opacity={edgeOpacity(selectedLeaf === 'VR')}
            className="stroke-emerald-600 dark:stroke-emerald-400 transition-all duration-200"
          />
          <path
            d="M 775 322 C 748 338, 732 350, 730 374"
            fill="none"
            strokeWidth={edgeWidth(selectedLeaf === 'C')}
            opacity={edgeOpacity(selectedLeaf === 'C')}
            className="stroke-rose-600 dark:stroke-rose-400 transition-all duration-200"
          />
          <path
            d="M 845 322 C 872 338, 888 350, 890 374"
            fill="none"
            strokeWidth={edgeWidth(selectedLeaf === 'CR')}
            opacity={edgeOpacity(selectedLeaf === 'CR')}
            className="stroke-emerald-600 dark:stroke-emerald-400 transition-all duration-200"
          />

          {/* ====== ETIQUETAS SÍ / NO EN LAS RAMAS ====== */}
          {renderEdgeBadge(262, 118, 'SÍ', isAllBranch)}
          {renderEdgeBadge(612, 114, 'NO', isSubsetBranch)}

          {renderEdgeBadge(105, 304, 'NO', selectedLeaf === 'P')}
          {renderEdgeBadge(235, 304, 'SÍ', selectedLeaf === 'PR')}

          {renderEdgeBadge(545, 232, 'SÍ', isOrderYesBranch)}
          {renderEdgeBadge(755, 232, 'NO', isOrderNoBranch)}

          {renderEdgeBadge(426, 344, 'NO', selectedLeaf === 'V')}
          {renderEdgeBadge(554, 344, 'SÍ', selectedLeaf === 'VR')}

          {renderEdgeBadge(746, 344, 'NO', selectedLeaf === 'C')}
          {renderEdgeBadge(874, 344, 'SÍ', selectedLeaf === 'CR')}

          {/* ====== NODO RAÍZ: PREGUNTA 1 ====== */}
          <g>
            <rect
              x={315}
              y={22}
              width={350}
              height={70}
              rx={12}
              strokeWidth={2}
              className="fill-slate-900 dark:fill-sky-950 stroke-slate-800 dark:stroke-sky-500"
            />
            <text
              x={490}
              y={48}
              textAnchor="middle"
              fontSize={15}
              fontWeight={700}
              className="fill-white dark:fill-sky-50"
            >
              1. ¿Se usan TODOS los elementos?
            </text>
            <text
              x={490}
              y={71}
              textAnchor="middle"
              fontSize={12}
              className="fill-slate-300 dark:fill-sky-300"
            >
              Reorganizar el conjunto completo (k = n)
            </text>
          </g>

          {/* ====== NODO NIVEL 2A: REPETICIÓN EN PERMUTACIONES ====== */}
          <g opacity={edgeOpacity(isAllBranch)} className="transition-opacity duration-200">
            <rect
              x={48}
              y={168}
              width={244}
              height={66}
              rx={12}
              strokeWidth={1.8}
              className="fill-sky-50 dark:fill-slate-800 stroke-sky-500 dark:stroke-sky-500/80"
            />
            <text
              x={170}
              y={194}
              textAnchor="middle"
              fontSize={13.5}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-50"
            >
              2. ¿Hay elementos repetidos?
            </text>
            <text
              x={170}
              y={215}
              textAnchor="middle"
              fontSize={11.5}
              className="fill-sky-800 dark:fill-sky-300"
            >
              (El orden siempre importa)
            </text>
          </g>

          {/* ====== NODO NIVEL 2B: ¿IMPORTA EL ORDEN? ====== */}
          <g opacity={edgeOpacity(isSubsetBranch)} className="transition-opacity duration-200">
            <rect
              x={522}
              y={146}
              width={256}
              height={66}
              rx={12}
              strokeWidth={1.8}
              className="fill-sky-50 dark:fill-slate-800 stroke-sky-500 dark:stroke-sky-500/80"
            />
            <text
              x={650}
              y={173}
              textAnchor="middle"
              fontSize={14}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-50"
            >
              2. ¿Importa el ORDEN?
            </text>
            <text
              x={650}
              y={194}
              textAnchor="middle"
              fontSize={11.5}
              className="fill-sky-800 dark:fill-sky-300"
            >
              Seleccionar k elementos de n
            </text>
          </g>

          {/* ====== NODO NIVEL 3A: REPETICIÓN EN VARIACIONES ====== */}
          <g opacity={edgeOpacity(isOrderYesBranch)} className="transition-opacity duration-200">
            <rect
              x={386}
              y={264}
              width={208}
              height={58}
              rx={10}
              strokeWidth={1.6}
              className="fill-amber-50 dark:fill-slate-800 stroke-amber-500 dark:stroke-amber-500/80"
            />
            <text
              x={490}
              y={289}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-50"
            >
              3. ¿Se permiten repeticiones?
            </text>
            <text
              x={490}
              y={308}
              textAnchor="middle"
              fontSize={11}
              className="fill-amber-800 dark:fill-amber-300"
            >
              Familia: Variaciones
            </text>
          </g>

          {/* ====== NODO NIVEL 3B: REPETICIÓN EN COMBINACIONES ====== */}
          <g opacity={edgeOpacity(isOrderNoBranch)} className="transition-opacity duration-200">
            <rect
              x={706}
              y={264}
              width={208}
              height={58}
              rx={10}
              strokeWidth={1.6}
              className="fill-emerald-50 dark:fill-slate-800 stroke-emerald-500 dark:stroke-emerald-500/80"
            />
            <text
              x={810}
              y={289}
              textAnchor="middle"
              fontSize={13}
              fontWeight={700}
              className="fill-slate-900 dark:fill-slate-50"
            >
              3. ¿Se permiten repeticiones?
            </text>
            <text
              x={810}
              y={308}
              textAnchor="middle"
              fontSize={11}
              className="fill-emerald-800 dark:fill-emerald-300"
            >
              Familia: Combinaciones
            </text>
          </g>

          {/* ====== LAS 6 HOJAS FINALES (FÓRMULAS) ====== */}
          {LEAVES.map((leaf) => {
            const isSelected = selectedLeaf === leaf.id;
            const dimmed = Boolean(selectedLeaf && !isSelected);
            const isPerm = leaf.id === 'P' || leaf.id === 'PR';
            const isVar = leaf.id === 'V' || leaf.id === 'VR';

            const headerFill = isPerm
              ? 'fill-sky-600 dark:fill-sky-600'
              : isVar
                ? 'fill-amber-600 dark:fill-amber-600'
                : 'fill-emerald-600 dark:fill-emerald-600';

            const cardStroke = isSelected
              ? 'stroke-slate-900 dark:stroke-white'
              : isPerm
                ? 'stroke-sky-300 dark:stroke-sky-800'
                : isVar
                  ? 'stroke-amber-300 dark:stroke-amber-800'
                  : 'stroke-emerald-300 dark:stroke-emerald-800';

            const miniCue: Record<CombinatoricsLeafId, string> = {
              P: 'Ej: 4 amigos en fila',
              PR: 'Ej: «MISSISSIPPI»',
              V: 'Ej: Podio 3 de 8',
              VR: 'Ej: PIN de 4 dígitos',
              C: 'Ej: Mano de póker',
              CR: 'Ej: Sabores helado',
            };

            return (
              <g
                key={leaf.id}
                opacity={dimmed ? 0.35 : 1}
                onClick={() => toggleLeaf(leaf.id)}
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                onKeyDown={(e) => {
                  if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    toggleLeaf(leaf.id);
                  }
                }}
                aria-label={`${leaf.nombre}: ${leaf.ejemplo}`}
                className={`transition-opacity duration-200 ${
                  interactive ? 'cursor-pointer focus:outline-none' : ''
                }`}
              >
                {/* Base de la tarjeta */}
                <rect
                  x={leaf.x}
                  y={374}
                  width={148}
                  height={156}
                  rx={12}
                  strokeWidth={isSelected ? 2.8 : 1.6}
                  className={`fill-white dark:fill-slate-900 ${cardStroke}`}
                />

                {/* Cabecera de color por familia */}
                <path
                  d={`M ${leaf.x + 12} 374 H ${leaf.x + 136} Q ${leaf.x + 148} 374 ${
                    leaf.x + 148
                  } 386 V 420 H ${leaf.x} V 386 Q ${leaf.x} 374 ${leaf.x + 12} 374 Z`}
                  className={headerFill}
                />

                <text
                  x={leaf.cx}
                  y={395}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={700}
                  className="fill-white"
                >
                  {leaf.nombreCorto}
                </text>
                <text
                  x={leaf.cx}
                  y={412}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={500}
                  className="fill-white/90"
                >
                  {leaf.subtitulo}
                </text>

                {/* Fórmula matemática */}
                {renderFormulaSvg(leaf)}

                {/* Línea divisoria + ejemplo clásico */}
                <line
                  x1={leaf.x + 14}
                  y1={492}
                  x2={leaf.x + 134}
                  y2={492}
                  strokeWidth={1}
                  className="stroke-slate-200 dark:stroke-slate-800"
                />
                <text
                  x={leaf.cx}
                  y={513}
                  textAnchor="middle"
                  fontSize={11}
                  className="fill-slate-600 dark:fill-slate-400"
                >
                  {miniCue[leaf.id]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Barra interactiva inferior con detalle en KaTeX del camino seleccionado */}
      {interactive && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs md:text-sm">
          {activeMeta ? (
            <>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-slate-800 dark:text-slate-200">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {activeMeta.nombre}:
                </span>
                <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                  Todos: <strong>{activeMeta.ruta.todos ? 'Sí' : 'No'}</strong> · Orden:{' '}
                  <strong>{activeMeta.ruta.orden ? 'Sí' : 'No'}</strong> · Repetición:{' '}
                  <strong>{activeMeta.ruta.repeticion ? 'Sí' : 'No'}</strong>
                </span>
                <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100">
                  <MathFormula formula={activeMeta.formulaLatex} />
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Ej.: {activeMeta.ejemplo}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLeaf(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ver todo</span>
              </button>
            </>
          ) : (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Pulsa sobre cualquiera de las 6 tarjetas finales del árbol para resaltar su recorrido completo y ver su fórmula.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

interface CombinatoricsTreeModalProps {
  open: boolean;
  onClose: () => void;
}

export const CombinatoricsTreeModal: React.FC<CombinatoricsTreeModalProps> = ({
  open,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="combinatorics-tree-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <GitBranch className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
            <div className="min-w-0">
              <h2
                id="combinatorics-tree-modal-title"
                className="font-serif text-lg md:text-xl font-semibold text-slate-900 dark:text-slate-50 truncate"
              >
                Árbol de decisiones · Combinatoria
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                ¿Se usan todos? → ¿Importa el orden? → ¿Se permiten repeticiones?
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar árbol de decisiones"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
            <span className="hidden sm:inline">Cerrar</span>
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <CombinatoricsDecisionTreeSvg interactive large />
        </div>
      </div>
    </div>
  );
};

/**
 * Tarjeta lista para el Temario con el árbol interactivo + botón "Ver en grande".
 */
export const CombinatoricsDecisionTreeCard: React.FC = () => {
  const [modalAbierto, setModalAbierto] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => setModalAbierto(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:border-sky-500 dark:hover:text-sky-300 transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          <span>Ver en grande</span>
        </button>
      </div>

      <CombinatoricsDecisionTreeSvg interactive />

      <CombinatoricsTreeModal open={modalAbierto} onClose={() => setModalAbierto(false)} />
    </div>
  );
};

/**
 * Panel plegable con las 6 fórmulas oficiales de combinatoria permitidas en el examen.
 */
export const CombinatoricsFormulasPanel: React.FC = () => {
  const grupos = [
    {
      titulo: 'Se usan todos los elementos (k = n, importa el orden)',
      acento: 'text-sky-700 dark:text-sky-400',
      items: [
        {
          nombre: 'Permutaciones (sin repetición)',
          formula: 'P(n) = n!',
        },
        {
          nombre: 'Permutaciones con repetición',
          formula: 'PR(n_1, \\dots, n_k) = \\dfrac{m!}{n_1! \\cdots n_k!}',
        },
      ],
    },
    {
      titulo: 'Se eligen k de n · Importa el orden',
      acento: 'text-amber-700 dark:text-amber-400',
      items: [
        {
          nombre: 'Variaciones (sin repetición)',
          formula: 'V(n, k) = \\dfrac{n!}{(n - k)!}',
        },
        {
          nombre: 'Variaciones con repetición',
          formula: 'VR(n, k) = n^k',
        },
      ],
    },
    {
      titulo: 'Se eligen k de n · No importa el orden',
      acento: 'text-emerald-700 dark:text-emerald-400',
      items: [
        {
          nombre: 'Combinaciones (sin repetición)',
          formula: 'C(n, k) = \\binom{n}{k} = \\dfrac{n!}{k!(n - k)!}',
        },
        {
          nombre: 'Combinaciones con repetición',
          formula: 'CR(n, k) = \\binom{n + k - 1}{k}',
        },
      ],
    },
  ];

  return (
    <div className="rounded-xl border border-sky-200/90 dark:border-sky-900/70 bg-sky-50/50 dark:bg-sky-950/25 p-4 space-y-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300">
          Formulario oficial de combinatoria (disponible en examen)
        </h3>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Con 0! = 1 y m = n₁ + ··· + nₖ
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {grupos.map((grupo) => (
          <div
            key={grupo.titulo}
            className="rounded-lg border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-3"
          >
            <p className={`text-xs font-semibold leading-snug ${grupo.acento}`}>
              {grupo.titulo}
            </p>
            <div className="space-y-2.5 divide-y divide-slate-100 dark:divide-slate-800">
              {grupo.items.map((it) => (
                <div key={it.nombre} className="pt-2.5 first:pt-0 space-y-1">
                  <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    {it.nombre}
                  </p>
                  <div className="text-sm text-slate-900 dark:text-slate-100 overflow-x-auto">
                    <MathFormula formula={it.formula} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
