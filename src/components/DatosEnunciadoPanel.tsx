import React from 'react';
import { DatosEnunciado } from '../types';
import { MathText } from './MathText';

interface DatosEnunciadoPanelProps {
  datos: DatosEnunciado;
}

export const DatosEnunciadoPanel: React.FC<DatosEnunciadoPanelProps> = ({ datos }) => {
  if (!datos.items.length) return null;

  const disposicion = datos.disposicion ?? 'tarjetas';
  const titulo = datos.titulo ?? 'Datos del enunciado';

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/70 p-3.5 space-y-2.5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {titulo}
      </p>

      {disposicion === 'tarjetas' ? (
        <div className="flex flex-wrap gap-2.5">
          {datos.items.map((item, idx) => {
            const tono = item.tono ?? 'neutro';
            const cardClasses =
              tono === 'verdadero'
                ? 'border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/30'
                : tono === 'falso'
                  ? 'border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80';

            const valorClasses =
              tono === 'verdadero'
                ? 'font-semibold text-emerald-800 dark:text-emerald-300'
                : tono === 'falso'
                  ? 'font-semibold text-rose-800 dark:text-rose-300'
                  : 'text-slate-800 dark:text-slate-200';

            return (
              <div
                key={idx}
                className={`inline-flex items-baseline gap-2 px-3 py-2 rounded-md border text-sm ${cardClasses}`}
              >
                <span className="font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                  <MathText text={item.clave} disableGlossaryRefs />
                </span>
                <span className="text-slate-400 dark:text-slate-500 select-none">=</span>
                <span className={valorClasses}>
                  <MathText text={item.valor} disableGlossaryRefs />
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <dl className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
          {datos.items.map((item, idx) => (
            <div
              key={idx}
              className="py-1.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
            >
              <dt className="font-semibold text-sky-800 dark:text-sky-300 shrink-0 sm:min-w-[5.5rem]">
                <MathText text={item.clave} disableGlossaryRefs />
              </dt>
              <dd className="text-slate-800 dark:text-slate-200 leading-relaxed">
                <MathText text={item.valor} disableGlossaryRefs />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
};
