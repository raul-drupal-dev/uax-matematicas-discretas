import React from 'react';
import { ExerciseGraphDiagramId, TheoryGraphDiagramId } from '../types';

const WRAPPER_CLASS =
  'rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-4 overflow-x-auto';

const NODE_FILL = 'fill-slate-900 dark:fill-sky-300';
const NODE_STROKE = 'stroke-white dark:stroke-slate-950';
const EDGE_STROKE = 'stroke-sky-600 dark:stroke-sky-400';
const EDGE_ALT = 'stroke-emerald-600 dark:stroke-emerald-400';
const LABEL_CLASS = 'fill-slate-900 dark:fill-slate-100 font-serif italic font-semibold';
const EDGE_LABEL_CLASS = 'fill-slate-600 dark:fill-slate-400 font-serif italic';

interface SimpleNode {
  id: string;
  x: number;
  y: number;
  lx?: number;
  ly?: number;
  sub?: string;
}

const Vertex: React.FC<{ node: SimpleNode; r?: number; fontSize?: number }> = ({
  node,
  r = 4.5,
  fontSize = 14,
}) => (
  <g>
    <circle cx={node.x} cy={node.y} r={r} className={`${NODE_FILL} ${NODE_STROKE}`} strokeWidth={1.5} />
    <text
      x={node.lx ?? node.x}
      y={node.ly ?? node.y - 10}
      textAnchor="middle"
      fontSize={fontSize}
      className={LABEL_CLASS}
    >
      {node.id}
      {node.sub && (
        <tspan dy="3" fontSize={Math.round(fontSize * 0.72)} fontStyle="normal">
          {node.sub}
        </tspan>
      )}
    </text>
  </g>
);

const SubLabel: React.FC<{
  x: number;
  y: number;
  base: string;
  sub: string;
  fontSize?: number;
}> = ({ x, y, base, sub, fontSize = 12 }) => (
  <text x={x} y={y} textAnchor="middle" fontSize={fontSize} className={EDGE_LABEL_CLASS}>
    {base}
    <tspan dy="2.5" fontSize={Math.round(fontSize * 0.75)} fontStyle="normal">
      {sub}
    </tspan>
  </text>
);

export const TheoryGraphDiagram: React.FC<{ id: TheoryGraphDiagramId }> = ({ id }) => {
  if (id === 'grafo-vs-digrafo') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={WRAPPER_CLASS}>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            Grafo no dirigido G = (V, E)
          </p>
          <svg
            viewBox="0 0 280 165"
            className="w-full max-w-[300px] mx-auto h-auto"
            role="img"
            aria-label="Ejemplo de grafo no dirigido con vértices A, B, C y D"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8} fill="none">
              <line x1={48} y1={85} x2={225} y2={28} />
              <line x1={48} y1={85} x2={225} y2={85} />
              <line x1={48} y1={85} x2={225} y2={142} />
            </g>
            <Vertex node={{ id: 'A', x: 48, y: 85, lx: 30, ly: 89 }} />
            <Vertex node={{ id: 'D', x: 225, y: 28, lx: 244, ly: 32 }} />
            <Vertex node={{ id: 'C', x: 225, y: 85, lx: 244, ly: 89 }} />
            <Vertex node={{ id: 'B', x: 225, y: 142, lx: 244, ly: 146 }} />
          </svg>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
            Cada arista conecta un par <strong>no ordenado</strong> de vértices.
          </p>
        </div>

        <div className={WRAPPER_CLASS}>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
            Digrafo (grafo dirigido)
          </p>
          <svg
            viewBox="0 0 300 165"
            className="w-full max-w-[320px] mx-auto h-auto"
            role="img"
            aria-label="Ejemplo de digrafo con aristas dirigidas y bucle en v6"
          >
            <defs>
              <marker
                id="dg-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" className="fill-sky-600 dark:fill-sky-400" />
              </marker>
            </defs>
            <g className={EDGE_STROKE} strokeWidth={1.7} fill="none">
              <line x1={38} y1={72} x2={106} y2={68} markerEnd="url(#dg-arrow)" />
              <line x1={122} y1={24} x2={116} y2={58} markerEnd="url(#dg-arrow)" />
              <path d="M 122 72 Q 160 80 185 103" markerEnd="url(#dg-arrow)" />
              <path d="M 183 111 Q 146 105 120 76" markerEnd="url(#dg-arrow)" />
              <line x1={196} y1={112} x2={244} y2={136} markerEnd="url(#dg-arrow)" />
              <path
                d="M 258 136 C 292 120, 294 156, 260 144"
                markerEnd="url(#dg-arrow)"
              />
            </g>
            <Vertex node={{ id: 'v', sub: '1', x: 35, y: 72, lx: 35, ly: 93 }} />
            <Vertex node={{ id: 'v', sub: '5', x: 122, y: 20, lx: 140, ly: 24 }} />
            <Vertex node={{ id: 'v', sub: '2', x: 114, y: 68, lx: 100, ly: 90 }} />
            <Vertex node={{ id: 'v', sub: '3', x: 192, y: 109, lx: 185, ly: 132 }} />
            <Vertex node={{ id: 'v', sub: '6', x: 252, y: 140, lx: 246, ly: 158 }} />
          </svg>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
            Cada arista conecta un par <strong>ordenado</strong> (incluyendo bucles dirigidos).
          </p>
        </div>
      </div>
    );
  }

  if (id === 'tipos-grafos') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* K4 */}
        <div className={WRAPPER_CLASS}>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 text-center">
            Grafo completo K₄
          </p>
          <svg
            viewBox="0 0 200 175"
            className="w-full max-w-[200px] mx-auto h-auto"
            role="img"
            aria-label="Grafo completo K4 con vértices A, B, C y D"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8}>
              <line x1={52} y1={32} x2={166} y2={48} />
              <line x1={166} y1={48} x2={146} y2={145} />
              <line x1={146} y1={145} x2={32} y2={138} />
              <line x1={32} y1={138} x2={52} y2={32} />
              <line x1={52} y1={32} x2={146} y2={145} />
              <line x1={32} y1={138} x2={166} y2={48} />
            </g>
            <Vertex node={{ id: 'B', x: 52, y: 32, lx: 38, ly: 24 }} />
            <Vertex node={{ id: 'D', x: 166, y: 48, lx: 180, ly: 44 }} />
            <Vertex node={{ id: 'A', x: 32, y: 138, lx: 20, ly: 155 }} />
            <Vertex node={{ id: 'C', x: 146, y: 145, lx: 162, ly: 158 }} />
          </svg>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
            Todos los pares unidos (6 aristas).
          </p>
        </div>

        {/* Bipartito y K3,2 */}
        <div className={WRAPPER_CLASS}>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 text-center">
            Bipartito y completo K₃,₂
          </p>
          <svg
            viewBox="0 0 210 175"
            className="w-full max-w-[210px] mx-auto h-auto"
            role="img"
            aria-label="Grafo bipartito y grafo bipartito completo K3,2"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8}>
              <line x1={50} y1={34} x2={160} y2={48} />
              <line x1={50} y1={88} x2={160} y2={126} />
              <line x1={50} y1={142} x2={160} y2={126} />
            </g>
            <g className={EDGE_ALT} strokeWidth={1.7} strokeDasharray="5 4">
              <line x1={50} y1={34} x2={160} y2={126} />
              <line x1={50} y1={88} x2={160} y2={48} />
              <line x1={50} y1={142} x2={160} y2={48} />
            </g>
            <Vertex node={{ id: 'v', sub: '1', x: 50, y: 34, lx: 28, ly: 38 }} />
            <Vertex node={{ id: 'v', sub: '2', x: 50, y: 88, lx: 28, ly: 92 }} />
            <Vertex node={{ id: 'v', sub: '3', x: 50, y: 142, lx: 28, ly: 146 }} />
            <Vertex node={{ id: 'v', sub: '4', x: 160, y: 48, lx: 182, ly: 52 }} />
            <Vertex node={{ id: 'v', sub: '5', x: 160, y: 126, lx: 182, ly: 130 }} />
          </svg>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
            Azul: bipartito. Azul + verde discontinuo: K₃,₂.
          </p>
        </div>

        {/* Ni completo ni bipartito */}
        <div className={WRAPPER_CLASS}>
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 text-center">
            Ni completo ni bipartito
          </p>
          <svg
            viewBox="0 0 210 175"
            className="w-full max-w-[210px] mx-auto h-auto"
            role="img"
            aria-label="Grafo que no es ni completo ni bipartito"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8}>
              <line x1={146} y1={28} x2={44} y2={76} />
              <line x1={146} y1={28} x2={164} y2={56} />
              <line x1={164} y1={56} x2={74} y2={106} />
              <line x1={44} y1={76} x2={74} y2={106} />
              <line x1={74} y1={106} x2={164} y2={106} />
              <line x1={164} y1={56} x2={164} y2={106} />
              <line x1={164} y1={56} x2={186} y2={44} />
              <line x1={186} y1={44} x2={186} y2={92} />
              <line x1={186} y1={92} x2={164} y2={106} />
              <line x1={74} y1={106} x2={74} y2={144} />
              <line x1={164} y1={106} x2={164} y2={144} />
              <line x1={74} y1={144} x2={164} y2={144} />
            </g>
            <Vertex node={{ id: 'v', sub: '1', x: 146, y: 28, lx: 146, ly: 17 }} fontSize={12} />
            <Vertex node={{ id: 'v', sub: '2', x: 186, y: 44, lx: 196, ly: 38 }} fontSize={12} />
            <Vertex node={{ id: 'v', sub: '3', x: 44, y: 76, lx: 26, ly: 79 }} fontSize={12} />
            <Vertex node={{ id: 'v', sub: '4', x: 164, y: 56, lx: 152, ly: 49 }} fontSize={12} />
            <Vertex node={{ id: 'v', sub: '5', x: 74, y: 106, lx: 58, ly: 112 }} fontSize={12} />
            <Vertex node={{ id: 'v', sub: '6', x: 164, y: 106, lx: 178, ly: 117 }} fontSize={12} />
            <Vertex node={{ id: 'v', sub: '7', x: 186, y: 92, lx: 198, ly: 96 }} fontSize={12} />
            <Vertex node={{ id: 'v', sub: '8', x: 74, y: 144, lx: 66, ly: 163 }} fontSize={12} />
            <Vertex node={{ id: 'v', sub: '9', x: 164, y: 144, lx: 172, ly: 163 }} fontSize={12} />
          </svg>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
            Tiene ciclos impares y le faltan aristas.
          </p>
        </div>
      </div>
    );
  }

  if (id === 'conexo-vs-disconexo') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={WRAPPER_CLASS}>
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
            Grafo conexo
          </p>
          <svg
            viewBox="0 0 280 185"
            className="w-full max-w-[290px] mx-auto h-auto"
            role="img"
            aria-label="Ejemplo de grafo conexo"
          >
            <g className={EDGE_STROKE} strokeWidth={1.7}>
              <line x1={38} y1={105} x2={112} y2={112} />
              <line x1={112} y1={112} x2={86} y2={162} />
              <line x1={112} y1={112} x2={136} y2={162} />
              <line x1={86} y1={162} x2={136} y2={162} />
              <line x1={112} y1={112} x2={126} y2={58} />
              <line x1={112} y1={112} x2={182} y2={66} />
              <line x1={126} y1={58} x2={182} y2={66} />
              <line x1={182} y1={66} x2={244} y2={26} />
            </g>
            <Vertex node={{ id: 'A', x: 38, y: 105, lx: 22, ly: 109 }} fontSize={13} />
            <Vertex node={{ id: 'B', x: 112, y: 112, lx: 100, ly: 100 }} fontSize={13} />
            <Vertex node={{ id: 'C', x: 86, y: 162, lx: 72, ly: 170 }} fontSize={13} />
            <Vertex node={{ id: 'D', x: 136, y: 162, lx: 152, ly: 170 }} fontSize={13} />
            <Vertex node={{ id: 'E', x: 126, y: 58, lx: 120, ly: 44 }} fontSize={13} />
            <Vertex node={{ id: 'F', x: 182, y: 66, lx: 192, ly: 82 }} fontSize={13} />
            <Vertex node={{ id: 'G', x: 244, y: 26, lx: 258, ly: 30 }} fontSize={13} />
          </svg>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
            Existe al menos un camino entre cualesquiera dos vértices.
          </p>
        </div>

        <div className={WRAPPER_CLASS}>
          <p className="text-xs font-semibold text-rose-700 dark:text-rose-400 mb-2">
            Grafo no conexo (disconexo)
          </p>
          <svg
            viewBox="0 0 280 185"
            className="w-full max-w-[290px] mx-auto h-auto"
            role="img"
            aria-label="Ejemplo de grafo no conexo con dos componentes"
          >
            <g className={EDGE_STROKE} strokeWidth={1.7}>
              {/* Componente 1 */}
              <line x1={38} y1={28} x2={72} y2={92} />
              <line x1={72} y1={92} x2={92} y2={160} />
              <line x1={72} y1={92} x2={124} y2={116} />
              <line x1={92} y1={160} x2={124} y2={116} />
              {/* Componente 2 */}
              <line x1={162} y1={66} x2={244} y2={28} />
              <line x1={244} y1={28} x2={216} y2={160} />
              <line x1={162} y1={66} x2={216} y2={160} />
            </g>
            <Vertex node={{ id: 'A', x: 38, y: 28, lx: 23, ly: 32 }} fontSize={13} />
            <Vertex node={{ id: 'B', x: 72, y: 92, lx: 56, ly: 96 }} fontSize={13} />
            <Vertex node={{ id: 'C', x: 92, y: 160, lx: 78, ly: 170 }} fontSize={13} />
            <Vertex node={{ id: 'D', x: 124, y: 116, lx: 138, ly: 120 }} fontSize={13} />
            <Vertex node={{ id: 'G', x: 162, y: 66, lx: 147, ly: 66 }} fontSize={13} />
            <Vertex node={{ id: 'E', x: 244, y: 28, lx: 258, ly: 32 }} fontSize={13} />
            <Vertex node={{ id: 'F', x: 216, y: 160, lx: 232, ly: 164 }} fontSize={13} />
          </svg>
          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
            No existe ningún camino que conecte A, B, C, D con E, F, G.
          </p>
        </div>
      </div>
    );
  }

  if (id === 'euler-ejemplo-subgrafos') {
    return (
      <div className={WRAPPER_CLASS}>
        <svg
          viewBox="0 0 320 195"
          className="w-full max-w-[330px] mx-auto h-auto"
          role="img"
          aria-label="Grafo con vértices A, B, C, D y E, aristas paralelas entre D y E y bucle en C"
        >
          <g className={EDGE_STROKE} strokeWidth={1.9} fill="none">
            <line x1={108} y1={84} x2={182} y2={76} />
            <line x1={108} y1={84} x2={64} y2={162} />
            <line x1={108} y1={84} x2={132} y2={160} />
            <line x1={182} y1={76} x2={132} y2={160} />
            <line x1={182} y1={76} x2={252} y2={34} />
            {/* Aristas paralelas entre D y E */}
            <path d="M 64 162 Q 98 148 132 160" />
            <path d="M 64 162 Q 98 175 132 160" />
            {/* Bucle en C */}
            <path d="M 254 32 C 272 4, 298 28, 256 38" />
          </g>
          <Vertex node={{ id: 'A', x: 108, y: 84, lx: 96, ly: 76 }} />
          <Vertex node={{ id: 'B', x: 182, y: 76, lx: 194, ly: 90 }} />
          <Vertex node={{ id: 'C', x: 252, y: 34, lx: 250, ly: 54 }} />
          <Vertex node={{ id: 'D', x: 64, y: 162, lx: 46, ly: 166 }} />
          <Vertex node={{ id: 'E', x: 132, y: 160, lx: 148, ly: 166 }} />
        </svg>
        <p className="text-[11px] text-center text-slate-500 dark:text-slate-400 mt-1">
          Grados del grafo completo: δ(A) = 3, δ(B) = 3, δ(C) = 3 (bucle = 2), δ(D) = 3 (dos aristas paralelas a E), δ(E) = 4.
        </p>
      </div>
    );
  }

  // planos-k5-k33
  const k5: SimpleNode[] = [
    { id: 'v', sub: '1', x: 110, y: 26, lx: 110, ly: 14 },
    { id: 'v', sub: '2', x: 182, y: 76, lx: 197, ly: 80 },
    { id: 'v', sub: '3', x: 155, y: 156, lx: 170, ly: 166 },
    { id: 'v', sub: '4', x: 65, y: 156, lx: 50, ly: 166 },
    { id: 'v', sub: '5', x: 38, y: 76, lx: 23, ly: 80 },
  ];
  const k33Top = [50, 110, 170];
  const k33Bot = [50, 110, 170];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className={WRAPPER_CLASS}>
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 text-center">
          K₅ (no plano: v = 5, e = 10 &gt; 3v − 6 = 9)
        </p>
        <svg
          viewBox="0 0 220 180"
          className="w-full max-w-[220px] mx-auto h-auto"
          role="img"
          aria-label="Grafo completo K5 no plano"
        >
          <g className={EDGE_STROKE} strokeWidth={1.6}>
            {k5.map((a, i) =>
              k5.slice(i + 1).map((b, j) => (
                <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
              ))
            )}
          </g>
          {k5.map((n, i) => (
            <Vertex key={i} node={n} fontSize={13} />
          ))}
        </svg>
      </div>

      <div className={WRAPPER_CLASS}>
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 text-center">
          K₃,₃ (no plano: v = 6, e = 9 &gt; 2v − 4 = 8)
        </p>
        <svg
          viewBox="0 0 220 180"
          className="w-full max-w-[220px] mx-auto h-auto"
          role="img"
          aria-label="Grafo bipartito completo K3,3 no plano"
        >
          <g className={EDGE_STROKE} strokeWidth={1.6}>
            {k33Top.map((tx, i) =>
              k33Bot.map((bx, j) => (
                <line key={`${i}-${j}`} x1={tx} y1={42} x2={bx} y2={138} />
              ))
            )}
          </g>
          {k33Top.map((tx, i) => (
            <Vertex
              key={`u-${i}`}
              node={{ id: 'u', sub: String(i + 1), x: tx, y: 42, lx: tx, ly: 26 }}
              fontSize={13}
            />
          ))}
          {k33Bot.map((bx, i) => (
            <Vertex
              key={`w-${i}`}
              node={{ id: 'w', sub: String(i + 1), x: bx, y: 138, lx: bx, ly: 162 }}
              fontSize={13}
            />
          ))}
        </svg>
      </div>
    </div>
  );
};

export const ExerciseGraphDiagram: React.FC<{ id: ExerciseGraphDiagramId; caption?: string }> = ({
  id,
  caption,
}) => {
  const renderSvg = () => {
    switch (id) {
      case 'u6-ej1-a':
        return (
          <svg
            viewBox="0 0 220 185"
            className="w-full max-w-[230px] mx-auto h-auto"
            role="img"
            aria-label="Grafo del ejercicio 1 apartado a"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8}>
              <line x1={110} y1={28} x2={46} y2={82} />
              <line x1={110} y1={28} x2={174} y2={82} />
              <line x1={46} y1={82} x2={174} y2={82} />
              <line x1={46} y1={82} x2={46} y2={156} />
              <line x1={174} y1={82} x2={174} y2={156} />
              <line x1={46} y1={156} x2={174} y2={156} />
              <line x1={46} y1={82} x2={174} y2={156} />
              <line x1={174} y1={82} x2={46} y2={156} />
            </g>
            <Vertex node={{ id: 'A', x: 110, y: 28, lx: 124, ly: 24 }} />
            <Vertex node={{ id: 'E', x: 46, y: 82, lx: 28, ly: 82 }} />
            <Vertex node={{ id: 'B', x: 174, y: 82, lx: 192, ly: 82 }} />
            <Vertex node={{ id: 'D', x: 46, y: 156, lx: 28, ly: 160 }} />
            <Vertex node={{ id: 'C', x: 174, y: 156, lx: 192, ly: 160 }} />
          </svg>
        );

      case 'u6-ej1-b':
        return (
          <svg
            viewBox="0 0 220 185"
            className="w-full max-w-[220px] mx-auto h-auto"
            role="img"
            aria-label="Grafo del ejercicio 1 apartado b"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8}>
              <line x1={110} y1={28} x2={46} y2={92} />
              <line x1={110} y1={28} x2={174} y2={92} />
              <line x1={46} y1={92} x2={174} y2={92} />
              <line x1={46} y1={92} x2={110} y2={158} />
              <line x1={174} y1={92} x2={110} y2={158} />
            </g>
            <Vertex node={{ id: 'A', x: 110, y: 28, lx: 124, ly: 24 }} />
            <Vertex node={{ id: 'D', x: 46, y: 92, lx: 28, ly: 96 }} />
            <Vertex node={{ id: 'B', x: 174, y: 92, lx: 192, ly: 96 }} />
            <Vertex node={{ id: 'C', x: 110, y: 158, lx: 124, ly: 170 }} />
          </svg>
        );

      case 'u6-ej1-c':
        return (
          <svg
            viewBox="0 0 200 225"
            className="w-full max-w-[200px] mx-auto h-auto"
            role="img"
            aria-label="Grafo del ejercicio 1 apartado c"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8}>
              <line x1={100} y1={24} x2={58} y2={82} />
              <line x1={100} y1={24} x2={142} y2={82} />
              <line x1={58} y1={82} x2={142} y2={82} />
              <line x1={58} y1={82} x2={58} y2={144} />
              <line x1={142} y1={82} x2={142} y2={144} />
              <line x1={58} y1={144} x2={142} y2={144} />
              <line x1={58} y1={82} x2={142} y2={144} />
              <line x1={142} y1={82} x2={58} y2={144} />
              <line x1={58} y1={144} x2={100} y2={200} />
              <line x1={142} y1={144} x2={100} y2={200} />
            </g>
            <Vertex node={{ id: 'A', x: 100, y: 24, lx: 115, ly: 22 }} />
            <Vertex node={{ id: 'B', x: 58, y: 82, lx: 40, ly: 84 }} />
            <Vertex node={{ id: 'C', x: 142, y: 82, lx: 160, ly: 84 }} />
            <Vertex node={{ id: 'D', x: 58, y: 144, lx: 40, ly: 148 }} />
            <Vertex node={{ id: 'E', x: 142, y: 144, lx: 160, ly: 148 }} />
            <Vertex node={{ id: 'F', x: 100, y: 200, lx: 115, ly: 210 }} />
          </svg>
        );

      case 'u6-ej2':
        return (
          <svg
            viewBox="0 0 260 155"
            className="w-full max-w-[270px] mx-auto h-auto"
            role="img"
            aria-label="Grafo del ejercicio 2 con vértices A, B, C, D, E y bucle en B"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8} fill="none">
              <line x1={48} y1={44} x2={204} y2={44} />
              <line x1={204} y1={44} x2={204} y2={126} />
              <line x1={204} y1={126} x2={48} y2={126} />
              <line x1={48} y1={126} x2={48} y2={44} />
              <line x1={48} y1={126} x2={204} y2={44} />
              {/* Bucle en B */}
              <circle cx={216} cy={34} r={16} />
            </g>
            <Vertex node={{ id: 'A', x: 48, y: 44, lx: 56, ly: 34 }} />
            <Vertex node={{ id: 'B', x: 204, y: 44, lx: 218, ly: 38 }} />
            <Vertex node={{ id: 'C', x: 126, y: 85, lx: 134, ly: 76 }} />
            <Vertex node={{ id: 'D', x: 48, y: 126, lx: 32, ly: 130 }} />
            <Vertex node={{ id: 'E', x: 204, y: 126, lx: 220, ly: 130 }} />
          </svg>
        );

      case 'u6-ej4':
        return (
          <svg
            viewBox="0 0 250 230"
            className="w-full max-w-[240px] mx-auto h-auto"
            role="img"
            aria-label="Grafo de los ejercicios 4 y 5 con vértices v1, v2, v3, v4 y v5"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8} fill="none">
              {/* Cuadrado */}
              <line x1={58} y1={60} x2={162} y2={60} />
              <line x1={162} y1={60} x2={162} y2={168} />
              <line x1={162} y1={168} x2={58} y2={168} />
              <line x1={58} y1={168} x2={58} y2={60} />
              {/* Diagonales pasando por v3 */}
              <line x1={58} y1={60} x2={162} y2={168} />
              <line x1={162} y1={60} x2={58} y2={168} />
              {/* Arco exterior superior-derecho de v1 a v5 */}
              <path d="M 58 60 C 98 2, 218 22, 206 116 C 202 146, 184 162, 162 168" />
              {/* Arco exterior derecho-inferior de v2 a v4 */}
              <path d="M 162 60 C 216 86, 222 174, 152 204 C 110 222, 72 200, 58 168" />
            </g>
            <Vertex node={{ id: 'v', sub: '1', x: 58, y: 60, lx: 40, ly: 60 }} />
            <Vertex node={{ id: 'v', sub: '2', x: 162, y: 60, lx: 180, ly: 56 }} />
            <Vertex node={{ id: 'v', sub: '3', x: 110, y: 114, lx: 128, ly: 116 }} />
            <Vertex node={{ id: 'v', sub: '4', x: 58, y: 168, lx: 40, ly: 170 }} />
            <Vertex node={{ id: 'v', sub: '5', x: 162, y: 168, lx: 176, ly: 186 }} />
          </svg>
        );

      case 'u6-ej7':
        return (
          <svg
            viewBox="0 0 280 255"
            className="w-full max-w-[270px] mx-auto h-auto"
            role="img"
            aria-label="Grafo del ejercicio 7 con vértices desde A hasta J"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8}>
              {/* Fila superior A-B-C */}
              <line x1={76} y1={34} x2={140} y2={34} />
              <line x1={140} y1={34} x2={204} y2={34} />
              {/* Verticales y diagonales superiores */}
              <line x1={76} y1={34} x2={76} y2={98} />
              <line x1={140} y1={34} x2={76} y2={98} />
              <line x1={140} y1={34} x2={204} y2={98} />
              <line x1={204} y1={34} x2={204} y2={98} />
              {/* Cuadrado central D-E-H-G */}
              <line x1={76} y1={98} x2={204} y2={98} />
              <line x1={76} y1={98} x2={76} y2={166} />
              <line x1={204} y1={98} x2={204} y2={166} />
              <line x1={76} y1={166} x2={204} y2={166} />
              {/* Triángulos laterales F e I */}
              <line x1={76} y1={98} x2={42} y2={132} />
              <line x1={42} y1={132} x2={76} y2={166} />
              <line x1={204} y1={98} x2={238} y2={132} />
              <line x1={238} y1={132} x2={204} y2={166} />
              {/* Triángulo inferior J */}
              <line x1={76} y1={166} x2={140} y2={230} />
              <line x1={204} y1={166} x2={140} y2={230} />
            </g>
            <Vertex node={{ id: 'A', x: 76, y: 34, lx: 76, ly: 20 }} />
            <Vertex node={{ id: 'B', x: 140, y: 34, lx: 140, ly: 20 }} />
            <Vertex node={{ id: 'C', x: 204, y: 34, lx: 204, ly: 20 }} />
            <Vertex node={{ id: 'D', x: 76, y: 98, lx: 60, ly: 94 }} />
            <Vertex node={{ id: 'E', x: 204, y: 98, lx: 222, ly: 94 }} />
            <Vertex node={{ id: 'F', x: 42, y: 132, lx: 24, ly: 136 }} />
            <Vertex node={{ id: 'I', x: 238, y: 132, lx: 256, ly: 136 }} />
            <Vertex node={{ id: 'G', x: 76, y: 166, lx: 60, ly: 178 }} />
            <Vertex node={{ id: 'H', x: 204, y: 166, lx: 222, ly: 178 }} />
            <Vertex node={{ id: 'J', x: 140, y: 230, lx: 140, ly: 249 }} />
          </svg>
        );

      case 'u6-ej9-a':
        return (
          <svg
            viewBox="0 0 230 220"
            className="w-full max-w-[235px] mx-auto h-auto"
            role="img"
            aria-label="Grafo del ejercicio 9 apartado a con vértices A, B, C, D, E y aristas e1 a e8"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8}>
              <line x1={115} y1={28} x2={52} y2={88} />
              <line x1={115} y1={28} x2={178} y2={88} />
              <line x1={52} y1={88} x2={178} y2={88} />
              <line x1={52} y1={88} x2={52} y2={192} />
              <line x1={178} y1={88} x2={178} y2={192} />
              <line x1={52} y1={192} x2={178} y2={192} />
              <line x1={52} y1={88} x2={178} y2={192} />
              <line x1={178} y1={88} x2={52} y2={192} />
            </g>
            <SubLabel x={72} y={53} base="e" sub="1" />
            <SubLabel x={158} y={53} base="e" sub="2" />
            <SubLabel x={37} y={142} base="e" sub="3" />
            <SubLabel x={193} y={142} base="e" sub="4" />
            <SubLabel x={115} y={81} base="e" sub="5" />
            <SubLabel x={91} y={114} base="e" sub="6" />
            <SubLabel x={139} y={114} base="e" sub="7" />
            <SubLabel x={115} y={185} base="e" sub="8" />
            <Vertex node={{ id: 'B', x: 115, y: 28, lx: 130, ly: 24 }} />
            <Vertex node={{ id: 'A', x: 52, y: 88, lx: 34, ly: 90 }} />
            <Vertex node={{ id: 'C', x: 178, y: 88, lx: 196, ly: 90 }} />
            <Vertex node={{ id: 'E', x: 52, y: 192, lx: 34, ly: 196 }} />
            <Vertex node={{ id: 'D', x: 178, y: 192, lx: 196, ly: 196 }} />
          </svg>
        );

      case 'u6-ej9-b':
        return (
          <svg
            viewBox="0 0 320 230"
            className="w-full max-w-[330px] mx-auto h-auto"
            role="img"
            aria-label="Grafo del ejercicio 9 apartado b con vértices A hasta G, aristas paralelas entre A y B y bucles en C y D"
          >
            <g className={EDGE_STROKE} strokeWidth={1.8} fill="none">
              {/* Aristas paralelas A-B */}
              <path d="M 188 26 C 166 48, 166 72, 188 94" />
              <path d="M 188 26 C 206 48, 206 72, 188 94" />
              {/* B-C y bucle en C */}
              <line x1={188} y1={94} x2={252} y2={122} />
              <path d="M 254 120 C 296 96, 304 148, 254 126" />
              {/* B-E, C-E */}
              <line x1={188} y1={94} x2={188} y2={160} />
              <line x1={252} y1={122} x2={188} y2={160} />
              {/* D y bucle en D */}
              <path d="M 122 122 C 98 92, 144 82, 126 120" />
              <line x1={124} y1={124} x2={188} y2={160} />
              <line x1={124} y1={124} x2={58} y2={156} />
              {/* G-F-E */}
              <line x1={58} y1={156} x2={124} y2={198} />
              <line x1={124} y1={198} x2={188} y2={160} />
            </g>
            <SubLabel x={212} y={62} base="e" sub="1" />
            <SubLabel x={228} y={102} base="e" sub="2" />
            <SubLabel x={294} y={106} base="e" sub="3" />
            <SubLabel x={200} y={128} base="e" sub="4" />
            <SubLabel x={128} y={88} base="e" sub="5" />
            <SubLabel x={84} y={134} base="e" sub="6" />
            <SubLabel x={162} y={138} base="e" sub="7" />
            <SubLabel x={227} y={152} base="e" sub="8" />
            <SubLabel x={96} y={172} base="e" sub="9" />
            <SubLabel x={150} y={174} base="e" sub="10" />
            <Vertex node={{ id: 'A', x: 188, y: 26, lx: 202, ly: 24 }} />
            <Vertex node={{ id: 'B', x: 188, y: 94, lx: 202, ly: 90 }} />
            <Vertex node={{ id: 'C', x: 252, y: 122, lx: 258, ly: 112 }} />
            <Vertex node={{ id: 'D', x: 124, y: 124, lx: 138, ly: 124 }} />
            <Vertex node={{ id: 'E', x: 188, y: 160, lx: 194, ly: 180 }} />
            <Vertex node={{ id: 'F', x: 124, y: 198, lx: 124, ly: 217 }} />
            <Vertex node={{ id: 'G', x: 58, y: 156, lx: 40, ly: 156 }} />
          </svg>
        );

      case 'u6-ej10-sol':
        return (
          <svg
            viewBox="0 0 320 190"
            className="w-full max-w-[330px] mx-auto h-auto"
            role="img"
            aria-label="Grafo correspondiente a la matriz de adyacencia del ejercicio 10"
          >
            <g className={EDGE_STROKE} strokeWidth={1.9} fill="none">
              {/* Bucle en v1 (a11 = 2) */}
              <path d="M 60 56 C 24 22, 74 10, 66 54" />
              {/* Bucle en v3 (a33 = 2) */}
              <path d="M 164 88 C 142 36, 198 36, 170 88" />
              {/* Aristas: (v1,v4), (v4,v3), (v3,v2), (v3,v5), (v2,v5) */}
              <line x1={64} y1={58} x2={92} y2={146} />
              <line x1={92} y1={146} x2={167} y2={92} />
              <line x1={167} y1={92} x2={252} y2={52} />
              <line x1={167} y1={92} x2={252} y2={146} />
              <line x1={252} y1={52} x2={252} y2={146} />
            </g>
            <Vertex node={{ id: 'v', sub: '1', x: 64, y: 58, lx: 44, ly: 76 }} />
            <Vertex node={{ id: 'v', sub: '4', x: 92, y: 146, lx: 84, ly: 168 }} />
            <Vertex node={{ id: 'v', sub: '3', x: 167, y: 92, lx: 167, ly: 114 }} />
            <Vertex node={{ id: 'v', sub: '2', x: 252, y: 52, lx: 272, ly: 54 }} />
            <Vertex node={{ id: 'v', sub: '5', x: 252, y: 146, lx: 272, ly: 152 }} />
          </svg>
        );
    }
  };

  return (
    <div className={WRAPPER_CLASS}>
      {renderSvg()}
      {caption && (
        <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-2">{caption}</p>
      )}
    </div>
  );
};
