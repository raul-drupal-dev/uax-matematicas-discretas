import React from 'react';
import { Star } from 'lucide-react';

interface ImportanteBadgeProps {
  referencia?: string;
  size?: 'xs' | 'sm';
}

export const ImportanteBadge: React.FC<ImportanteBadgeProps> = ({
  referencia,
  size = 'sm',
}) => {
  const sizeClasses =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[10px] gap-1'
      : 'px-2 py-0.5 text-[11px] gap-1';

  return (
    <span
      title={
        referencia
          ? `Marcado como IMPORTANTE por el profesor (${referencia})`
          : 'Marcado como IMPORTANTE por el profesor en los ejercicios resueltos'
      }
      className={`inline-flex items-center font-bold uppercase tracking-wide rounded-md border border-amber-500/80 dark:border-amber-500/70 bg-amber-400/25 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 shadow-2xs whitespace-nowrap ${sizeClasses}`}
    >
      <Star className={`${size === 'xs' ? 'w-2.5 h-2.5' : 'w-3 h-3'} fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400 shrink-0`} />
      <span>Importante</span>
      {referencia && (
        <span className="font-mono font-semibold normal-case opacity-90">
          · {referencia}
        </span>
      )}
    </span>
  );
};
