import React, { useState } from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';

interface InlineCalculatorProps {
  onUsarResultado?: (valor: string) => void;
  disabled?: boolean;
}

/**
 * Evaluador aritmético y combinatorio seguro (descenso recursivo, sin eval ni Function).
 * Soporta +, -, *, /, ^, !, C (combinaciones nCk), V (variaciones nVk), paréntesis y decimales.
 */
function calcularFactorial(n: number): number | null {
  if (!Number.isInteger(n) || n < 0 || n > 170) return null;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return Number.isFinite(res) ? res : null;
}

function calcularCombinaciones(n: number, k: number): number | null {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) return null;
  const r = Math.min(k, n - k);
  let res = 1n;
  for (let i = 1; i <= r; i++) {
    res = (res * BigInt(n - r + i)) / BigInt(i);
  }
  const asNum = Number(res);
  return Number.isFinite(asNum) ? asNum : null;
}

function calcularVariaciones(n: number, k: number): number | null {
  if (!Number.isInteger(n) || !Number.isInteger(k) || n < 0 || k < 0 || k > n) return null;
  let res = 1n;
  for (let i = 0; i < k; i++) {
    res *= BigInt(n - i);
  }
  const asNum = Number(res);
  return Number.isFinite(asNum) ? asNum : null;
}

function evaluarExpresionSegura(expr: string): number | null {
  const limpia = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '');

  if (!limpia || !/^[0-9+\-*/^!CV().]+$/.test(limpia)) return null;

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
    let val = parseUnary();
    if (val === null) return null;
    while (peek() === '*' || peek() === '/') {
      const op = consume();
      const right = parseUnary();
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

  function parseUnary(): number | null {
    if (peek() === '+') {
      consume();
      return parseUnary();
    }
    if (peek() === '-') {
      consume();
      const v = parseUnary();
      return v === null ? null : -v;
    }
    return parsePower();
  }

  function parsePower(): number | null {
    const base = parseCombinatoric();
    if (base === null) return null;
    if (peek() === '^') {
      consume();
      const exp = parseUnary();
      if (exp === null) return null;
      const val = Math.pow(base, exp);
      return Number.isFinite(val) ? val : null;
    }
    return base;
  }

  function parseCombinatoric(): number | null {
    let left = parsePostfix();
    if (left === null) return null;
    while (peek() === 'C' || peek() === 'V') {
      const op = consume();
      const right = parsePostfix();
      if (right === null) return null;
      left =
        op === 'C'
          ? calcularCombinaciones(left, right)
          : calcularVariaciones(left, right);
      if (left === null) return null;
    }
    return left;
  }

  function parsePostfix(): number | null {
    let val = parsePrimary();
    if (val === null) return null;
    while (peek() === '!') {
      consume();
      val = calcularFactorial(val);
      if (val === null) return null;
    }
    return val;
  }

  function parsePrimary(): number | null {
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
  if (Number.isInteger(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER) {
    return String(n);
  }
  const redondeado = Math.round(n * 1e8) / 1e8;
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
    title?: string;
    icono?: React.ReactNode;
  }> = [
    { label: 'xʸ', accion: () => agregar('^'), variante: 'op', ariaLabel: 'Potencia', title: 'Potencia (ej. 8^5)' },
    { label: 'n!', accion: () => agregar('!'), variante: 'op', ariaLabel: 'Factorial', title: 'Factorial (ej. 8!)' },
    { label: 'nCk', accion: () => agregar('C'), variante: 'op', ariaLabel: 'Combinaciones nCk', title: 'Combinaciones sin repetición (ej. 39C6)' },
    { label: 'nVk', accion: () => agregar('V'), variante: 'op', ariaLabel: 'Variaciones nVk', title: 'Variaciones sin repetición (ej. 8V5)' },

    { label: 'C', accion: limpiar, variante: 'limpiar', ariaLabel: 'Limpiar calculadora' },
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
              title={btn.title}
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
