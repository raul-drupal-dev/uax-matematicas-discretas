import React, { useState } from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';

interface InlineCalculatorProps {
  onUsarResultado?: (valor: string) => void;
  disabled?: boolean;
}

/**
 * Evaluador aritmético seguro (descenso recursivo, sin eval ni Function).
 * Soporta +, -, *, /, paréntesis y decimales.
 */
function evaluarExpresionSegura(expr: string): number | null {
  const limpia = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');

  if (!limpia || !/^[0-9+\-*/().]+$/.test(limpia)) return null;

  let pos = 0;

  const peek = () => limpia[pos] ?? '';
  const consume = () => limpia[pos++] ?? '';

  function parseExpr(): number | null {
    let val = parseTerm();
    if (val === null) return null;
    while (peek() === '+' || peek() === '-') {
      const op = consume();
      const right = parseTerm();
      if (right === null) return null;
      val = op === '+' ? val + right : val - right;
    }
    return val;
  }

  function parseTerm(): number | null {
    let val = parseFactor();
    if (val === null) return null;
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parseFactor();
      if (right === null) return null;
      if (op === '/') {
        if (right === 0) return null;
        val = val / right;
      } else {
        val = val * right;
      }
    }
    return val;
  }

  function parseFactor(): number | null {
    if (peek() === '+') {
      consume();
      return parseFactor();
    }
    if (peek() === '-') {
      consume();
      const v = parseFactor();
      return v === null ? null : -v;
    }
    if (peek() === '(') {
      consume();
      const v = parseExpr();
      if (v === null || peek() !== ')') return null;
      consume();
      return v;
    }
    const start = pos;
    let dots = 0;
    while (/[0-9.]/.test(peek())) {
      if (peek() === '.') dots++;
      if (dots > 1) return null;
      consume();
    }
    if (start === pos) return null;
    const num = Number(limpia.slice(start, pos));
    return Number.isFinite(num) ? num : null;
  }

  const res = parseExpr();
  if (res === null || pos !== limpia.length || !Number.isFinite(res)) return null;
  return res;
}

function formatearNumero(n: number): string {
  const redondeado = Math.round(n * 1e10) / 1e10;
  return String(redondeado);
}

export const InlineCalculator: React.FC<InlineCalculatorProps> = ({
  onUsarResultado,
  disabled = false,
}) => {
  const [expresion, setExpresion] = useState('');
  const [ultimaExpresion, setUltimaExpresion] = useState('');
  const [error, setError] = useState(false);

  const resultadoPrevio = expresion ? evaluarExpresionSegura(expresion) : null;

  const agregar = (token: string) => {
    setError(false);
    setExpresion((prev) => prev + token);
  };

  const borrarUltimo = () => {
    setError(false);
    setExpresion((prev) => prev.slice(0, -1));
  };

  const limpiar = () => {
    setError(false);
    setExpresion('');
    setUltimaExpresion('');
  };

  const calcular = () => {
    if (!expresion.trim()) return;
    const val = evaluarExpresionSegura(expresion);
    if (val === null) {
      setError(true);
      return;
    }
    setError(false);
    setUltimaExpresion(`${expresion} =`);
    setExpresion(formatearNumero(val));
  };

  const valorParaUsar =
    resultadoPrevio !== null ? formatearNumero(resultadoPrevio) : null;

  const botones: Array<{
    label: string;
    accion: () => void;
    variante?: 'op' | 'igual' | 'limpiar' | 'num';
    ariaLabel?: string;
    icono?: React.ReactNode;
  }> = [
    { label: 'C', accion: limpiar, variante: 'limpiar' },
    { label: '(', accion: () => agregar('('), variante: 'op' },
    { label: ')', accion: () => agregar(')'), variante: 'op' },
    {
      label: '⌫',
      accion: borrarUltimo,
      variante: 'op',
      ariaLabel: 'Borrar último carácter',
      icono: <Delete className="w-3.5 h-3.5" />,
    },

    { label: '7', accion: () => agregar('7') },
    { label: '8', accion: () => agregar('8') },
    { label: '9', accion: () => agregar('9') },
    { label: '÷', accion: () => agregar('÷'), variante: 'op' },

    { label: '4', accion: () => agregar('4') },
    { label: '5', accion: () => agregar('5') },
    { label: '6', accion: () => agregar('6') },
    { label: '×', accion: () => agregar('×'), variante: 'op' },

    { label: '1', accion: () => agregar('1') },
    { label: '2', accion: () => agregar('2') },
    { label: '3', accion: () => agregar('3') },
    { label: '−', accion: () => agregar('−'), variante: 'op' },

    { label: '0', accion: () => agregar('0') },
    { label: '.', accion: () => agregar('.') },
    { label: '=', accion: calcular, variante: 'igual' },
    { label: '+', accion: () => agregar('+'), variante: 'op' },
  ];

  return (
    <aside
      aria-label="Calculadora auxiliar"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3.5 space-y-3 w-full"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Calculadora
        </span>
        {onUsarResultado && valorParaUsar !== null && !disabled && (
          <button
            type="button"
            onClick={() => onUsarResultado(valorParaUsar)}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-sky-600 text-white hover:bg-sky-500 transition-colors cursor-pointer"
          >
            <CornerDownLeft className="w-3 h-3" />
            <span>Usar {valorParaUsar}</span>
          </button>
        )}
      </div>

      {/* Pantalla */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-right space-y-0.5 min-h-[60px] flex flex-col justify-center overflow-hidden">
        <div className="text-[11px] font-mono text-slate-400 dark:text-slate-500 truncate min-h-[16px]">
          {error
            ? 'Expresión no válida'
            : ultimaExpresion || (resultadoPrevio !== null && expresion !== valorParaUsar ? `= ${valorParaUsar}` : '')}
        </div>
        <div className="text-lg font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums truncate">
          {expresion || '0'}
        </div>
      </div>

      {/* Teclado */}
      <div className="grid grid-cols-4 gap-1.5">
        {botones.map((btn, idx) => {
          let cls =
            'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800';
          if (btn.variante === 'op') {
            cls =
              'bg-slate-100 dark:bg-slate-800/90 border-slate-200 dark:border-slate-700 text-sky-800 dark:text-sky-300 hover:bg-slate-200/70 dark:hover:bg-slate-700';
          } else if (btn.variante === 'limpiar') {
            cls =
              'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/70 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/70';
          } else if (btn.variante === 'igual') {
            cls =
              'bg-slate-900 dark:bg-sky-600 border-slate-900 dark:border-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500';
          }

          return (
            <button
              key={idx}
              type="button"
              onClick={btn.accion}
              aria-label={btn.ariaLabel ?? btn.label}
              className={`h-9 rounded-lg border text-sm font-mono font-semibold flex items-center justify-center transition-colors cursor-pointer select-none ${cls}`}
            >
              {btn.icono ?? btn.label}
            </button>
          );
        })}
      </div>
    </aside>
  );
};
