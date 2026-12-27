import React, { useState } from 'react';
import { MathText } from './MathText';

// ============================================================================
// 1. DIAGRAMA DE MAPEO DE FUNCIONES (Diapositiva 11)
// ============================================================================

type TipoFuncionKey = 'biyectiva' | 'inyectiva' | 'sobreyectiva' | 'ninguna';

interface MapeoConfig {
  key: TipoFuncionKey;
  titulo: string;
  subtitulo: string;
  etiquetaFila: string;
  etiquetaColumna: string;
  xItems: string[];
  yItems: string[];
  flechas: Array<{ from: number; to: number }>;
  colorFlecha: string;
  explicacion: string;
}

const MAPEOS: MapeoConfig[] = [
  {
    key: 'biyectiva',
    titulo: 'Biyectiva',
    subtitulo: 'Uno a uno y sobreyectiva',
    etiquetaFila: 'Inyectiva',
    etiquetaColumna: 'Sobreyectiva',
    xItems: ['1', '2', '3', '4'],
    yItems: ['D', 'B', 'C', 'A'],
    flechas: [
      { from: 0, to: 0 },
      { from: 1, to: 1 },
      { from: 2, to: 2 },
      { from: 3, to: 3 },
    ],
    colorFlecha: '#0284c7',
    explicacion: 'Cada elemento de X mapea a un único elemento distinto de Y y todos los elementos de Y reciben exactamente una flecha. Existe inversa f⁻¹.',
  },
  {
    key: 'inyectiva',
    titulo: 'Inyectiva solamente',
    subtitulo: 'Uno a uno, no sobreyectiva',
    etiquetaFila: 'Inyectiva',
    etiquetaColumna: 'No sobreyectiva',
    xItems: ['1', '2', '3'],
    yItems: ['D', 'B', 'C', 'A'],
    flechas: [
      { from: 0, to: 0 },
      { from: 1, to: 1 },
      { from: 2, to: 3 },
    ],
    colorFlecha: '#059669',
    explicacion: 'No hay dos elementos de X que apunten al mismo elemento de Y, pero C ∈ Y queda sin preimagen (sobran elementos en Y).',
  },
  {
    key: 'sobreyectiva',
    titulo: 'Sobreyectiva solamente',
    subtitulo: 'Sobre, no inyectiva',
    etiquetaFila: 'No inyectiva',
    etiquetaColumna: 'Sobreyectiva',
    xItems: ['1', '2', '3', '4'],
    yItems: ['a', 'b', 'c'],
    flechas: [
      { from: 0, to: 0 },
      { from: 1, to: 1 },
      { from: 2, to: 2 },
      { from: 3, to: 2 },
    ],
    colorFlecha: '#d97706',
    explicacion: 'Todos los elementos de Y (a, b y c) son alcanzados, pero tanto 3 como 4 mapean a c (no es uno a uno).',
  },
  {
    key: 'ninguna',
    titulo: 'Ni inyectiva ni sobreyectiva',
    subtitulo: 'Repite imagen y deja libres',
    etiquetaFila: 'No inyectiva',
    etiquetaColumna: 'No sobreyectiva',
    xItems: ['1', '2', '3'],
    yItems: ['a', 'b', 'c', 'd'],
    flechas: [
      { from: 0, to: 0 },
      { from: 1, to: 0 },
      { from: 2, to: 2 },
    ],
    colorFlecha: '#dc2626',
    explicacion: '1 y 2 comparten la misma imagen a (no inyectiva), mientras que b y d en Y no tienen preimagen (no sobreyectiva).',
  },
];

export const FunctionMappingDiagram: React.FC = () => {
  const [activo, setActivo] = useState<TipoFuncionKey | 'todos'>('todos');

  const visibles = activo === 'todos' ? MAPEOS : MAPEOS.filter((m) => m.key === activo);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
        {[
          { id: 'todos' as const, label: 'Ver los 4 tipos' },
          { id: 'biyectiva' as const, label: 'Biyectiva' },
          { id: 'inyectiva' as const, label: 'Inyectiva' },
          { id: 'sobreyectiva' as const, label: 'Sobreyectiva' },
          { id: 'ninguna' as const, label: 'Ninguna' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActivo(tab.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activo === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className={`grid gap-4 ${visibles.length === 1 ? 'grid-cols-1 max-w-xl' : 'grid-cols-1 md:grid-cols-2'}`}>
        {visibles.map((m) => {
          const ySpacingX = 136 / (m.xItems.length + 1);
          const ySpacingY = 136 / (m.yItems.length + 1);
          const markerId = `arrow-${m.key}`;
          return (
            <div
              key={m.key}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4"
            >
              <div className="flex items-baseline justify-between gap-2 mb-1">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {m.titulo}
                </h4>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {m.etiquetaFila} · {m.etiquetaColumna}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{m.subtitulo}</p>

              <svg
                viewBox="0 0 280 176"
                className="w-full h-44 select-none"
                role="img"
                aria-label={`Diagrama de mapeo: ${m.titulo}`}
              >
                <defs>
                  <marker
                    id={markerId}
                    markerWidth="8"
                    markerHeight="8"
                    refX="7"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 8 3.5, 0 7" fill={m.colorFlecha} />
                  </marker>
                </defs>

                {/* Etiquetas X e Y */}
                <text
                  x="76"
                  y="18"
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-200 text-xs font-semibold"
                >
                  X
                </text>
                <text
                  x="204"
                  y="18"
                  textAnchor="middle"
                  className="fill-slate-800 dark:fill-slate-200 text-xs font-semibold"
                >
                  Y
                </text>

                {/* Óvalos X e Y */}
                <ellipse
                  cx="76"
                  cy="96"
                  rx="42"
                  ry="68"
                  className="fill-slate-50 dark:fill-slate-800/70 stroke-slate-300 dark:stroke-slate-600"
                  strokeWidth="1.5"
                />
                <ellipse
                  cx="204"
                  cy="96"
                  rx="42"
                  ry="68"
                  className="fill-slate-50 dark:fill-slate-800/70 stroke-slate-300 dark:stroke-slate-600"
                  strokeWidth="1.5"
                />

                {/* Flechas */}
                {m.flechas.map((fl, idx) => {
                  const y1 = 28 + ySpacingX * (fl.from + 1);
                  const y2 = 28 + ySpacingY * (fl.to + 1);
                  return (
                    <line
                      key={idx}
                      x1="92"
                      y1={y1}
                      x2="186"
                      y2={y2}
                      stroke={m.colorFlecha}
                      strokeWidth="2"
                      markerEnd={`url(#${markerId})`}
                    />
                  );
                })}

                {/* Elementos de X */}
                {m.xItems.map((item, idx) => {
                  const cy = 28 + ySpacingX * (idx + 1);
                  return (
                    <g key={`x-${item}`}>
                      <circle cx="88" cy={cy} r="3" fill={m.colorFlecha} />
                      <text
                        x="72"
                        y={cy + 4}
                        textAnchor="end"
                        className="fill-slate-800 dark:fill-slate-100 text-sm font-mono font-medium"
                      >
                        {item}
                      </text>
                    </g>
                  );
                })}

                {/* Elementos de Y */}
                {m.yItems.map((item, idx) => {
                  const cy = 28 + ySpacingY * (idx + 1);
                  const recibido = m.flechas.some((f) => f.to === idx);
                  return (
                    <g key={`y-${item}`}>
                      <circle
                        cx="192"
                        cy={cy}
                        r="3"
                        fill={recibido ? m.colorFlecha : 'none'}
                        stroke={recibido ? m.colorFlecha : '#94a3b8'}
                        strokeWidth="1.5"
                      />
                      <text
                        x="208"
                        y={cy + 4}
                        textAnchor="start"
                        className={`text-sm font-mono font-medium ${
                          recibido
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

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {m.explicacion}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================================================================
// 2. DIAGRAMA DE VENN DE DOS CONJUNTOS (Diapositiva 18)
// ============================================================================

type OperacionVenn2 = 'union' | 'interseccion' | 'diffAB' | 'diffBA' | 'compA';

const OPS_VENN2: Array<{
  id: OperacionVenn2;
  etiqueta: string;
  formula: string;
  descripcion: string;
}> = [
  {
    id: 'union',
    etiqueta: 'A ∪ B',
    formula: '$A \\cup B = \\{x \\mid x \\in A \\text{ o } x \\in B\\}$',
    descripcion: 'Todos los elementos que pertenecen a A, a B o a ambos.',
  },
  {
    id: 'interseccion',
    etiqueta: 'A ∩ B',
    formula: '$A \\cap B = \\{x \\mid x \\in A \\text{ y } x \\in B\\}$',
    descripcion: 'Sólo los elementos comunes que están tanto en A como en B.',
  },
  {
    id: 'diffAB',
    etiqueta: 'A − B',
    formula: '$A - B = \\{x \\mid x \\in A \\text{ y } x \\notin B\\}$',
    descripcion: 'Elementos que están en A pero no pertenecen a B.',
  },
  {
    id: 'diffBA',
    etiqueta: 'B − A',
    formula: '$B - A = \\{x \\mid x \\in B \\text{ y } x \\notin A\\}$',
    descripcion: 'Elementos que están en B pero no pertenecen a A.',
  },
  {
    id: 'compA',
    etiqueta: 'Ā (U − A)',
    formula: '$\\overline{A} = U - A$',
    descripcion: 'Todo lo que pertenece al conjunto universal U fuera de A.',
  },
];

export const VennTwoSetsDiagram: React.FC = () => {
  const [op, setOp] = useState<OperacionVenn2>('interseccion');
  const actual = OPS_VENN2.find((o) => o.id === op)!;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
        {OPS_VENN2.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setOp(item.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              op === item.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {item.etiqueta}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4">
        <div className="md:col-span-7">
          <svg
            viewBox="0 0 360 210"
            className="w-full max-w-md mx-auto h-auto select-none"
            role="img"
            aria-label={`Diagrama de Venn de dos conjuntos: ${actual.etiqueta}`}
          >
            <defs>
              <clipPath id="clip-a">
                <circle cx="140" cy="108" r="66" />
              </clipPath>
              <clipPath id="clip-b">
                <circle cx="220" cy="108" r="66" />
              </clipPath>
              <mask id="mask-not-a">
                <rect x="0" y="0" width="360" height="210" fill="white" />
                <circle cx="140" cy="108" r="66" fill="black" />
              </mask>
              <mask id="mask-not-b">
                <rect x="0" y="0" width="360" height="210" fill="white" />
                <circle cx="220" cy="108" r="66" fill="black" />
              </mask>
            </defs>

            {/* Universo U */}
            <rect
              x="12"
              y="12"
              width="336"
              height="186"
              rx="10"
              className={
                op === 'compA'
                  ? 'fill-sky-500/20 stroke-slate-300 dark:stroke-slate-700'
                  : 'fill-slate-50 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700'
              }
              mask={op === 'compA' ? 'url(#mask-not-a)' : undefined}
              strokeWidth="1.5"
            />
            {op === 'compA' && (
              <rect
                x="12"
                y="12"
                width="336"
                height="186"
                rx="10"
                fill="none"
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.5"
              />
            )}
            <text x="26" y="34" className="fill-slate-500 dark:fill-slate-400 text-xs font-semibold font-mono">
              U
            </text>

            {/* Base circles */}
            <circle
              cx="140"
              cy="108"
              r="66"
              className="fill-white/70 dark:fill-slate-800/40"
            />
            <circle
              cx="220"
              cy="108"
              r="66"
              className="fill-white/70 dark:fill-slate-800/40"
            />

            {/* Highlighted regions */}
            {op === 'union' && (
              <>
                <circle cx="140" cy="108" r="66" className="fill-sky-500/30" />
                <circle cx="220" cy="108" r="66" className="fill-sky-500/30" />
              </>
            )}
            {op === 'interseccion' && (
              <circle
                cx="220"
                cy="108"
                r="66"
                clipPath="url(#clip-a)"
                className="fill-sky-500/45"
              />
            )}
            {op === 'diffAB' && (
              <circle
                cx="140"
                cy="108"
                r="66"
                mask="url(#mask-not-b)"
                className="fill-sky-500/40"
              />
            )}
            {op === 'diffBA' && (
              <circle
                cx="220"
                cy="108"
                r="66"
                mask="url(#mask-not-a)"
                className="fill-sky-500/40"
              />
            )}

            {/* Strokes */}
            <circle
              cx="140"
              cy="108"
              r="66"
              fill="none"
              className="stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="2"
            />
            <circle
              cx="220"
              cy="108"
              r="66"
              fill="none"
              className="stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth="2"
            />

            {/* Labels */}
            <text
              x="112"
              y="113"
              textAnchor="middle"
              className="fill-slate-900 dark:fill-slate-100 text-base font-semibold"
            >
              A
            </text>
            <text
              x="248"
              y="113"
              textAnchor="middle"
              className="fill-slate-900 dark:fill-slate-100 text-base font-semibold"
            >
              B
            </text>
            <text
              x="180"
              y="112"
              textAnchor="middle"
              className="fill-slate-800 dark:fill-slate-100 text-xs font-mono font-medium"
            >
              A ∩ B
            </text>
            <text
              x="180"
              y="32"
              textAnchor="middle"
              className="fill-slate-600 dark:fill-slate-300 text-xs font-mono"
            >
              A ∪ B
            </text>
          </svg>
        </div>

        <div className="md:col-span-5 space-y-2">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Región sombreada
          </p>
          <div className="text-sm text-slate-900 dark:text-slate-100">
            <MathText text={actual.formula} />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {actual.descripcion}
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. DIAGRAMA DE VENN DE TRES CONJUNTOS (Diapo 18, Ej. 4 y Ej. 5)
// ============================================================================

export type Venn3Preset = 'venn-teoria-3' | 'ej4-estudiantes' | 'ej5-streaming';

interface RegionInfo {
  id: string;
  x: number;
  y: number;
  valor: string;
  valorOculto?: string;
  etiqueta: string;
  expresion: string;
}

interface Venn3Config {
  universoTexto: string;
  labelTop: string;
  labelLeft: string;
  labelRight: string;
  soportaOcultarSolucion?: boolean;
  regiones: RegionInfo[];
}

const VENN3_PRESETS: Record<Venn3Preset, Venn3Config> = {
  'venn-teoria-3': {
    universoTexto: 'Total en la unión = 47 estudiantes',
    labelTop: 'Calculus I',
    labelLeft: 'Stats',
    labelRight: 'Discrete Math',
    regiones: [
      { id: 'onlyT', x: 180, y: 72, valor: '15', etiqueta: 'Sólo Calculus I', expresion: '$C - (S \\cup D) = 15$' },
      { id: 'onlyL', x: 108, y: 186, valor: '5', etiqueta: 'Sólo Stats', expresion: '$S - (C \\cup D) = 5$' },
      { id: 'onlyR', x: 252, y: 186, valor: '7', etiqueta: 'Sólo Discrete Math', expresion: '$D - (C \\cup S) = 7$' },
      { id: 'TL', x: 142, y: 132, valor: '5', etiqueta: 'Sólo Calculus I y Stats', expresion: '$(C \\cap S) - D = 5$' },
      { id: 'TR', x: 218, y: 132, valor: '10', etiqueta: 'Sólo Calculus I y Discrete Math', expresion: '$(C \\cap D) - S = 10$' },
      { id: 'LR', x: 180, y: 196, valor: '4', etiqueta: 'Sólo Stats y Discrete Math', expresion: '$(S \\cap D) - C = 4$' },
      { id: 'all', x: 180, y: 156, valor: '1', etiqueta: 'Las tres asignaturas', expresion: '$C \\cap S \\cap D = 1$' },
    ],
  },
  'ej4-estudiantes': {
    universoTexto: '|U| = 191 estudiantes',
    labelTop: 'Francés (F: 65)',
    labelLeft: 'Negocios (N: 76)',
    labelRight: 'Música (M: 63)',
    soportaOcultarSolucion: true,
    regiones: [
      { id: 'onlyT', x: 180, y: 72, valor: '19', valorOculto: '?', etiqueta: 'Sólo Francés', expresion: '$|F - (N \\cup M)| = 65 - 26 - 10 - 10 = 19$' },
      { id: 'onlyL', x: 108, y: 186, valor: '32', valorOculto: '?', etiqueta: 'Sólo Negocios', expresion: '$|N - (F \\cup M)| = 76 - 26 - 8 - 10 = 32$' },
      { id: 'onlyR', x: 252, y: 186, valor: '35', valorOculto: '?', etiqueta: 'Sólo Música', expresion: '$|M - (F \\cup N)| = 63 - 10 - 8 - 10 = 35$' },
      { id: 'TL', x: 142, y: 132, valor: '26', valorOculto: '?', etiqueta: 'Sólo Francés y Negocios', expresion: '$|(F \\cap N) - M| = 36 - 10 = 26$' },
      { id: 'TR', x: 218, y: 132, valor: '10', valorOculto: '?', etiqueta: 'Sólo Francés y Música', expresion: '$|(F \\cap M) - N| = 20 - 10 = 10$' },
      { id: 'LR', x: 180, y: 196, valor: '8', valorOculto: '?', etiqueta: 'Sólo Negocios y Música', expresion: '$|(N \\cap M) - F| = 18 - 10 = 8$' },
      { id: 'all', x: 180, y: 156, valor: '10', valorOculto: '10', etiqueta: 'Las tres asignaturas', expresion: '$|F \\cap N \\cap M| = 10$' },
      { id: 'out', x: 318, y: 244, valor: '51', valorOculto: '?', etiqueta: 'Ninguna de las tres', expresion: '$|\\overline{F \\cup N \\cup M}| = 191 - 140 = 51$' },
    ],
  },
  'ej5-streaming': {
    universoTexto: '|U| = 150 personas',
    labelTop: 'Stranger Things (S: 68)',
    labelLeft: 'Anillos de poder (A: 61)',
    labelRight: 'Casa del Dragón (C: 52)',
    soportaOcultarSolucion: true,
    regiones: [
      { id: 'onlyT', x: 180, y: 72, valor: '30', valorOculto: '?', etiqueta: 'Sólo Stranger Things', expresion: '$68 - 13 - 22 - 3 = 30$' },
      { id: 'onlyL', x: 108, y: 186, valor: '29', valorOculto: '?', etiqueta: 'Sólo Los anillos de poder', expresion: '$61 - 13 - 16 - 3 = 29$' },
      { id: 'onlyR', x: 252, y: 186, valor: '11', valorOculto: '?', etiqueta: 'Sólo La Casa del Dragón', expresion: '$52 - 22 - 16 - 3 = 11$' },
      { id: 'TL', x: 142, y: 132, valor: '13', valorOculto: '16−x', etiqueta: 'Sólo S y A', expresion: '$|S \\cap A| - x = 16 - 3 = 13$' },
      { id: 'TR', x: 218, y: 132, valor: '22', valorOculto: '25−x', etiqueta: 'Sólo S y C', expresion: '$|S \\cap C| - x = 25 - 3 = 22$' },
      { id: 'LR', x: 180, y: 196, valor: '16', valorOculto: '19−x', etiqueta: 'Sólo A y C', expresion: '$|A \\cap C| - x = 19 - 3 = 16$' },
      { id: 'all', x: 180, y: 156, valor: '3', valorOculto: 'x', etiqueta: 'Las tres series', expresion: '$x = |S \\cap A \\cap C| = 3$' },
      { id: 'out', x: 318, y: 244, valor: '26', valorOculto: '26', etiqueta: 'Ninguna serie', expresion: '$|\\overline{S \\cup A \\cup C}| = 26$' },
    ],
  },
};

export const VennThreeSetsDiagram: React.FC<{ preset: Venn3Preset }> = ({ preset }) => {
  const cfg = VENN3_PRESETS[preset];
  const [mostrarValores, setMostrarValores] = useState(!cfg.soportaOcultarSolucion);
  const [regionActiva, setRegionActiva] = useState<string>('all');

  const seleccionada = cfg.regiones.find((r) => r.id === regionActiva) ?? cfg.regiones[0];

  return (
    <div className="space-y-3">
      {cfg.soportaOcultarSolucion && (
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Haz clic en cualquier región del diagrama para inspeccionarla.
          </span>
          <button
            type="button"
            onClick={() => setMostrarValores((v) => !v)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {mostrarValores ? 'Ocultar regiones calculadas' : 'Mostrar regiones calculadas'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4">
        <div className="lg:col-span-7">
          <svg
            viewBox="0 0 360 272"
            className="w-full max-w-md mx-auto h-auto select-none"
            role="img"
            aria-label={`Diagrama de Venn de tres conjuntos: ${cfg.labelTop}, ${cfg.labelLeft}, ${cfg.labelRight}`}
          >
            {/* Rectángulo universo */}
            <rect
              x="8"
              y="8"
              width="344"
              height="256"
              rx="10"
              className="fill-slate-50 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            <text
              x="20"
              y="26"
              className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
            >
              {cfg.universoTexto}
            </text>

            {/* Tres círculos */}
            <circle
              cx="180"
              cy="104"
              r="66"
              className="fill-sky-500/18 stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="1.8"
            />
            <circle
              cx="138"
              cy="172"
              r="66"
              className="fill-emerald-500/18 stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth="1.8"
            />
            <circle
              cx="222"
              cy="172"
              r="66"
              className="fill-amber-500/18 stroke-amber-600 dark:stroke-amber-400"
              strokeWidth="1.8"
            />

            {/* Etiquetas de los 3 conjuntos */}
            <text
              x="180"
              y="32"
              textAnchor="middle"
              className="fill-sky-800 dark:fill-sky-300 text-[11px] font-semibold"
            >
              {cfg.labelTop}
            </text>
            <text
              x="76"
              y="252"
              textAnchor="middle"
              className="fill-emerald-800 dark:fill-emerald-300 text-[11px] font-semibold"
            >
              {cfg.labelLeft}
            </text>
            <text
              x="248"
              y="252"
              textAnchor="middle"
              className="fill-amber-800 dark:fill-amber-300 text-[11px] font-semibold"
            >
              {cfg.labelRight}
            </text>

            {/* Números interactivos en cada región */}
            {cfg.regiones.map((reg) => {
              const isSelected = reg.id === regionActiva;
              const texto = mostrarValores ? reg.valor : reg.valorOculto ?? reg.valor;
              return (
                <g
                  key={reg.id}
                  onClick={() => setRegionActiva(reg.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={reg.x}
                    cy={reg.y}
                    r={isSelected ? 17 : 14}
                    className={
                      isSelected
                        ? 'fill-slate-900 dark:fill-sky-500 transition-all'
                        : 'fill-white/85 dark:fill-slate-900/85 hover:fill-sky-100 dark:hover:fill-slate-800 transition-all'
                    }
                    stroke={isSelected ? 'none' : '#cbd5e1'}
                    strokeWidth="1"
                  />
                  <text
                    x={reg.x}
                    y={reg.y + 4}
                    textAnchor="middle"
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isSelected
                        ? 'fill-white'
                        : 'fill-slate-900 dark:fill-slate-100'
                    }`}
                  >
                    {texto}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400">Región seleccionada</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {seleccionada.etiqueta}
            </p>
            <div className="text-sm text-slate-700 dark:text-slate-200 mt-1.5">
              {mostrarValores ? (
                <MathText text={seleccionada.expresion} />
              ) : (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Pulsa «Mostrar regiones calculadas» para ver la fórmula y el resultado de esta región.
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {cfg.regiones.map((reg) => (
              <button
                key={reg.id}
                type="button"
                onClick={() => setRegionActiva(reg.id)}
                className={`text-left px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                  reg.id === regionActiva
                    ? 'bg-slate-900 text-white dark:bg-sky-600 dark:text-white'
                    : 'bg-slate-100/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/70'
                }`}
              >
                <span className="truncate">{reg.etiqueta}</span>
                <span className="font-mono font-semibold tabular-nums shrink-0">
                  {mostrarValores ? reg.valor : reg.valorOculto ?? reg.valor}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. DIAGRAMA DE VENN PARA MODO EXAMEN (DATOS DEL ENUNCIADO + LEYENDA, SIN SPOILERS)
// ============================================================================

interface VennExamConfig {
  universoFormula: string;
  conjuntos: Array<{
    simbolo: string;
    nombre: string;
    total: number;
    dotClass: string;
  }>;
  relaciones: Array<{
    etiqueta: string;
    formula: string;
  }>;
  notaRelaciones: string;
  labelTop: string;
  labelLeft: string;
  labelRight: string;
  regiones: Array<{
    id: string;
    x: number;
    y: number;
    valorDado: string;
    esDatoFijo: boolean;
    etiqueta: string;
  }>;
}

const VENN_EXAM_PRESETS: Record<'ej4-estudiantes' | 'ej5-streaming', VennExamConfig> = {
  'ej4-estudiantes': {
    universoFormula: '$|U| = 191$ estudiantes',
    labelTop: 'F · Francés',
    labelLeft: 'N · Negocios',
    labelRight: 'M · Música',
    conjuntos: [
      { simbolo: 'F', nombre: 'Francés', total: 65, dotClass: 'bg-sky-500' },
      { simbolo: 'N', nombre: 'Negocios', total: 76, dotClass: 'bg-emerald-500' },
      { simbolo: 'M', nombre: 'Música', total: 63, dotClass: 'bg-amber-500' },
    ],
    relaciones: [
      { etiqueta: 'Francés y negocios', formula: '$|F \\cap N| = 36$' },
      { etiqueta: 'Francés y música', formula: '$|F \\cap M| = 20$' },
      { etiqueta: 'Negocios y música', formula: '$|N \\cap M| = 18$' },
      { etiqueta: 'Las tres asignaturas', formula: '$|F \\cap N \\cap M| = 10$' },
    ],
    notaRelaciones:
      'Los números en el diagrama son los datos totales del enunciado (cada círculo e intersección doble incluye las intersecciones interiores).',
    regiones: [
      { id: 'onlyT', x: 210, y: 80, valorDado: '65', esDatoFijo: true, etiqueta: '|F| = 65 (total Francés)' },
      { id: 'onlyL', x: 120, y: 210, valorDado: '76', esDatoFijo: true, etiqueta: '|N| = 76 (total Negocios)' },
      { id: 'onlyR', x: 300, y: 210, valorDado: '63', esDatoFijo: true, etiqueta: '|M| = 63 (total Música)' },
      { id: 'TL', x: 164, y: 146, valorDado: '36', esDatoFijo: true, etiqueta: '|F ∩ N| = 36 (Francés y Negocios, incluye el centro)' },
      { id: 'TR', x: 256, y: 146, valorDado: '20', esDatoFijo: true, etiqueta: '|F ∩ M| = 20 (Francés y Música, incluye el centro)' },
      { id: 'LR', x: 210, y: 220, valorDado: '18', esDatoFijo: true, etiqueta: '|N ∩ M| = 18 (Negocios y Música, incluye el centro)' },
      { id: 'all', x: 210, y: 175, valorDado: '10', esDatoFijo: true, etiqueta: '|F ∩ N ∩ M| = 10 (las tres asignaturas)' },
    ],
  },
  'ej5-streaming': {
    universoFormula: '$|U| = 150$ personas',
    labelTop: 'S · Stranger Things',
    labelLeft: 'A · Anillos de poder',
    labelRight: 'C · Casa del Dragón',
    conjuntos: [
      { simbolo: 'S', nombre: 'Stranger Things', total: 68, dotClass: 'bg-sky-500' },
      { simbolo: 'A', nombre: 'Los anillos de poder', total: 61, dotClass: 'bg-emerald-500' },
      { simbolo: 'C', nombre: 'La Casa del Dragón', total: 52, dotClass: 'bg-amber-500' },
    ],
    relaciones: [
      { etiqueta: 'S y A', formula: '$|S \\cap A| = 16$' },
      { etiqueta: 'S y C', formula: '$|S \\cap C| = 25$' },
      { etiqueta: 'A y C', formula: '$|A \\cap C| = 19$' },
      { etiqueta: 'Ninguna serie', formula: '$|\\overline{S \\cup A \\cup C}| = 26$' },
      { etiqueta: 'Las tres series', formula: '$|S \\cap A \\cap C| = x$' },
    ],
    notaRelaciones:
      'Los números en el diagrama son los datos totales del enunciado; la única incógnita es $x = |S \\cap A \\cap C|$ en el centro.',
    regiones: [
      { id: 'onlyT', x: 210, y: 80, valorDado: '68', esDatoFijo: true, etiqueta: '|S| = 68 (total Stranger Things)' },
      { id: 'onlyL', x: 120, y: 210, valorDado: '61', esDatoFijo: true, etiqueta: '|A| = 61 (total Los anillos de poder)' },
      { id: 'onlyR', x: 300, y: 210, valorDado: '52', esDatoFijo: true, etiqueta: '|C| = 52 (total La Casa del Dragón)' },
      { id: 'TL', x: 164, y: 146, valorDado: '16', esDatoFijo: true, etiqueta: '|S ∩ A| = 16 (Stranger Things y Anillos de poder)' },
      { id: 'TR', x: 256, y: 146, valorDado: '25', esDatoFijo: true, etiqueta: '|S ∩ C| = 25 (Stranger Things y Casa del Dragón)' },
      { id: 'LR', x: 210, y: 220, valorDado: '19', esDatoFijo: true, etiqueta: '|A ∩ C| = 19 (Anillos de poder y Casa del Dragón)' },
      { id: 'all', x: 210, y: 175, valorDado: 'x', esDatoFijo: false, etiqueta: '|S ∩ A ∩ C| = x (incógnita: las tres series)' },
      { id: 'out', x: 374, y: 274, valorDado: '26', esDatoFijo: true, etiqueta: 'Fuera de los círculos = 26 (ninguna serie)' },
    ],
  },
};

export const VennExamDiagram: React.FC<{ preset: 'ej4-estudiantes' | 'ej5-streaming' }> = ({
  preset,
}) => {
  const cfg = VENN_EXAM_PRESETS[preset];
  const [regionActiva, setRegionActiva] = useState<string | null>(null);

  const regInfo = cfg.regiones.find((r) => r.id === regionActiva) ?? null;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-4 md:p-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Diagrama SVG amplio y legible */}
        <div className="lg:col-span-7 space-y-1.5">
          <svg
            viewBox="0 0 420 306"
            className="w-full max-w-lg mx-auto h-auto select-none"
            role="img"
            aria-label={`Diagrama de Venn con los datos del enunciado: ${cfg.labelTop}, ${cfg.labelLeft}, ${cfg.labelRight}`}
          >
            {/* Universo U */}
            <rect
              x="8"
              y="8"
              width="404"
              height="290"
              rx="12"
              className="fill-slate-50 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            <text
              x="22"
              y="28"
              className="fill-slate-600 dark:fill-slate-300 text-[12px] font-mono font-semibold"
            >
              {preset === 'ej4-estudiantes' ? '|U| = 191' : '|U| = 150'}
            </text>

            {/* Tres círculos grandes */}
            <circle
              cx="210"
              cy="118"
              r="78"
              className="fill-sky-500/16 stroke-sky-600 dark:stroke-sky-400"
              strokeWidth="2"
            />
            <circle
              cx="160"
              cy="196"
              r="78"
              className="fill-emerald-500/16 stroke-emerald-600 dark:stroke-emerald-400"
              strokeWidth="2"
            />
            <circle
              cx="260"
              cy="196"
              r="78"
              className="fill-amber-500/16 stroke-amber-600 dark:stroke-amber-400"
              strokeWidth="2"
            />

            {/* Etiquetas de los tres conjuntos */}
            <text
              x="210"
              y="32"
              textAnchor="middle"
              className="fill-sky-800 dark:fill-sky-300 text-[12px] font-semibold"
            >
              {cfg.labelTop}
            </text>
            <text
              x="96"
              y="288"
              textAnchor="middle"
              className="fill-emerald-800 dark:fill-emerald-300 text-[12px] font-semibold"
            >
              {cfg.labelLeft}
            </text>
            <text
              x="286"
              y="288"
              textAnchor="middle"
              className="fill-amber-800 dark:fill-amber-300 text-[12px] font-semibold"
            >
              {cfg.labelRight}
            </text>

            {/* Datos del enunciado directamente sobre cada zona */}
            {cfg.regiones.map((reg) => {
              const activa = reg.id === regionActiva;
              return (
                <g
                  key={reg.id}
                  onClick={() => setRegionActiva((prev) => (prev === reg.id ? null : reg.id))}
                  className="cursor-pointer"
                >
                  <circle
                    cx={reg.x}
                    cy={reg.y}
                    r={17}
                    className={
                      activa
                        ? 'fill-slate-900 dark:fill-sky-500 transition-all'
                        : reg.esDatoFijo
                          ? 'fill-white/95 dark:fill-slate-900/95 stroke-slate-300 dark:stroke-slate-600 hover:stroke-sky-500 transition-all'
                          : 'fill-amber-50 dark:fill-amber-950/90 stroke-amber-500 dark:stroke-amber-400 transition-all'
                    }
                    strokeWidth={activa ? 0 : 1.5}
                  />
                  <text
                    x={reg.x}
                    y={reg.y + 4.5}
                    textAnchor="middle"
                    className={`font-mono text-[13px] font-semibold tabular-nums ${
                      activa
                        ? 'fill-white'
                        : reg.esDatoFijo
                          ? 'fill-slate-900 dark:fill-slate-100'
                          : 'fill-amber-800 dark:fill-amber-300'
                    }`}
                  >
                    {reg.valorDado}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
            {regInfo
              ? `Dato seleccionado: ${regInfo.etiqueta}`
              : 'Pulsa cualquier número del diagrama para ver exactamente qué dato del enunciado representa.'}
          </p>
        </div>

        {/* Leyenda de datos y relaciones del enunciado */}
        <div className="lg:col-span-5 space-y-3.5 text-xs">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200 dark:border-slate-800">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Datos del enunciado
              </span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                <MathText text={cfg.universoFormula} disableGlossaryRefs />
              </span>
            </div>

            <ul className="space-y-1.5 pt-1">
              {cfg.conjuntos.map((c) => (
                <li
                  key={c.simbolo}
                  className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${c.dotClass}`} />
                    <span className="truncate">
                      <strong className="font-mono">{c.simbolo}</strong> — {c.nombre}
                    </span>
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 shrink-0 tabular-nums">
                    |{c.simbolo}| = {c.total}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Relaciones e intersecciones
            </p>
            <ul className="space-y-1">
              {cfg.relaciones.map((rel, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-2 text-slate-600 dark:text-slate-300"
                >
                  <span>{rel.etiqueta}</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                    <MathText text={rel.formula} disableGlossaryRefs />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
            <MathText text={cfg.notaRelaciones} disableGlossaryRefs />
          </p>
        </div>
      </div>
    </div>
  );
};
