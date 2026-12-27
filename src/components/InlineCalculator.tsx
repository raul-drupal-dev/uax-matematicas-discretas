import React, { useEffect, useRef, useState } from 'react';
import { Delete, CornerDownLeft, Plus, Minus, Wand2, RotateCcw } from 'lucide-react';
import type { CombinatoricsGuideResult, CombinatoricsLeafId } from './CombinatoricsHelper';

interface InlineCalculatorProps {
  onUsarResultado?: (valor: string) => void;
  disabled?: boolean;
  formulaCombinatoria?: CombinatoricsGuideResult | null;
  formulaMountSeq?: number;
}

const SUBINDICES = ['₁', '₂', '₃', '₄', '₅', '₆'];

const FORMULA_META: Record<
  CombinatoricsLeafId,
  { tituloCorto: string; plantillaTexto: string; operadorInline?: string }
> = {
  P: { tituloCorto: 'P(n)', plantillaTexto: 'n!' },
  PR: { tituloCorto: 'PR', plantillaTexto: 'm! ÷ (n₁! · n₂! …)' },
  V: { tituloCorto: 'V(n, k)', plantillaTexto: 'n! ÷ (n − k)!', operadorInline: 'V' },
  VR: { tituloCorto: 'VR(n, k)', plantillaTexto: 'n^k', operadorInline: '^' },
  C: { tituloCorto: 'C(n, k)', plantillaTexto: 'n! ÷ (k!(n − k)!)', operadorInline: 'C' },
  CR: { tituloCorto: 'CR(n, k)', plantillaTexto: '(n + k − 1) C k' },
};

function esFormulaDosParams(id: CombinatoricsLeafId | null): boolean {
  return id === 'V' || id === 'VR' || id === 'C' || id === 'CR';
}

interface TerminoPlantilla {
  exprEvaluable: string | null;
  exprVisual: string;
  tieneAlgunDato: boolean;
  avisoInvalido?: string;
}

export function construirTerminoPlantilla(
  id: CombinatoricsLeafId,
  valN: string,
  valK: string,
  valDenoms: string[]
): TerminoPlantilla {
  switch (id) {
    case 'P':
      return {
        tieneAlgunDato: valN !== '',
        exprVisual: `${valN || 'n'}!`,
        exprEvaluable: valN !== '' ? `${valN}!` : null,
      };
    case 'V': {
      const ambos = valN !== '' && valK !== '';
      return {
        tieneAlgunDato: valN !== '' || valK !== '',
        exprVisual: `${valN || 'n'}V${valK || 'k'}`,
        exprEvaluable: ambos ? `${valN}V${valK}` : null,
        avisoInvalido:
          ambos && Number(valK) > Number(valN) ? 'k no puede ser mayor que n' : undefined,
      };
    }
    case 'VR':
      return {
        tieneAlgunDato: valN !== '' || valK !== '',
        exprVisual: `${valN || 'n'}^${valK || 'k'}`,
        exprEvaluable: valN !== '' && valK !== '' ? `${valN}^${valK}` : null,
      };
    case 'C': {
      const ambos = valN !== '' && valK !== '';
      return {
        tieneAlgunDato: valN !== '' || valK !== '',
        exprVisual: `${valN || 'n'}C${valK || 'k'}`,
        exprEvaluable: ambos ? `${valN}C${valK}` : null,
        avisoInvalido:
          ambos && Number(valK) > Number(valN) ? 'k no puede ser mayor que n' : undefined,
      };
    }
    case 'CR': {
      const ambos = valN !== '' && valK !== '';
      return {
        tieneAlgunDato: valN !== '' || valK !== '',
        exprVisual: `(${valN || 'n'}+${valK || 'k'}−1)C${valK || 'k'}`,
        exprEvaluable: ambos ? `(${valN}+${valK}−1)C${valK}` : null,
        avisoInvalido: ambos && Number(valN) < 1 ? 'n debe ser al menos 1' : undefined,
      };
    }
    case 'PR': {
      const llenos = valDenoms.filter((d) => d !== '');
      const denomVisual =
        llenos.length > 0
          ? llenos.map((d) => `${d}!`).join('×')
          : valDenoms.map((_, idx) => `n${SUBINDICES[idx] ?? idx + 1}!`).join('×');
      return {
        tieneAlgunDato: valN !== '' || llenos.length > 0,
        exprVisual: `${valN || 'm'}!÷(${denomVisual})`,
        exprEvaluable:
          valN !== '' && llenos.length > 0
            ? `${valN}!÷(${llenos.map((d) => `${d}!`).join('×')})`
            : null,
      };
    }
  }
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

export function evaluarExpresionSegura(expr: string): number | null {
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
  const cercanoEntero = Math.round(n);
  if (
    Math.abs(cercanoEntero) <= Number.MAX_SAFE_INTEGER &&
    Math.abs(n - cercanoEntero) <= Math.max(1e-9, Math.abs(n) * 1e-12)
  ) {
    return String(cercanoEntero);
  }
  const redondeado = Math.round(n * 1e8) / 1e8;
  return String(redondeado);
}

export const InlineCalculator: React.FC<InlineCalculatorProps> = ({
  onUsarResultado,
  disabled = false,
  formulaCombinatoria = null,
  formulaMountSeq = 0,
}) => {
  const [expresion, setExpresion] = useState('');
  const [ultimaExpresion, setUltimaExpresion] = useState('');
  const [error, setError] = useState(false);

  // Instantánea usada únicamente cuando el ejercicio se bloquea tras comprobar
  const [formulaCongelada, setFormulaCongelada] = useState<CombinatoricsLeafId | null>(
    () => formulaCombinatoria?.id ?? null
  );
  const [modoPlantilla, setModoPlantilla] = useState<boolean>(() =>
    Boolean(formulaCombinatoria)
  );
  const [prefijoPlantilla, setPrefijoPlantilla] = useState('');
  const [valN, setValN] = useState('');
  const [valK, setValK] = useState('');
  const [valDenoms, setValDenoms] = useState<string[]>(['', '']);
  const [slotActivo, setSlotActivo] = useState<string>('n');

  const prevFormulaIdRef = useRef<CombinatoricsLeafId | null>(
    formulaCombinatoria?.id ?? null
  );
  const prevMountSeqRef = useRef<number>(formulaMountSeq);
  const slotInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Fuente única de verdad: mientras no esté bloqueado, siempre sigue a la fórmula de "Guía según tu selección"
  const formulaIdActiva: CombinatoricsLeafId | null = disabled
    ? formulaCongelada
    : (formulaCombinatoria?.id ?? null);

  // Sincroniza estado interno cuando cambia la clasificación o se pulsa la fórmula en la guía
  useEffect(() => {
    const nextId = formulaCombinatoria?.id ?? null;
    const seqCambio = formulaMountSeq !== prevMountSeqRef.current;
    const idCambio = nextId !== prevFormulaIdRef.current;

    prevMountSeqRef.current = formulaMountSeq;

    if (disabled && !seqCambio) {
      return;
    }

    if (seqCambio && nextId) {
      prevFormulaIdRef.current = nextId;
      setFormulaCongelada(nextId);
      setModoPlantilla(true);
      setPrefijoPlantilla('');
      setExpresion('');
      setUltimaExpresion('');
      setError(false);
      setSlotActivo('n');
      requestAnimationFrame(() => {
        slotInputRefs.current['n']?.focus();
      });
      return;
    }

    if (!idCambio) return;

    const prevId = prevFormulaIdRef.current;
    prevFormulaIdRef.current = nextId;

    if (!nextId) {
      setFormulaCongelada(null);
      setModoPlantilla(false);
      return;
    }

    setFormulaCongelada(nextId);
    setModoPlantilla(true);
    setPrefijoPlantilla('');
    setExpresion('');
    setUltimaExpresion('');
    setError(false);

    if (!esFormulaDosParams(nextId)) {
      setValK('');
    }
    if (nextId === 'PR' && prevId !== 'PR') {
      setValDenoms(['', '']);
    }
    setSlotActivo((actual) => {
      if (nextId === 'P') return 'n';
      if (nextId === 'PR') return actual.startsWith('d') ? actual : 'n';
      if (esFormulaDosParams(nextId)) return actual === 'k' ? 'k' : 'n';
      return 'n';
    });
  }, [formulaCombinatoria?.id, formulaMountSeq, disabled]);

  const plantillaActiva = modoPlantilla && formulaIdActiva !== null;
  const terminoPlantilla =
    plantillaActiva && formulaIdActiva
      ? construirTerminoPlantilla(formulaIdActiva, valN, valK, valDenoms)
      : null;

  const expresionParaEvaluar = plantillaActiva
    ? terminoPlantilla?.exprEvaluable
      ? `${prefijoPlantilla}${terminoPlantilla.exprEvaluable}`
      : prefijoPlantilla && !terminoPlantilla?.tieneAlgunDato
        ? prefijoPlantilla
        : ''
    : expresion;

  const resultadoPrevio = expresionParaEvaluar
    ? evaluarExpresionSegura(expresionParaEvaluar)
    : null;

  const valorParaUsar =
    resultadoPrevio !== null ? formatearNumero(resultadoPrevio) : null;

  const limpiarSlots = () => {
    setValN('');
    setValK('');
    setValDenoms(['', '']);
    setSlotActivo('n');
  };

  const montarFormulaManual = () => {
    if (!formulaIdActiva) return;
    setModoPlantilla(true);
    setPrefijoPlantilla('');
    setExpresion('');
    setUltimaExpresion('');
    setError(false);
    limpiarSlots();
    requestAnimationFrame(() => {
      slotInputRefs.current['n']?.focus();
    });
  };

  const pasarAModoLibre = (sufijoExtra = '') => {
    let base = expresion;
    if (plantillaActiva) {
      if (terminoPlantilla?.exprEvaluable) {
        base = `${prefijoPlantilla}${terminoPlantilla.exprEvaluable}`;
      } else if (valN !== '') {
        // Conserva el valor ya tecleado en n/m para no perderlo al cambiar a modo libre
        base = `${prefijoPlantilla}${valN}`;
      } else {
        base = prefijoPlantilla;
      }
    }
    setModoPlantilla(false);
    setPrefijoPlantilla('');
    setExpresion(`${base}${sufijoExtra}`);
    setError(false);
  };

  const actualizarSlot = (slotKey: string, raw: string) => {
    const limpio = raw.replace(/[^0-9]/g, '').slice(0, 6);
    setError(false);
    if (slotKey === 'n') {
      setValN(limpio);
    } else if (slotKey === 'k') {
      setValK(limpio);
    } else if (slotKey.startsWith('d')) {
      const idx = Number(slotKey.slice(1));
      setValDenoms((prev) => prev.map((v, i) => (i === idx ? limpio : v)));
    }
  };

  const obtenerValorSlot = (slotKey: string): string => {
    if (slotKey === 'n') return valN;
    if (slotKey === 'k') return valK;
    if (slotKey.startsWith('d')) {
      const idx = Number(slotKey.slice(1));
      return valDenoms[idx] ?? '';
    }
    return '';
  };

  const listaSlotsActuales = (): string[] => {
    if (!formulaIdActiva) return [];
    if (formulaIdActiva === 'P') return ['n'];
    if (formulaIdActiva === 'PR') {
      return ['n', ...valDenoms.map((_, idx) => `d${idx}`)];
    }
    return ['n', 'k'];
  };

  const enfocarSlot = (slotKey: string) => {
    setSlotActivo(slotKey);
    requestAnimationFrame(() => {
      slotInputRefs.current[slotKey]?.focus();
    });
  };

  const agregar = (token: string) => {
    setError(false);

    if (!plantillaActiva || !formulaIdActiva) {
      setExpresion((prev) => prev + token);
      return;
    }

    // Dígitos rellenan directamente el parámetro activo de la fórmula montada
    if (/^[0-9]$/.test(token)) {
      const actual = obtenerValorSlot(slotActivo);
      actualizarSlot(slotActivo, actual + token);
      return;
    }

    // Si pulsan el botón de la propia fórmula montada (ej. xʸ en VR, nVk en V, nCk en C/CR, n! en P),
    // avanzamos cómodamente al siguiente parámetro en lugar de romper la plantilla
    if (
      (formulaIdActiva === 'VR' && token === '^') ||
      (formulaIdActiva === 'V' && token === 'V') ||
      ((formulaIdActiva === 'C' || formulaIdActiva === 'CR') && token === 'C')
    ) {
      if (slotActivo === 'n') {
        enfocarSlot('k');
      }
      return;
    }
    if (formulaIdActiva === 'P' && token === '!') {
      return;
    }
    if (formulaIdActiva === 'PR' && token === '!') {
      const slots = listaSlotsActuales();
      const idx = slots.indexOf(slotActivo);
      if (idx >= 0 && idx < slots.length - 1) {
        enfocarSlot(slots[idx + 1]);
      }
      return;
    }

    // Operadores aritméticos encadenan otro término de la fórmula (ej. 10^4 × 20^3 o 6V3 + 6V2)
    if (token === '+' || token === '−' || token === '×' || token === '÷') {
      if (formulaIdActiva === 'PR' && token === '÷' && slotActivo === 'n' && valN !== '' && valDenoms.every((d) => d === '')) {
        enfocarSlot('d0');
        return;
      }
      if (terminoPlantilla?.exprEvaluable) {
        setPrefijoPlantilla((prev) => `${prev}${terminoPlantilla.exprEvaluable}${token}`);
        limpiarSlots();
        return;
      }
      if (prefijoPlantilla) {
        setPrefijoPlantilla((prev) =>
          /[+−×÷]$/.test(prev) ? `${prev.slice(0, -1)}${token}` : `${prev}${token}`
        );
        return;
      }
      return;
    }

    // Cualquier otro operador libre pasa a modo libre conservando lo ya introducido
    pasarAModoLibre(token);
  };

  const borrarUltimo = () => {
    setError(false);

    if (!plantillaActiva) {
      setExpresion((prev) => prev.slice(0, -1));
      return;
    }

    const actual = obtenerValorSlot(slotActivo);
    if (actual.length > 0) {
      actualizarSlot(slotActivo, actual.slice(0, -1));
      return;
    }

    const slots = listaSlotsActuales();
    const idxActual = slots.indexOf(slotActivo);
    for (let i = idxActual - 1; i >= 0; i--) {
      const v = obtenerValorSlot(slots[i]);
      if (v.length > 0) {
        setSlotActivo(slots[i]);
        actualizarSlot(slots[i], v.slice(0, -1));
        return;
      }
    }

    if (prefijoPlantilla.length > 0) {
      setPrefijoPlantilla((prev) => prev.slice(0, -1));
    }
  };

  const limpiar = () => {
    setError(false);
    setExpresion('');
    setUltimaExpresion('');
    setPrefijoPlantilla('');
    limpiarSlots();
  };

  const calcular = () => {
    if (!expresionParaEvaluar.trim()) return;
    const val = evaluarExpresionSegura(expresionParaEvaluar);
    if (val === null) {
      setError(true);
      return;
    }
    setError(false);
    setUltimaExpresion(`${expresionParaEvaluar} =`);
    setExpresion(formatearNumero(val));
    if (plantillaActiva) {
      setModoPlantilla(false);
      setPrefijoPlantilla('');
      limpiarSlots();
    }
  };

  const handleSlotKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    slotKey: string
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const slots = listaSlotsActuales();
      const idx = slots.indexOf(slotKey);
      if (idx >= 0 && idx < slots.length - 1) {
        enfocarSlot(slots[idx + 1]);
      } else {
        calcular();
      }
    }
  };

  const agregarDenominadorPR = () => {
    if (valDenoms.length >= 6) return;
    const nuevoIdx = valDenoms.length;
    setValDenoms((prev) => [...prev, '']);
    enfocarSlot(`d${nuevoIdx}`);
  };

  const quitarDenominadorPR = () => {
    if (valDenoms.length <= 2) return;
    const ultimoIdx = valDenoms.length - 1;
    setValDenoms((prev) => prev.slice(0, -1));
    if (slotActivo === `d${ultimoIdx}`) {
      setSlotActivo(`d${ultimoIdx - 1}`);
    }
  };

  const botones: Array<{
    label: string;
    accion: () => void;
    variante?: 'op' | 'igual' | 'limpiar' | 'num';
    ariaLabel?: string;
    title?: string;
    icono?: React.ReactNode;
  }> = [
    { label: 'xʸ', accion: () => agregar('^'), variante: 'op', ariaLabel: 'Potencia', title: 'Potencia / Variaciones con repetición (ej. 8^5)' },
    { label: 'n!', accion: () => agregar('!'), variante: 'op', ariaLabel: 'Factorial', title: 'Factorial / Permutaciones (ej. 8!)' },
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

  const metaActiva = formulaIdActiva ? FORMULA_META[formulaIdActiva] : null;

  const lineaSuperiorPantalla = error
    ? 'Expresión no válida'
    : terminoPlantilla?.avisoInvalido
      ? terminoPlantilla.avisoInvalido
      : ultimaExpresion ||
        (resultadoPrevio !== null && expresionParaEvaluar !== valorParaUsar
          ? `= ${valorParaUsar}`
          : '');

  return (
    <aside
      aria-label="Calculadora auxiliar"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3.5 space-y-3 w-full"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
          Calculadora
        </span>
        <div className="flex items-center gap-1.5">
          {!plantillaActiva && formulaIdActiva && (
            <button
              type="button"
              onClick={montarFormulaManual}
              title={`Montar plantilla ${FORMULA_META[formulaIdActiva].tituloCorto}`}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-950/80 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{FORMULA_META[formulaIdActiva].tituloCorto}</span>
            </button>
          )}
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
      </div>

      {/* Fórmula montada automáticamente desde "Guía según tu selección" */}
      {plantillaActiva && formulaIdActiva && metaActiva && (
        <div className="rounded-lg border border-sky-200 dark:border-sky-800/80 bg-sky-50/80 dark:bg-sky-950/35 p-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Wand2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
              <span className="text-[11px] font-semibold text-sky-800 dark:text-sky-300 shrink-0">
                {metaActiva.tituloCorto}
              </span>
              <span className="text-[10px] font-mono text-sky-700/80 dark:text-sky-400/80 truncate">
                = {metaActiva.plantillaTexto}
              </span>
            </div>
            <button
              type="button"
              onClick={() => pasarAModoLibre()}
              className="text-[10px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 underline underline-offset-2 shrink-0 cursor-pointer"
            >
              Modo libre
            </button>
          </div>

          {formulaIdActiva === 'P' && (
            <div className="flex items-center gap-1.5">
              <label className="flex items-center gap-1.5 flex-1">
                <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
                  n
                </span>
                <input
                  ref={(el) => {
                    slotInputRefs.current['n'] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  value={valN}
                  onFocus={() => setSlotActivo('n')}
                  onChange={(e) => actualizarSlot('n', e.target.value)}
                  onKeyDown={(e) => handleSlotKeyDown(e, 'n')}
                  placeholder="n"
                  aria-label="Valor de n"
                  className={`w-full px-2 py-1 text-sm font-mono font-semibold rounded-md border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                    slotActivo === 'n'
                      ? 'border-sky-500 ring-1 ring-sky-500'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
              </label>
              <span className="text-sm font-mono font-bold text-sky-700 dark:text-sky-300 shrink-0">
                !
              </span>
            </div>
          )}

          {esFormulaDosParams(formulaIdActiva) && (
            <div className="flex items-center gap-1.5">
              <label className="flex items-center gap-1 flex-1 min-w-0">
                <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                  n
                </span>
                <input
                  ref={(el) => {
                    slotInputRefs.current['n'] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  value={valN}
                  onFocus={() => setSlotActivo('n')}
                  onChange={(e) => actualizarSlot('n', e.target.value)}
                  onKeyDown={(e) => handleSlotKeyDown(e, 'n')}
                  placeholder="n"
                  aria-label="Valor de n"
                  className={`w-full min-w-0 px-2 py-1 text-sm font-mono font-semibold rounded-md border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                    slotActivo === 'n'
                      ? 'border-sky-500 ring-1 ring-sky-500'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
              </label>

              {metaActiva.operadorInline && (
                <span className="text-sm font-mono font-bold text-sky-700 dark:text-sky-300 px-0.5 shrink-0">
                  {metaActiva.operadorInline}
                </span>
              )}

              <label className="flex items-center gap-1 flex-1 min-w-0">
                <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                  k
                </span>
                <input
                  ref={(el) => {
                    slotInputRefs.current['k'] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  value={valK}
                  onFocus={() => setSlotActivo('k')}
                  onChange={(e) => actualizarSlot('k', e.target.value)}
                  onKeyDown={(e) => handleSlotKeyDown(e, 'k')}
                  placeholder="k"
                  aria-label="Valor de k"
                  className={`w-full min-w-0 px-2 py-1 text-sm font-mono font-semibold rounded-md border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                    slotActivo === 'k'
                      ? 'border-sky-500 ring-1 ring-sky-500'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                />
              </label>
            </div>
          )}

          {formulaIdActiva === 'PR' && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 flex-1">
                  <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300">
                    m
                  </span>
                  <input
                    ref={(el) => {
                      slotInputRefs.current['n'] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    value={valN}
                    onFocus={() => setSlotActivo('n')}
                    onChange={(e) => actualizarSlot('n', e.target.value)}
                    onKeyDown={(e) => handleSlotKeyDown(e, 'n')}
                    placeholder="total"
                    aria-label="Valor total m"
                    className={`w-full min-w-0 px-2 py-1 text-sm font-mono font-semibold rounded-md border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                      slotActivo === 'n'
                        ? 'border-sky-500 ring-1 ring-sky-500'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  />
                </label>
                <div className="inline-flex items-center gap-1 shrink-0">
                  {valDenoms.length > 2 && (
                    <button
                      type="button"
                      onClick={quitarDenominadorPR}
                      title="Quitar último grupo"
                      aria-label="Quitar último grupo"
                      className="w-6 h-6 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                  )}
                  {valDenoms.length < 6 && (
                    <button
                      type="button"
                      onClick={agregarDenominadorPR}
                      title="Añadir otro grupo repetido"
                      aria-label="Añadir otro grupo repetido"
                      className="w-6 h-6 rounded border border-sky-300 dark:border-sky-800 bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/60 flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {valDenoms.map((val, idx) => {
                  const key = `d${idx}`;
                  const sub = SUBINDICES[idx] ?? String(idx + 1);
                  return (
                    <label key={key} className="flex items-center gap-1">
                      <span className="text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                        n{sub}
                      </span>
                      <input
                        ref={(el) => {
                          slotInputRefs.current[key] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        value={val}
                        onFocus={() => setSlotActivo(key)}
                        onChange={(e) => actualizarSlot(key, e.target.value)}
                        onKeyDown={(e) => handleSlotKeyDown(e, key)}
                        placeholder={`n${sub}`}
                        aria-label={`Repeticiones n${idx + 1}`}
                        className={`w-full min-w-0 px-2 py-1 text-xs font-mono font-semibold rounded-md border bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none ${
                          slotActivo === key
                            ? 'border-sky-500 ring-1 ring-sky-500'
                            : 'border-slate-300 dark:border-slate-700'
                        }`}
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Pantalla */}
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-right space-y-0.5 min-h-[60px] flex flex-col justify-center overflow-hidden">
        <div
          className={`text-[11px] font-mono truncate min-h-[16px] ${
            error || terminoPlantilla?.avisoInvalido
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          {lineaSuperiorPantalla}
        </div>
        <div className="text-lg font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums truncate">
          {plantillaActiva && terminoPlantilla ? (
            <>
              {prefijoPlantilla && <span>{prefijoPlantilla}</span>}
              <span
                className={
                  terminoPlantilla.exprEvaluable
                    ? ''
                    : 'text-slate-400 dark:text-slate-500 font-normal'
                }
              >
                {terminoPlantilla.exprVisual}
              </span>
            </>
          ) : (
            expresion || '0'
          )}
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
