import React, { useMemo } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Layers,
  Moon,
  Sun,
} from 'lucide-react';
import {
  CURSOS,
  obtenerAsignaturasDeCurso,
  obtenerTodasLasPreguntas,
  obtenerTodosLosApartados,
  obtenerUnidadesDisponibles,
} from '../data';
import { AcentoAsignatura, AsignaturaData } from '../types';
import { cargarProgreso } from '../utils/storage';

interface HubViewProps {
  tema: 'claro' | 'oscuro';
  onToggleTema: () => void;
  onSeleccionarAsignatura: (asignaturaId: string) => void;
}

const ACCENT_STYLES: Record<
  AcentoAsignatura,
  {
    badge: string;
    bar: string;
    hoverBorder: string;
  }
> = {
  sky: {
    badge:
      'bg-sky-50 text-sky-800 border-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/70',
    bar: 'bg-sky-600 dark:bg-sky-500',
    hoverBorder: 'hover:border-sky-400 dark:hover:border-sky-600',
  },
  emerald: {
    badge:
      'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
    bar: 'bg-emerald-600 dark:bg-emerald-500',
    hoverBorder: 'hover:border-emerald-400 dark:hover:border-emerald-600',
  },
  indigo: {
    badge:
      'bg-indigo-50 text-indigo-800 border-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/70',
    bar: 'bg-indigo-600 dark:bg-indigo-500',
    hoverBorder: 'hover:border-indigo-400 dark:hover:border-indigo-600',
  },
  amber: {
    badge:
      'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
    bar: 'bg-amber-600 dark:bg-amber-500',
    hoverBorder: 'hover:border-amber-400 dark:hover:border-amber-600',
  },
  rose: {
    badge:
      'bg-rose-50 text-rose-800 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
    bar: 'bg-rose-600 dark:bg-rose-500',
    hoverBorder: 'hover:border-rose-400 dark:hover:border-rose-600',
  },
  violet: {
    badge:
      'bg-violet-50 text-violet-800 border-violet-200/80 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800/70',
    bar: 'bg-violet-600 dark:bg-violet-500',
    hoverBorder: 'hover:border-violet-400 dark:hover:border-violet-600',
  },
};

const SubjectCard: React.FC<{
  asignatura: AsignaturaData;
  onAbrir: () => void;
}> = ({ asignatura, onAbrir }) => {
  const stats = useMemo(() => {
    const progreso = cargarProgreso(asignatura.meta.storageKey, asignatura.meta.id);
    const unidades = obtenerUnidadesDisponibles(asignatura).length;
    const preguntas = obtenerTodasLasPreguntas(asignatura, undefined, progreso.preguntasGeneradas);
    const apartados = obtenerTodosLosApartados(asignatura);

    const dominadasPool = preguntas.filter(
      (p) => progreso.preguntasEstado[p.id]?.dominada
    ).length;
    const dominadosEj = apartados.filter(
      (a) => progreso.ejerciciosEstado[a.id] === 'dominado'
    ).length;

    const pctPool = preguntas.length > 0 ? Math.round((dominadasPool / preguntas.length) * 100) : 0;
    const pctEj = apartados.length > 0 ? Math.round((dominadosEj / apartados.length) * 100) : 0;

    return {
      unidades,
      totalUnidades: asignatura.temario.unidades.length,
      totalPreguntas: preguntas.length,
      dominadasPool,
      pctPool,
      totalApartados: apartados.length,
      dominadosEj,
      pctEj,
    };
  }, [asignatura]);

  const accent = ACCENT_STYLES[asignatura.meta.acento] ?? ACCENT_STYLES.sky;

  return (
    <button
      type="button"
      onClick={onAbrir}
      className={`group text-left w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 transition-all shadow-xs hover:shadow-md cursor-pointer flex flex-col justify-between gap-5 ${accent.hoverBorder}`}
    >
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-md border ${accent.badge}`}
          >
            {asignatura.meta.curso}º Curso
          </span>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {stats.unidades}/{stats.totalUnidades} unidades
          </span>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-serif text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
            {asignatura.meta.nombre}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Prof. {asignatura.meta.profesor}
          </p>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
          {asignatura.meta.descripcion}
        </p>
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800/90">
        {/* Métricas rápidas */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <BookOpen className="w-3.5 h-3.5 text-slate-400" />
            {stats.totalPreguntas} preguntas
          </span>
          {stats.totalApartados > 0 && (
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <ClipboardCheck className="w-3.5 h-3.5 text-slate-400" />
              {stats.totalApartados} apartados
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            {asignatura.meta.modulosActivos.length} módulos
          </span>
        </div>

        {/* Progreso aislado */}
        <div className="space-y-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500 dark:text-slate-400">Pool dominado</span>
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                {stats.pctPool}% ({stats.dominadasPool}/{stats.totalPreguntas})
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all ${accent.bar}`}
                style={{ width: `${stats.pctPool}%` }}
              />
            </div>
          </div>

          {stats.totalApartados > 0 && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">Ejercicios dominados</span>
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                  {stats.pctEj}% ({stats.dominadosEj}/{stats.totalApartados})
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all"
                  style={{ width: `${stats.pctEj}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-1 text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
          <span>Abrir asignatura</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </div>
      </div>
    </button>
  );
};

export const HubView: React.FC<HubViewProps> = ({
  tema,
  onToggleTema,
  onSeleccionarAsignatura,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      {/* Cabecera limpia del portal */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <GraduationCap className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
            <span className="font-serif text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50 truncate">
              uax estudio
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTema}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {tema === 'oscuro' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span>Modo claro</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-600" />
                <span>Modo oscuro</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-12">
        {/* Intro editorial */}
        <section className="space-y-3 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-wider text-sky-700 dark:text-sky-400">
            Universidad Alfonso X el Sabio · Grado en IA y Computación
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
            Mis asignaturas
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Cada asignatura mantiene su propio temario, ejercicios, juegos, tests, glosario y
            progreso local completamente separados.
          </p>
        </section>

        {/* Secciones por curso (Primero, Segundo, ...) */}
        <div className="space-y-10">
          {CURSOS.map((curso) => {
            const asignaturasCurso = obtenerAsignaturasDeCurso(curso.numero);
            return (
              <section key={curso.numero} className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-baseline gap-3">
                    <h2 className="font-serif text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                      {curso.nombre}
                    </h2>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {curso.etiquetaCorta}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {asignaturasCurso.length === 1
                      ? '1 asignatura'
                      : `${asignaturasCurso.length} asignaturas`}
                  </span>
                </div>

                {asignaturasCurso.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {asignaturasCurso.map((asig) => (
                      <SubjectCard
                        key={asig.meta.id}
                        asignatura={asig}
                        onAbrir={() => onSeleccionarAsignatura(asig.meta.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 p-8 text-center space-y-1.5">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Espacio listo para asignaturas de {curso.nombre.toLowerCase()}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Cuando añadas una asignatura de {curso.etiquetaCorta.toLowerCase()}, aparecerá
                      aquí con su progreso y datos totalmente aislados.
                    </p>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>UAX Estudio · Plataforma multi-asignatura sin base de datos</span>
          <span>Progreso guardado localmente por asignatura</span>
        </div>
      </footer>
    </div>
  );
};
