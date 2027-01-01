import React from 'react';

export type FlashcardVisualId =
  | 'fn-inyectiva'
  | 'fn-sobreyectiva'
  | 'fn-biyectiva'
  | 'fn-ninguna'
  | 'venn-subconjunto'
  | 'venn-disjuntos'
  | 'venn-complemento'
  | 'venn-demorgan'
  | 'tabla-condicional'
  | 'tabla-bicondicional'
  | 'induccion-domino'
  | 'secuencias-monotonia'
  | 'relaciones-propiedades'
  | 'equivalencia-particion'
  | 'combinatoria-arbol'
  | 'grafo-vs-digrafo'
  | 'grafo-kn-kmn'
  | 'grafo-grado-bucle'
  | 'grafo-euler'
  | 'grafo-k5-k33'
  | 'grafo-matriz-adyacencia';

interface FunctionMiniDiagramProps {
  idSuffix: string;
  xItems: string[];
  yItems: string[];
  arrows: Array<{ from: number; to: number }>;
  color: string;
  caption: string;
  bidirectional?: boolean;
}

const FunctionMiniDiagram: React.FC<FunctionMiniDiagramProps> = ({
  idSuffix,
  xItems,
  yItems,
  arrows,
  color,
  caption,
  bidirectional = false,
}) => {
  const ySpacingX = 104 / (xItems.length + 1);
  const ySpacingY = 104 / (yItems.length + 1);
  const markerId = `fc-fn-arrow-${idSuffix}`;

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 260 132"
        className="w-full max-w-[260px] h-auto select-none"
        role="img"
        aria-label={caption}
      >
        <defs>
          <marker
            id={markerId}
            markerWidth="7"
            markerHeight="7"
            refX="6"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 7 3.5, 0 7" fill={color} />
          </marker>
        </defs>

        <text x="68" y="14" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold">
          X
        </text>
        <text x="192" y="14" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[11px] font-semibold">
          Y
        </text>

        <ellipse
          cx="68"
          cy="74"
          rx="36"
          ry="52"
          className="fill-slate-50 dark:fill-slate-800/70 stroke-slate-300 dark:stroke-slate-600"
          strokeWidth="1.4"
        />
        <ellipse
          cx="192"
          cy="74"
          rx="36"
          ry="52"
          className="fill-slate-50 dark:fill-slate-800/70 stroke-slate-300 dark:stroke-slate-600"
          strokeWidth="1.4"
        />

        {arrows.map((ar, idx) => {
          const y1 = 22 + ySpacingX * (ar.from + 1);
          const y2 = 22 + ySpacingY * (ar.to + 1);
          return (
            <line
              key={idx}
              x1="82"
              y1={y1}
              x2="174"
              y2={y2}
              stroke={color}
              strokeWidth="1.9"
              markerEnd={`url(#${markerId})`}
            />
          );
        })}

        {bidirectional && (
          <text
            x="130"
            y="126"
            textAnchor="middle"
            className="fill-sky-700 dark:fill-sky-400 text-[10px] font-mono font-semibold"
          >
            existe f⁻¹
          </text>
        )}

        {xItems.map((item, idx) => {
          const cy = 22 + ySpacingX * (idx + 1);
          return (
            <g key={`x-${item}`}>
              <circle cx="78" cy={cy} r="2.8" fill={color} />
              <text
                x="65"
                y={cy + 3.5}
                textAnchor="end"
                className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-medium"
              >
                {item}
              </text>
            </g>
          );
        })}

        {yItems.map((item, idx) => {
          const cy = 22 + ySpacingY * (idx + 1);
          const hitCount = arrows.filter((a) => a.to === idx).length;
          return (
            <g key={`y-${item}`}>
              <circle
                cx="182"
                cy={cy}
                r="2.8"
                fill={hitCount > 0 ? color : 'none'}
                stroke={hitCount > 0 ? color : '#94a3b8'}
                strokeWidth="1.5"
              />
              <text
                x="194"
                y={cy + 3.5}
                textAnchor="start"
                className={`text-[11px] font-mono font-medium ${
                  hitCount > 0
                    ? 'fill-slate-800 dark:fill-slate-100'
                    : 'fill-slate-400 dark:fill-slate-500'
                }`}
              >
                {item}
              </text>
            </g>
          );
        })}
      </svg>
      <span className="text-[11px] text-slate-500 dark:text-slate-400 text-center mt-1">
        {caption}
      </span>
    </div>
  );
};

export const FlashcardVisual: React.FC<{ id: FlashcardVisualId }> = ({ id }) => {
  switch (id) {
    case 'fn-inyectiva':
      return (
        <FunctionMiniDiagram
          idSuffix="iny"
          xItems={['1', '2', '3']}
          yItems={['a', 'b', 'c', 'd']}
          arrows={[
            { from: 0, to: 0 },
            { from: 1, to: 1 },
            { from: 2, to: 3 },
          ]}
          color="#059669"
          caption="Uno a uno: cada flecha llega a un destino distinto (c queda libre)."
        />
      );

    case 'fn-sobreyectiva':
      return (
        <FunctionMiniDiagram
          idSuffix="sob"
          xItems={['1', '2', '3', '4']}
          yItems={['a', 'b', 'c']}
          arrows={[
            { from: 0, to: 0 },
            { from: 1, to: 1 },
            { from: 2, to: 2 },
            { from: 3, to: 2 },
          ]}
          color="#d97706"
          caption="Sobre: todo Y recibe al menos una flecha (3 y 4 comparten c)."
        />
      );

    case 'fn-biyectiva':
      return (
        <FunctionMiniDiagram
          idSuffix="biy"
          xItems={['1', '2', '3']}
          yItems={['a', 'b', 'c']}
          arrows={[
            { from: 0, to: 0 },
            { from: 1, to: 1 },
            { from: 2, to: 2 },
          ]}
          color="#0284c7"
          bidirectional
          caption="Inyectiva y sobreyectiva: emparejamiento exacto 1 a 1."
        />
      );

    case 'fn-ninguna':
      return (
        <FunctionMiniDiagram
          idSuffix="nin"
          xItems={['1', '2', '3']}
          yItems={['a', 'b', 'c', 'd']}
          arrows={[
            { from: 0, to: 0 },
            { from: 1, to: 0 },
            { from: 2, to: 2 },
          ]}
          color="#dc2626"
          caption="1 y 2 repiten destino (a) y además sobran b y d sin flecha."
        />
      );

    case 'venn-subconjunto':
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 240 112" className="w-full max-w-[235px] h-auto select-none" role="img" aria-label="Diagrama de Venn de subconjunto propio A contenido en B">
            <ellipse cx="120" cy="58" rx="88" ry="44" className="fill-sky-100/70 dark:fill-sky-900/30 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" />
            <ellipse cx="96" cy="60" rx="44" ry="26" className="fill-indigo-200/75 dark:fill-indigo-800/45 stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="1.6" />
            <text x="96" y="64" textAnchor="middle" className="fill-indigo-900 dark:fill-indigo-200 text-xs font-serif font-semibold">A</text>
            <text x="174" y="34" textAnchor="middle" className="fill-sky-900 dark:fill-sky-200 text-xs font-serif font-semibold">B</text>
            <circle cx="166" cy="64" r="3" className="fill-sky-700 dark:fill-sky-300" />
            <text x="166" y="80" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">x ∈ B \ A</text>
          </svg>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
            Si existe algún x ∈ B fuera de A, entonces A ⊂ B (subconjunto propio).
          </span>
        </div>
      );

    case 'venn-disjuntos':
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 240 100" className="w-full max-w-[230px] h-auto select-none" role="img" aria-label="Diagrama de Venn de conjuntos disjuntos">
            <circle cx="72" cy="50" r="34" className="fill-sky-100/80 dark:fill-sky-900/35 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" />
            <circle cx="168" cy="50" r="34" className="fill-emerald-100/80 dark:fill-emerald-900/35 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" />
            <text x="72" y="54" textAnchor="middle" className="fill-sky-900 dark:fill-sky-200 text-sm font-serif font-semibold">A</text>
            <text x="168" y="54" textAnchor="middle" className="fill-emerald-900 dark:fill-emerald-200 text-sm font-serif font-semibold">B</text>
            <text x="120" y="54" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono">A ∩ B = ∅</text>
          </svg>
        </div>
      );

    case 'venn-complemento':
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 240 108" className="w-full max-w-[230px] h-auto select-none" role="img" aria-label="Diagrama de Venn del complemento de X en U">
            <rect x="20" y="10" width="200" height="88" rx="10" className="fill-sky-100/85 dark:fill-sky-900/40 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" />
            <circle cx="110" cy="55" r="30" className="fill-white dark:fill-slate-900 stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.6" />
            <text x="110" y="59" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-sm font-serif font-semibold">X</text>
            <text x="34" y="27" className="fill-sky-900 dark:fill-sky-200 text-xs font-serif font-semibold">U</text>
            <text x="178" y="58" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-xs font-mono font-semibold">X̄ = U − X</text>
          </svg>
        </div>
      );

    case 'venn-demorgan':
      return (
        <div className="grid grid-cols-2 gap-3 w-full max-w-[330px] mx-auto">
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 150 94" className="w-full h-auto select-none" role="img" aria-label="Complemento de la unión">
              <rect x="6" y="6" width="138" height="82" rx="8" className="fill-sky-100/90 dark:fill-sky-900/45 stroke-sky-500/80" strokeWidth="1.4" />
              <circle cx="56" cy="48" r="24" className="fill-white dark:fill-slate-900 stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" />
              <circle cx="94" cy="48" r="24" className="fill-white dark:fill-slate-900 stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" />
              <circle cx="56" cy="48" r="24" fill="none" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" />
              <text x="48" y="52" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-serif font-semibold">A</text>
              <text x="102" y="52" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-serif font-semibold">B</text>
            </svg>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300 mt-0.5">(A ∪ B)̄ = Ā ∩ B̄</span>
          </div>
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 150 94" className="w-full h-auto select-none" role="img" aria-label="Complemento de la intersección">
              <defs>
                <clipPath id="fc-dm-clip-a">
                  <circle cx="56" cy="48" r="24" />
                </clipPath>
              </defs>
              <rect x="6" y="6" width="138" height="82" rx="8" className="fill-sky-100/90 dark:fill-sky-900/45 stroke-sky-500/80" strokeWidth="1.4" />
              <circle cx="94" cy="48" r="24" clipPath="url(#fc-dm-clip-a)" className="fill-white dark:fill-slate-900" />
              <circle cx="56" cy="48" r="24" fill="none" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" />
              <circle cx="94" cy="48" r="24" fill="none" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" />
              <text x="46" y="52" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-serif font-semibold">A</text>
              <text x="104" y="52" textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[11px] font-serif font-semibold">B</text>
            </svg>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300 mt-0.5">(A ∩ B)̄ = Ā ∪ B̄</span>
          </div>
        </div>
      );

    case 'tabla-condicional':
      return (
        <div className="w-full max-w-[230px] mx-auto text-xs font-mono">
          <div className="grid grid-cols-3 text-center font-semibold text-slate-500 dark:text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-700">
            <span>p</span>
            <span>q</span>
            <span>p → q</span>
          </div>
          {[
            ['V', 'V', 'V', false],
            ['V', 'F', 'F', true],
            ['F', 'V', 'V', false],
            ['F', 'F', 'V', false],
          ].map(([p, q, res, highlight], idx) => (
            <div
              key={idx}
              className={`grid grid-cols-3 text-center py-1 rounded ${
                highlight
                  ? 'bg-rose-100/90 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold'
                  : 'text-slate-700 dark:text-slate-300'
              }`}
            >
              <span>{p}</span>
              <span>{q}</span>
              <span>{res}</span>
            </div>
          ))}
        </div>
      );

    case 'tabla-bicondicional':
      return (
        <div className="w-full max-w-[230px] mx-auto text-xs font-mono">
          <div className="grid grid-cols-3 text-center font-semibold text-slate-500 dark:text-slate-400 pb-1 border-b border-slate-200 dark:border-slate-700">
            <span>p</span>
            <span>q</span>
            <span>p ↔ q</span>
          </div>
          {[
            ['V', 'V', 'V', true],
            ['V', 'F', 'F', false],
            ['F', 'V', 'F', false],
            ['F', 'F', 'V', true],
          ].map(([p, q, res, highlight], idx) => (
            <div
              key={idx}
              className={`grid grid-cols-3 text-center py-1 rounded ${
                highlight
                  ? 'bg-emerald-100/90 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-bold'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <span>{p}</span>
              <span>{q}</span>
              <span>{res}</span>
            </div>
          ))}
        </div>
      );

    case 'induccion-domino':
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 300 100" className="w-full max-w-[290px] h-auto select-none" role="img" aria-label="Efecto dominó del principio de inducción matemática">
            <defs>
              <marker id="fc-ind-arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" className="fill-sky-600 dark:fill-sky-400" />
              </marker>
            </defs>
            {/* Base */}
            <line x1="16" y1="84" x2="284" y2="84" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
            {/* Fichas inclinadas */}
            <g transform="rotate(24 54 84)">
              <rect x="44" y="34" width="16" height="50" rx="3" className="fill-amber-200 dark:fill-amber-900/60 stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.6" />
            </g>
            <g transform="rotate(16 106 84)">
              <rect x="96" y="34" width="16" height="50" rx="3" className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" />
            </g>
            <g transform="rotate(10 156 84)">
              <rect x="146" y="34" width="16" height="50" rx="3" className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" />
            </g>
            <text x="198" y="64" textAnchor="middle" className="fill-slate-400 dark:fill-slate-500 text-sm font-mono">···</text>
            <g transform="rotate(12 232 84)">
              <rect x="222" y="34" width="16" height="50" rx="3" className="fill-emerald-100 dark:fill-emerald-900/50 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" />
            </g>
            <rect x="262" y="34" width="16" height="50" rx="3" className="fill-emerald-100 dark:fill-emerald-900/50 stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" />
            {/* Flecha empuje */}
            <path d="M 18 42 Q 32 34 44 42" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" markerEnd="url(#fc-ind-arr)" />
            {/* Etiquetas */}
            <text x="52" y="20" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-semibold">Base S(1)</text>
            <text x="106" y="20" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">S(2)</text>
            <text x="156" y="20" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono">S(3)</text>
            <text x="248" y="20" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono font-semibold">S(n) → S(n+1)</text>
          </svg>
        </div>
      );

    case 'secuencias-monotonia':
      return (
        <div className="grid grid-cols-2 gap-3 w-full max-w-[330px] mx-auto">
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 140 82" className="w-full h-auto select-none" role="img" aria-label="Secuencia estrictamente creciente">
              <line x1="16" y1="68" x2="128" y2="68" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
              <polyline points="26,58 56,44 86,30 116,16" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.8" />
              {[
                [26, 58],
                [56, 44],
                [86, 30],
                [116, 16],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3.2" className="fill-sky-600 dark:fill-sky-400" />
              ))}
            </svg>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300">Creciente (sᵢ &lt; sⱼ)</span>
          </div>
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 140 82" className="w-full h-auto select-none" role="img" aria-label="Secuencia no decreciente">
              <line x1="16" y1="68" x2="128" y2="68" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.2" />
              <polyline points="26,58 56,40 86,40 116,20" fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.8" />
              {[
                [26, 58],
                [56, 40],
                [86, 40],
                [116, 20],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="3.2" className="fill-emerald-600 dark:fill-emerald-400" />
              ))}
              <text x="71" y="33" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-mono">=</text>
            </svg>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300">No decreciente (sᵢ ≤ sⱼ)</span>
          </div>
        </div>
      );

    case 'relaciones-propiedades':
      return (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
          {/* Reflexiva */}
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 80 62" className="w-16 h-auto select-none" role="img" aria-label="Reflexiva">
              <defs>
                <marker id="fc-rel-arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <polygon points="0 0, 6 3, 0 6" className="fill-sky-600 dark:fill-sky-400" />
                </marker>
              </defs>
              <path d="M 35 38 C 20 10, 60 10, 45 38" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" markerEnd="url(#fc-rel-arr)" />
              <circle cx="40" cy="42" r="4" className="fill-slate-800 dark:fill-sky-300" />
              <text x="40" y="57" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-serif italic">x</text>
            </svg>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Reflexiva</span>
          </div>
          {/* Simétrica */}
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 80 62" className="w-16 h-auto select-none" role="img" aria-label="Simétrica">
              <path d="M 22 27 Q 40 16 56 27" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" markerEnd="url(#fc-rel-arr)" />
              <path d="M 58 37 Q 40 48 24 37" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" markerEnd="url(#fc-rel-arr)" />
              <circle cx="18" cy="32" r="4" className="fill-slate-800 dark:fill-sky-300" />
              <circle cx="62" cy="32" r="4" className="fill-slate-800 dark:fill-sky-300" />
              <text x="18" y="51" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-serif italic">x</text>
              <text x="62" y="51" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-serif italic">y</text>
            </svg>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Simétrica</span>
          </div>
          {/* Antisimétrica */}
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 80 62" className="w-16 h-auto select-none" role="img" aria-label="Antisimétrica">
              <line x1="23" y1="32" x2="54" y2="32" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" markerEnd="url(#fc-rel-arr)" />
              <path d="M 56 40 Q 40 50 24 40" fill="none" className="stroke-rose-500/70" strokeWidth="1.3" strokeDasharray="3 2" />
              <text x="40" y="55" textAnchor="middle" className="fill-rose-600 dark:fill-rose-400 text-[9px] font-bold">✕ vuelta</text>
              <circle cx="18" cy="32" r="4" className="fill-slate-800 dark:fill-sky-300" />
              <circle cx="62" cy="32" r="4" className="fill-slate-800 dark:fill-sky-300" />
            </svg>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Antisimétrica</span>
          </div>
          {/* Transitiva */}
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 84 62" className="w-16 h-auto select-none" role="img" aria-label="Transitiva">
              <line x1="16" y1="44" x2="38" y2="18" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.5" markerEnd="url(#fc-rel-arr)" />
              <line x1="45" y1="18" x2="66" y2="43" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.5" markerEnd="url(#fc-rel-arr)" />
              <line x1="20" y1="46" x2="62" y2="46" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.6" strokeDasharray="3 2" markerEnd="url(#fc-rel-arr)" />
              <circle cx="14" cy="46" r="3.5" className="fill-slate-800 dark:fill-sky-300" />
              <circle cx="42" cy="14" r="3.5" className="fill-slate-800 dark:fill-sky-300" />
              <circle cx="70" cy="46" r="3.5" className="fill-slate-800 dark:fill-sky-300" />
            </svg>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Transitiva</span>
          </div>
        </div>
      );

    case 'equivalencia-particion':
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 260 92" className="w-full max-w-[250px] h-auto select-none" role="img" aria-label="Partición del conjunto X en clases de equivalencia disjuntas">
            <rect x="14" y="14" width="232" height="66" rx="14" className="fill-slate-50 dark:fill-slate-800/70 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" />
            <path d="M 92 14 Q 84 48 96 80" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" strokeDasharray="4 3" />
            <path d="M 168 14 Q 176 48 164 80" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="52" y="51" textAnchor="middle" className="fill-sky-800 dark:fill-sky-300 text-xs font-mono font-semibold">[a]</text>
            <text x="130" y="51" textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-300 text-xs font-mono font-semibold">[b]</text>
            <text x="208" y="51" textAnchor="middle" className="fill-indigo-800 dark:fill-indigo-300 text-xs font-mono font-semibold">[c]</text>
            <text x="24" y="10" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-serif font-semibold">X = [a] ⊔ [b] ⊔ [c]</text>
          </svg>
        </div>
      );

    case 'combinatoria-arbol':
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 340 132" className="w-full max-w-[330px] h-auto select-none" role="img" aria-label="Árbol de decisión de fórmulas combinatorias">
            {/* Ramas */}
            <g className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="1.4" fill="none">
              <path d="M 170 22 L 76 48" />
              <path d="M 170 22 L 246 48" />
              <path d="M 76 68 L 40 100" />
              <path d="M 76 68 L 112 100" />
              <path d="M 246 68 L 194 100" />
              <path d="M 246 68 L 298 100" />
            </g>
            {/* Raíz */}
            <rect x="120" y="4" width="100" height="20" rx="5" className="fill-slate-900 dark:fill-sky-700" />
            <text x="170" y="17.5" textAnchor="middle" className="fill-white text-[10px] font-semibold">¿Entran todos?</text>
            {/* Nivel 2 */}
            <rect x="34" y="46" width="84" height="22" rx="5" className="fill-amber-100 dark:fill-amber-950/70 stroke-amber-400/80" />
            <text x="76" y="60.5" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[10px] font-semibold">Sí · ¿Rep.?</text>
            <rect x="196" y="46" width="100" height="22" rx="5" className="fill-sky-100 dark:fill-sky-950/70 stroke-sky-400/80" />
            <text x="246" y="60.5" textAnchor="middle" className="fill-sky-900 dark:fill-sky-200 text-[10px] font-semibold">No · ¿Orden?</text>
            {/* Hojas */}
            <rect x="10" y="98" width="60" height="26" rx="5" className="fill-white dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600" />
            <text x="40" y="109" textAnchor="middle" className="fill-slate-400 text-[8px]">No rep</text>
            <text x="40" y="120" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[10px] font-mono font-bold">P(n)</text>

            <rect x="82" y="98" width="60" height="26" rx="5" className="fill-white dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-600" />
            <text x="112" y="109" textAnchor="middle" className="fill-slate-400 text-[8px]">Sí rep</text>
            <text x="112" y="120" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[10px] font-mono font-bold">PR</text>

            <rect x="158" y="98" width="72" height="26" rx="5" className="fill-white dark:fill-slate-800 stroke-sky-300 dark:stroke-sky-700" />
            <text x="194" y="109" textAnchor="middle" className="fill-sky-600 dark:fill-sky-400 text-[8px]">Sí orden</text>
            <text x="194" y="120" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[10px] font-mono font-bold">V / VR</text>

            <rect x="262" y="98" width="72" height="26" rx="5" className="fill-white dark:fill-slate-800 stroke-emerald-300 dark:stroke-emerald-700" />
            <text x="298" y="109" textAnchor="middle" className="fill-emerald-600 dark:fill-emerald-400 text-[8px]">No orden</text>
            <text x="298" y="120" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[10px] font-mono font-bold">C / CR</text>
          </svg>
        </div>
      );

    case 'grafo-vs-digrafo':
      return (
        <div className="grid grid-cols-2 gap-3 w-full max-w-[320px] mx-auto">
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 130 84" className="w-full h-auto select-none" role="img" aria-label="Grafo no dirigido">
              <g className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.8">
                <line x1="26" y1="42" x2="96" y2="18" />
                <line x1="26" y1="42" x2="96" y2="66" />
                <line x1="96" y1="18" x2="96" y2="66" />
              </g>
              {[[26, 42], [96, 18], [96, 66]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="4.5" className="fill-slate-900 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
              ))}
            </svg>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Grafo (sin dirección)</span>
          </div>
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 130 84" className="w-full h-auto select-none" role="img" aria-label="Digrafo dirigido">
              <defs>
                <marker id="fc-dg-arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <polygon points="0 0, 6 3, 0 6" className="fill-sky-600 dark:fill-sky-400" />
                </marker>
              </defs>
              <g className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.7" fill="none">
                <line x1="30" y1="40" x2="90" y2="20" markerEnd="url(#fc-dg-arr)" />
                <line x1="96" y1="24" x2="96" y2="59" markerEnd="url(#fc-dg-arr)" />
                <line x1="90" y1="64" x2="32" y2="44" markerEnd="url(#fc-dg-arr)" />
              </g>
              {[[26, 42], [96, 18], [96, 66]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="4.5" className="fill-slate-900 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
              ))}
            </svg>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Digrafo (con flechas)</span>
          </div>
        </div>
      );

    case 'grafo-kn-kmn':
      return (
        <div className="grid grid-cols-2 gap-3 w-full max-w-[320px] mx-auto">
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 90" className="w-28 h-auto select-none" role="img" aria-label="Grafo completo K4">
              <g className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6">
                <line x1="28" y1="18" x2="92" y2="18" />
                <line x1="92" y1="18" x2="92" y2="72" />
                <line x1="92" y1="72" x2="28" y2="72" />
                <line x1="28" y1="72" x2="28" y2="18" />
                <line x1="28" y1="18" x2="92" y2="72" />
                <line x1="92" y1="18" x2="28" y2="72" />
              </g>
              {[[28, 18], [92, 18], [92, 72], [28, 72]].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="4.2" className="fill-slate-900 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.4" />
              ))}
            </svg>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300">K₄ (6 aristas)</span>
          </div>
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 90" className="w-28 h-auto select-none" role="img" aria-label="Grafo bipartito completo K2,3">
              <g className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.5">
                {[28, 62].map((y1) =>
                  [16, 45, 74].map((y2) => (
                    <line key={`${y1}-${y2}`} x1="28" y1={y1} x2="92" y2={y2} />
                  ))
                )}
              </g>
              {[28, 62].map((y, i) => (
                <circle key={`l-${i}`} cx="28" cy={y} r="4.2" className="fill-sky-700 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.4" />
              ))}
              {[16, 45, 74].map((y, i) => (
                <circle key={`r-${i}`} cx="92" cy={y} r="4.2" className="fill-emerald-700 dark:fill-emerald-300 stroke-white dark:stroke-slate-900" strokeWidth="1.4" />
              ))}
            </svg>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300">K₂,₃ (2·3 = 6 aristas)</span>
          </div>
        </div>
      );

    case 'grafo-grado-bucle':
      return (
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 220 94" className="w-full max-w-[220px] h-auto select-none" role="img" aria-label="Vértice con 2 aristas y 1 bucle sumando grado 4">
            <path d="M 102 48 C 122 6, 174 22, 108 54" fill="none" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" />
            <line x1="34" y1="24" x2="104" y2="52" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.8" />
            <line x1="34" y1="78" x2="104" y2="52" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.8" />
            <circle cx="34" cy="24" r="4" className="fill-slate-500 dark:fill-slate-400" />
            <circle cx="34" cy="78" r="4" className="fill-slate-500 dark:fill-slate-400" />
            <circle cx="104" cy="52" r="5.2" className="fill-slate-900 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
            <text x="104" y="72" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-xs font-serif italic font-semibold">v</text>
            <text x="166" y="34" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono font-semibold">bucle (+2)</text>
            <text x="64" y="28" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono">+1</text>
            <text x="64" y="76" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[10px] font-mono">+1</text>
          </svg>
          <span className="text-[11px] font-mono text-slate-600 dark:text-slate-300">δ(v) = 1 + 1 + 2 = 4</span>
        </div>
      );

    case 'grafo-euler':
      return (
        <div className="grid grid-cols-2 gap-3 w-full max-w-[330px] mx-auto">
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 84" className="w-28 h-auto select-none" role="img" aria-label="Ciclo euleriano: todos los vértices con grado par">
              <g className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.7" fill="none">
                <polygon points="60,12 100,42 60,72 20,42" />
              </g>
              {[[60, 12], [100, 42], [60, 72], [20, 42]].map(([x, y], i) => (
                <g key={i}>
                  <circle cx={x} cy={y} r="4.2" className="fill-emerald-700 dark:fill-emerald-300 stroke-white dark:stroke-slate-900" strokeWidth="1.4" />
                </g>
              ))}
              <text x="60" y="45" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-mono">todos δ=2</text>
            </svg>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Ciclo euleriano (0 impares)</span>
          </div>
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 84" className="w-28 h-auto select-none" role="img" aria-label="Camino euleriano: exactamente dos vértices impares">
              <g className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.7" fill="none">
                <polygon points="60,14 96,42 60,70 24,42" />
                <line x1="24" y1="42" x2="96" y2="42" />
              </g>
              {[[60, 14], [60, 70]].map(([x, y], i) => (
                <circle key={`e-${i}`} cx={x} cy={y} r="4" className="fill-slate-700 dark:fill-slate-300 stroke-white dark:stroke-slate-900" strokeWidth="1.4" />
              ))}
              {[[24, 42], [96, 42]].map(([x, y], i) => (
                <circle key={`o-${i}`} cx={x} cy={y} r="4.8" className="fill-amber-500 stroke-white dark:stroke-slate-900" strokeWidth="1.4" />
              ))}
              <text x="12" y="45" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9px] font-mono font-bold">3</text>
              <text x="108" y="45" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9px] font-mono font-bold">3</text>
            </svg>
            <span className="text-[10px] font-medium text-slate-600 dark:text-slate-300">Camino abierto (2 impares)</span>
          </div>
        </div>
      );

    case 'grafo-k5-k33':
      return (
        <div className="grid grid-cols-2 gap-3 w-full max-w-[320px] mx-auto">
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 96" className="w-28 h-auto select-none" role="img" aria-label="Grafo no plano K5">
              {(() => {
                const pts = [
                  [60, 12],
                  [102, 40],
                  [86, 84],
                  [34, 84],
                  [18, 40],
                ];
                const edges: Array<[number, number]> = [];
                for (let i = 0; i < pts.length; i++) {
                  for (let j = i + 1; j < pts.length; j++) {
                    edges.push([i, j]);
                  }
                }
                return (
                  <>
                    <g className="stroke-rose-600/85 dark:stroke-rose-400/85" strokeWidth="1.3">
                      {edges.map(([i, j]) => (
                        <line key={`${i}-${j}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} />
                      ))}
                    </g>
                    {pts.map(([x, y], i) => (
                      <circle key={i} cx={x} cy={y} r="3.8" className="fill-slate-900 dark:fill-rose-300 stroke-white dark:stroke-slate-900" strokeWidth="1.3" />
                    ))}
                  </>
                );
              })()}
            </svg>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300">K₅ (no plano)</span>
          </div>
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 96" className="w-28 h-auto select-none" role="img" aria-label="Grafo no plano K3,3">
              <g className="stroke-rose-600/85 dark:stroke-rose-400/85" strokeWidth="1.3">
                {[20, 60, 100].map((x1) =>
                  [20, 60, 100].map((x2) => (
                    <line key={`${x1}-${x2}`} x1={x1} y1="20" x2={x2} y2="76" />
                  ))
                )}
              </g>
              {[20, 60, 100].map((x, i) => (
                <circle key={`t-${i}`} cx={x} cy="20" r="3.8" className="fill-sky-700 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.3" />
              ))}
              {[20, 60, 100].map((x, i) => (
                <circle key={`b-${i}`} cx={x} cy="76" r="3.8" className="fill-rose-700 dark:fill-rose-300 stroke-white dark:stroke-slate-900" strokeWidth="1.3" />
              ))}
            </svg>
            <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300">K₃,₃ (no plano)</span>
          </div>
        </div>
      );

    case 'grafo-matriz-adyacencia':
      return (
        <div className="space-y-2.5 w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            {/* Grafo de ejemplo con bucle y aristas paralelas */}
            <div className="flex flex-col items-center">
              <svg
                viewBox="0 0 180 120"
                className="w-full max-w-[180px] h-auto select-none"
                role="img"
                aria-label="Grafo de ejemplo con vértices v1, v2, v3, un bucle en v1, una arista v1-v2 y dos aristas paralelas v2-v3"
              >
                {/* Bucle en v1 (+2) */}
                <path
                  d="M 46 36 C 22 6, 74 6, 54 36"
                  fill="none"
                  className="stroke-amber-600 dark:stroke-amber-400"
                  strokeWidth="2"
                />
                {/* Arista simple v1 - v2 */}
                <line
                  x1="50"
                  y1="42"
                  x2="132"
                  y2="42"
                  className="stroke-sky-600 dark:stroke-sky-400"
                  strokeWidth="2"
                />
                {/* Aristas paralelas v2 - v3 */}
                <path
                  d="M 132 42 Q 112 72 90 96"
                  fill="none"
                  className="stroke-emerald-600 dark:stroke-emerald-400"
                  strokeWidth="1.9"
                />
                <path
                  d="M 132 42 Q 128 80 90 96"
                  fill="none"
                  className="stroke-emerald-600 dark:stroke-emerald-400"
                  strokeWidth="1.9"
                />

                {/* Vértices */}
                <circle cx="50" cy="42" r="5" className="fill-slate-900 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
                <circle cx="132" cy="42" r="5" className="fill-slate-900 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />
                <circle cx="90" cy="96" r="5" className="fill-slate-900 dark:fill-sky-300 stroke-white dark:stroke-slate-900" strokeWidth="1.5" />

                {/* Etiquetas de vértices */}
                <text x="35" y="54" textAnchor="end" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-serif italic font-semibold">
                  v<tspan dy="2" fontSize="8" fontStyle="normal">1</tspan>
                </text>
                <text x="144" y="46" textAnchor="start" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-serif italic font-semibold">
                  v<tspan dy="2" fontSize="8" fontStyle="normal">2</tspan>
                </text>
                <text x="90" y="114" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-serif italic font-semibold">
                  v<tspan dy="2" fontSize="8" fontStyle="normal">3</tspan>
                </text>

                {/* Anotaciones */}
                <text x="48" y="10" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[9px] font-mono font-semibold">bucle (+2)</text>
                <text x="91" y="36" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[9px] font-mono font-semibold">1</text>
                <text x="131" y="84" textAnchor="start" className="fill-emerald-700 dark:fill-emerald-300 text-[9px] font-mono font-semibold">2 paralelas</text>
              </svg>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Grafo G (3 vértices, 4 aristas)
              </span>
            </div>

            {/* Tabla de matriz de adyacencia A */}
            <div className="flex flex-col items-center">
              <table className="border-collapse text-xs font-mono" aria-label="Matriz de adyacencia A del grafo de ejemplo">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400">
                    <th className="px-2 py-1 text-[10px] font-semibold">A</th>
                    <th className="px-2.5 py-1 text-[10px] font-semibold">v₁</th>
                    <th className="px-2.5 py-1 text-[10px] font-semibold">v₂</th>
                    <th className="px-2.5 py-1 text-[10px] font-semibold">v₃</th>
                    <th className="px-2 py-1 text-[10px] font-semibold border-l border-slate-200 dark:border-slate-700 text-sky-700 dark:text-sky-400">δ</th>
                  </tr>
                </thead>
                <tbody className="text-slate-800 dark:text-slate-100">
                  <tr className="border-t border-slate-200 dark:border-slate-700">
                    <th className="px-2 py-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">v₁</th>
                    <td className="px-2.5 py-1 text-center font-bold bg-amber-100/85 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">2</td>
                    <td className="px-2.5 py-1 text-center text-sky-700 dark:text-sky-300 font-semibold">1</td>
                    <td className="px-2.5 py-1 text-center text-slate-400 dark:text-slate-500">0</td>
                    <td className="px-2 py-1 text-center border-l border-slate-200 dark:border-slate-700 font-semibold text-sky-700 dark:text-sky-400">3</td>
                  </tr>
                  <tr className="border-t border-slate-200 dark:border-slate-700">
                    <th className="px-2 py-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">v₂</th>
                    <td className="px-2.5 py-1 text-center text-sky-700 dark:text-sky-300 font-semibold">1</td>
                    <td className="px-2.5 py-1 text-center text-slate-400 dark:text-slate-500">0</td>
                    <td className="px-2.5 py-1 text-center font-bold bg-emerald-100/85 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">2</td>
                    <td className="px-2 py-1 text-center border-l border-slate-200 dark:border-slate-700 font-semibold text-sky-700 dark:text-sky-400">3</td>
                  </tr>
                  <tr className="border-t border-slate-200 dark:border-slate-700">
                    <th className="px-2 py-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">v₃</th>
                    <td className="px-2.5 py-1 text-center text-slate-400 dark:text-slate-500">0</td>
                    <td className="px-2.5 py-1 text-center font-bold bg-emerald-100/85 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">2</td>
                    <td className="px-2.5 py-1 text-center text-slate-400 dark:text-slate-500">0</td>
                    <td className="px-2 py-1 text-center border-l border-slate-200 dark:border-slate-700 font-semibold text-sky-700 dark:text-sky-400">2</td>
                  </tr>
                </tbody>
              </table>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 text-center">
                Suma de fila = grado δ(vᵢ)
              </span>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 text-center">
            <span className="text-amber-700 dark:text-amber-300 font-semibold">Ámbar:</span> bucle cuenta 2 en diagonal ·{' '}
            <span className="text-emerald-700 dark:text-emerald-300 font-semibold">Verde:</span> 2 aristas paralelas
          </p>
        </div>
      );
  }
};
