import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  CheckCircle2,
} from 'lucide-react';
import { MathText } from './MathText';
import { FlashcardVisual } from './FlashcardVisual';
import type { FlashcardItem } from '../types';

export type { FlashcardItem };

interface FlashcardDeckProps {
  cards: FlashcardItem[];
  cardIdx: number;
  volteada: boolean;
  revisadas: string[];
  onFlip: () => void;
  onPrev: () => void;
  onNext: () => void;
  onShuffle: () => void;
}

const UNIDAD_BADGE_PALETTE = [
  'bg-sky-100/90 text-sky-800 border-sky-200/80 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800/70',
  'bg-indigo-100/90 text-indigo-800 border-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/70',
  'bg-amber-100/90 text-amber-800 border-amber-200/80 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/70',
  'bg-emerald-100/90 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/70',
  'bg-rose-100/90 text-rose-800 border-rose-200/80 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/70',
  'bg-violet-100/90 text-violet-800 border-violet-200/80 dark:bg-violet-950/70 dark:text-violet-300 dark:border-violet-800/70',
];

const UNIDAD_BADGE_STYLES: Record<string, string> = {
  'unidad-1': UNIDAD_BADGE_PALETTE[0],
  'unidad-2': UNIDAD_BADGE_PALETTE[1],
  'unidad-3': UNIDAD_BADGE_PALETTE[2],
  'unidad-4': UNIDAD_BADGE_PALETTE[3],
  'unidad-5': UNIDAD_BADGE_PALETTE[4],
  'unidad-6': UNIDAD_BADGE_PALETTE[5],
};

function getUnidadBadgeStyle(unidadId: string): string {
  if (UNIDAD_BADGE_STYLES[unidadId]) return UNIDAD_BADGE_STYLES[unidadId];
  const parsed = Number.parseInt(unidadId.replace(/\D+/g, ''), 10);
  if (Number.isFinite(parsed) && parsed > 0) {
    return UNIDAD_BADGE_PALETTE[(parsed - 1) % UNIDAD_BADGE_PALETTE.length];
  }
  return UNIDAD_BADGE_PALETTE[0];
}

function getUnidadLabel(unidadId: string): string {
  const num = unidadId.replace('unidad-', '');
  return `U${num}`;
}

type ContentBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: Array<{ num: string; text: string }> };

function parseFlashcardBlocks(raw: string): ContentBlock[] {
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const blocks: ContentBlock[] = [];

  for (const line of lines) {
    const bulletMatch = line.match(/^-\s+(.*)$/);
    if (bulletMatch) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === 'ul') {
        prev.items.push(bulletMatch[1]);
      } else {
        blocks.push({ kind: 'ul', items: [bulletMatch[1]] });
      }
      continue;
    }

    const numMatch = line.match(/^(\d+[).])\s+(.*)$/);
    if (numMatch) {
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === 'ol') {
        prev.items.push({ num: numMatch[1], text: numMatch[2] });
      } else {
        blocks.push({ kind: 'ol', items: [{ num: numMatch[1], text: numMatch[2] }] });
      }
      continue;
    }

    blocks.push({ kind: 'paragraph', text: line });
  }

  return blocks;
}

const FlashcardAnswerContent: React.FC<{ text: string; compact?: boolean }> = ({
  text,
  compact = false,
}) => {
  const blocks = parseFlashcardBlocks(text);

  return (
    <div
      className={`space-y-2 leading-relaxed text-slate-800 dark:text-slate-100 ${
        compact ? 'text-sm sm:text-[15px]' : 'text-base sm:text-[17px]'
      }`}
    >
      {blocks.map((block, bIdx) => {
        if (block.kind === 'ul') {
          return (
            <ul key={bIdx} className="space-y-2">
              {block.items.map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400 mt-[0.62rem] shrink-0"
                  />
                  <span className="min-w-0">
                    <MathText text={item} disableGlossaryRefs />
                  </span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.kind === 'ol') {
          return (
            <ol key={bIdx} className="space-y-2">
              {block.items.map((item, iIdx) => (
                <li key={iIdx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 mt-1 shrink-0 tabular-nums">
                    {item.num}
                  </span>
                  <span className="min-w-0">
                    <MathText text={item.text} disableGlossaryRefs />
                  </span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={bIdx}>
            <MathText text={block.text} disableGlossaryRefs />
          </p>
        );
      })}
    </div>
  );
};

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  cards,
  cardIdx,
  volteada,
  revisadas,
  onFlip,
  onPrev,
  onNext,
  onShuffle,
}) => {
  const [navAnim, setNavAnim] = useState<'next' | 'prev' | 'shuffle' | null>(null);
  const [animTick, setAnimTick] = useState(0);

  const cardActual = cards[cardIdx];

  const handlePrev = () => {
    setNavAnim('prev');
    setAnimTick((t) => t + 1);
    onPrev();
  };

  const handleNext = () => {
    setNavAnim('next');
    setAnimTick((t) => t + 1);
    onNext();
  };

  const handleShuffle = () => {
    setNavAnim('shuffle');
    setAnimTick((t) => t + 1);
    onShuffle();
  };

  // Atajos de teclado: ← / → para navegar, Espacio para voltear
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setNavAnim('next');
        setAnimTick((t) => t + 1);
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setNavAnim('prev');
        setAnimTick((t) => t + 1);
        onPrev();
      } else if (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A') {
        e.preventDefault();
        onFlip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onFlip, onNext, onPrev]);

  if (!cardActual) return null;

  const revisada = revisadas.includes(cardActual.id);
  const revisadasEnMazo = cards.filter((c) => revisadas.includes(c.id)).length;
  const unidadLabel = getUnidadLabel(cardActual.unidadId);
  const unidadBadgeClass = getUnidadBadgeStyle(cardActual.unidadId);

  const cardNumberPadded = String(cardIdx + 1).padStart(2, '0');
  const totalPadded = String(cards.length).padStart(2, '0');

  const animClass =
    navAnim === 'next'
      ? 'animate-card-next'
      : navAnim === 'prev'
        ? 'animate-card-prev'
        : navAnim === 'shuffle'
          ? 'animate-card-shuffle'
          : '';

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Barra superior del mazo */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2.5">
          <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
            {cardNumberPadded} / {totalPadded}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Revisadas: {revisadasEnMazo}/{cards.length}
          </span>
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          Barajar mazo
        </button>
      </div>

      {/* Escena 3D con mazo apilado detrás */}
      <div className="relative pt-1 pb-4 px-1 sm:px-2">
        {/* Carta trasera 2 (profundidad del mazo) */}
        {cards.length > 2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 sm:inset-x-8 top-4 bottom-0.5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-100/90 dark:bg-slate-900/60 shadow-xs rotate-[-1.1deg]"
          />
        )}

        {/* Carta trasera 1 (inmediatamente debajo) */}
        {cards.length > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3.5 sm:inset-x-5 top-2.5 bottom-2 rounded-2xl border border-slate-200/95 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/85 shadow-sm rotate-[0.8deg]"
          />
        )}

        {/* Carta activa con efecto flip-flop 3D */}
        <div
          key={`${cardActual.id}-${animTick}`}
          className={`flashcard-scene relative z-10 ${animClass}`}
        >
          <div
            role="button"
            tabIndex={0}
            aria-pressed={volteada}
            aria-label={
              volteada
                ? 'Tarjeta volteada mostrando la respuesta. Pulsa para ver la pregunta.'
                : 'Tarjeta mostrando la pregunta. Pulsa para voltear y ver la respuesta.'
            }
            onClick={onFlip}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onFlip();
              }
            }}
            className="group block w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-slate-950 rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className={`flashcard-flipper ${volteada ? 'is-flipped' : ''}`}>
              {/* ========== CARA FRONTAL (PREGUNTA) ========== */}
              <div className="flashcard-face flashcard-face-front relative rounded-2xl border border-slate-200/95 dark:border-slate-700/90 bg-[#fffdf9] dark:bg-slate-900 shadow-[0_18px_38px_-14px_rgba(15,23,42,0.18),0_4px_12px_-4px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_42px_-14px_rgba(0,0,0,0.65)] min-h-[320px] md:min-h-[350px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden">
                {/* Marco interior fino tipo naipe / ficha de estudio */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-xl border border-slate-200/70 dark:border-slate-800/90"
                />

                {/* Encabezado de la carta */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md border shrink-0 ${unidadBadgeClass}`}
                    >
                      {unidadLabel}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                      {cardActual.categoria}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0">
                    Pregunta
                  </span>
                </div>

                {/* Contenido central (Pregunta) */}
                <div className="relative z-10 my-7 sm:my-9 px-1 sm:px-3 text-center">
                  <div className="font-serif text-xl sm:text-2xl leading-snug text-slate-900 dark:text-slate-50">
                    <MathText text={cardActual.frente} block disableGlossaryRefs />
                  </div>
                </div>

                {/* Pie de la carta */}
                <div className="relative z-10 flex items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800/90 text-xs text-slate-400 dark:text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium text-sky-700/90 dark:text-sky-400/90">
                    <RotateCw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-45" />
                    Pulsa para girar
                  </span>

                  <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                    {revisada ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-700 dark:text-emerald-400">Revisada</span>
                      </>
                    ) : (
                      <span>#{cardNumberPadded}</span>
                    )}
                  </span>
                </div>
              </div>

              {/* ========== CARA TRASERA (RESPUESTA) ========== */}
              <div className="flashcard-face flashcard-face-back relative rounded-2xl border border-sky-300/90 dark:border-sky-800/80 bg-gradient-to-br from-sky-50 via-white to-slate-50 dark:from-slate-900 dark:via-[#0e1a2b] dark:to-slate-900 shadow-[0_18px_38px_-14px_rgba(2,132,199,0.22),0_4px_12px_-4px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_42px_-14px_rgba(0,0,0,0.7)] min-h-[320px] md:min-h-[350px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden">
                {/* Marco interior fino azulado para distinguir el reverso */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-2.5 rounded-xl border border-sky-200/80 dark:border-sky-800/50"
                />

                {/* Encabezado del reverso */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 text-[11px] font-mono font-semibold rounded-md bg-sky-600 text-white dark:bg-sky-500/20 dark:text-sky-300 dark:border dark:border-sky-700/70 shrink-0">
                      Respuesta
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                      {unidadLabel} · {cardActual.categoria}
                    </span>
                  </div>

                  <span className="font-mono text-[11px] text-sky-700/70 dark:text-sky-400/70 shrink-0">
                    #{cardNumberPadded}
                  </span>
                </div>

                {/* Contenido central (Respuesta) */}
                <div className="relative z-10 my-5 sm:my-6 px-1 sm:px-3 space-y-4">
                  <FlashcardAnswerContent text={cardActual.reverso} />

                  {cardActual.ejemplo && (
                    <div className="rounded-xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50 px-3.5 py-3 space-y-1.5">
                      <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                        Ejemplo
                      </div>
                      <FlashcardAnswerContent text={cardActual.ejemplo} compact />
                    </div>
                  )}

                  {cardActual.visual && (
                    <div className="rounded-xl bg-white/85 dark:bg-slate-950/55 border border-sky-200/70 dark:border-sky-800/50 px-3 py-3">
                      <FlashcardVisual id={cardActual.visual} />
                    </div>
                  )}
                </div>

                {/* Pie del reverso */}
                <div className="relative z-10 flex items-center justify-between gap-3 pt-3 border-t border-sky-200/70 dark:border-sky-900/70 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5 font-medium text-sky-700 dark:text-sky-400">
                    <RotateCw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-45" />
                    Pulsa para volver al frente
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Revisada
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controles de navegación */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Anterior
        </button>

        <button
          type="button"
          onClick={onFlip}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer shadow-xs"
        >
          <RotateCw className="w-3.5 h-3.5" />
          {volteada ? 'Ver frente' : 'Girar carta'}
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          Siguiente
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <p className="text-center text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block">
        Atajos: <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 font-mono text-[10px]">Espacio</kbd> girar ·{' '}
        <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 font-mono text-[10px]">←</kbd>{' '}
        <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 font-mono text-[10px]">→</kbd> cambiar carta
      </p>
    </div>
  );
};
