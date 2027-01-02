import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Lock,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Eye,
  EyeOff,
  Ban,
} from 'lucide-react';
import { useSubject } from '../context/SubjectContext';
import { BloqueTeoria } from '../types';
import { MathText, MathFormula } from './MathText';
import {
  FunctionMappingDiagram,
  VennTwoSetsDiagram,
  VennThreeSetsDiagram,
} from './SvgDiagrams';
import { CombinatoricsDecisionTreeCard } from './CombinatoricsHelper';
import { TheoryGraphDiagram } from './GraphDiagrams';

interface TemarioViewProps {
  unidadSeleccionada: string;
  onSeleccionarUnidad: (unidadId: string) => void;
  onIrAEjercicios: () => void;
  bloqueDestacadoId?: string | null;
}

const TIPO_LABEL: Record<BloqueTeoria['tipo'], string> = {
  definicion: 'Definición',
  teorema: 'Teorema',
  ejemplo: 'Ejemplo',
  nota: 'Nota del temario',
  tabla: 'Tabla',
  leyes: 'Leyes y propiedades',
  diagrama: 'Diagrama interactivo',
};

const TIPO_SURFACE: Record<BloqueTeoria['tipo'], string> = {
  definicion:
    'bg-white dark:bg-slate-900 border-sky-200/80 dark:border-sky-900/60',
  teorema:
    'bg-sky-50/40 dark:bg-sky-950/20 border-sky-300/80 dark:border-sky-800/70',
  ejemplo:
    'bg-amber-50/40 dark:bg-amber-950/15 border-amber-200/75 dark:border-amber-900/50',
  nota: 'bg-slate-100/70 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800',
  tabla: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
  leyes: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
  diagrama: 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800',
};

const TIPO_KICKER_COLOR: Record<BloqueTeoria['tipo'], string> = {
  definicion: 'text-sky-700 dark:text-sky-400',
  teorema: 'text-sky-800 dark:text-sky-300',
  ejemplo: 'text-amber-800 dark:text-amber-400',
  nota: 'text-slate-600 dark:text-slate-400',
  tabla: 'text-slate-700 dark:text-slate-300',
  leyes: 'text-sky-700 dark:text-sky-400',
  diagrama: 'text-emerald-700 dark:text-emerald-400',
};

export const TemarioView: React.FC<TemarioViewProps> = ({
  unidadSeleccionada,
  onSeleccionarUnidad,
  onIrAEjercicios,
  bloqueDestacadoId,
}) => {
  const { temario, teoriaPorUnidad, poolPorUnidad } = useSubject();
  const [busqueda, setBusqueda] = useState('');
  const [solucionesVisibles, setSolucionesVisibles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!bloqueDestacadoId) return;
    setBusqueda('');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`bloque-${bloqueDestacadoId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [bloqueDestacadoId]);

  const teoria = teoriaPorUnidad[unidadSeleccionada];

  const toggleSubSolucion = (key: string) => {
    setSolucionesVisibles((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleBloqueCompleto = (bloqueId: string, total: number, abrir: boolean) => {
    setSolucionesVisibles((prev) => {
      const next = { ...prev };
      for (let i = 0; i < total; i++) {
        next[`${bloqueId}-${i}`] = abrir;
      }
      return next;
    });
  };

  const seccionesFiltradas = useMemo(() => {
    if (!teoria) return [];
    const q = busqueda.trim().toLowerCase();
    if (!q) return teoria.secciones;

    return teoria.secciones
      .map((sec) => {
        const secMatch =
          sec.titulo.toLowerCase().includes(q) ||
          sec.resumen.toLowerCase().includes(q) ||
          sec.diapositivas.toLowerCase().includes(q);
        if (secMatch) return sec;

        const bloques = sec.bloques.filter((b) => {
          const textoPlano = [
            b.titulo,
            b.contenido ?? '',
            b.formulaDestacada ?? '',
            b.referenciaEjercicio ?? '',
            `diapositiva ${b.diapositiva}`,
            ...(b.lista ?? []),
            ...(b.subEjemplos?.flatMap((s) => [s.enunciado, s.resultado, ...s.pasos]) ?? []),
            ...(b.leyes?.flatMap((l) => [l.nombre, ...l.formulas]) ?? []),
            ...(b.tabla?.filas.flatMap((f) => f.celdas) ?? []),
          ]
            .join(' ')
            .toLowerCase();
          return textoPlano.includes(q);
        });

        return { ...sec, bloques };
      })
      .filter((sec) => sec.bloques.length > 0);
  }, [teoria, busqueda]);

  const totalBloquesVisibles = seccionesFiltradas.reduce((acc, s) => acc + s.bloques.length, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Navegación lateral por unidades y secciones */}
      <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-6">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
            Unidades del curso
          </p>
          <div className="space-y-1">
            {temario.unidades.map((u) => {
              const activa = u.id === unidadSeleccionada;
              const tieneTeoriaUnidad = Boolean(teoriaPorUnidad[u.id]);
              const numPreguntasUnidad = poolPorUnidad[u.id]?.preguntas.length ?? 0;
              const subtituloEstado = !u.disponible
                ? u.estado
                : !tieneTeoriaUnidad
                  ? numPreguntasUnidad > 0
                    ? `${numPreguntasUnidad} tests · Teoría pendiente`
                    : 'Teoría pendiente'
                  : (u.totalEjercicios ?? 0) > 0
                    ? `${u.totalEjercicios} ejercicios · Teoría completa`
                    : 'Teoría completa';
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => u.disponible && onSeleccionarUnidad(u.id)}
                  disabled={!u.disponible}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center justify-between gap-2 ${
                    activa
                      ? 'bg-slate-900 text-white dark:bg-sky-600 dark:text-white cursor-pointer'
                      : u.disponible
                        ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 cursor-pointer'
                        : 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">
                      {u.disponible ? u.titulo : `Unidad ${u.numero}`}
                    </div>
                    <div
                      className={`text-xs truncate mt-0.5 ${
                        activa
                          ? 'text-slate-300 dark:text-sky-100'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {subtituloEstado}
                    </div>
                  </div>
                  {!u.disponible && <Lock className="w-3.5 h-3.5 shrink-0 opacity-70" />}
                </button>
              );
            })}
          </div>
        </div>

        {teoria && (
          <div className="hidden lg:block pt-5 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
              Índice de la unidad
            </p>
            <nav className="space-y-1">
              {teoria.secciones.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="block px-2.5 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/70 rounded-md transition-colors"
                >
                  <span className="font-medium block">{sec.titulo}</span>
                </a>
              ))}
            </nav>
          </div>
        )}
      </aside>

      {/* Contenido principal de teoría */}
      <div className="lg:col-span-9 space-y-8">
        {teoria ? (
          <>
            {/* Cabecera y buscador interno */}
            <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{temario.universidad}</span>
                <span aria-hidden="true">·</span>
                <span>Prof. {temario.profesor}</span>
                <span aria-hidden="true">·</span>
                <span>Temario oficial</span>
              </div>

              <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                {teoria.titulo}
              </h1>

              <div className="relative max-w-xl">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar definiciones, símbolos, leyes o ejemplos..."
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40 focus:border-sky-500 transition-colors"
                />
              </div>

              {busqueda.trim() && (
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Mostrando {totalBloquesVisibles} bloques coincidentes con «{busqueda.trim()}».
                </p>
              )}
            </div>

            {/* Secciones de teoría */}
            {seccionesFiltradas.length === 0 ? (
              <div className="py-16 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No se encontraron resultados para «{busqueda.trim()}» en la teoría oficial.
                </p>
                <button
                  type="button"
                  onClick={() => setBusqueda('')}
                  className="mt-3 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white dark:bg-sky-600 cursor-pointer"
                >
                  Limpiar búsqueda
                </button>
              </div>
            ) : (
              seccionesFiltradas.map((sec) => (
                <section key={sec.id} id={sec.id} className="space-y-5 scroll-mt-24">
                  <div className="space-y-1">
                    <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-slate-50">
                      {sec.titulo}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
                      <MathText text={sec.resumen} />
                    </p>
                  </div>

                  <div className="space-y-4">
                    {sec.bloques.map((bloque) => {
                      const todosAbiertos =
                        bloque.subEjemplos &&
                        bloque.subEjemplos.every((_, idx) => solucionesVisibles[`${bloque.id}-${idx}`]);

                      const destacado = bloqueDestacadoId === bloque.id;

                      return (
                        <article
                          key={bloque.id}
                          id={`bloque-${bloque.id}`}
                          className={`rounded-xl border p-5 md:p-6 space-y-3.5 scroll-mt-24 transition-shadow ${
                            bloque.fueraDeExamen
                              ? 'bg-slate-50/85 dark:bg-slate-900/60 border-slate-300/90 dark:border-slate-700'
                              : TIPO_SURFACE[bloque.tipo]
                          } ${
                            destacado ? 'ring-2 ring-sky-500/70 dark:ring-sky-400/70' : ''
                          }`}
                        >
                          {/* Encabezado limpio sin pills */}
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span
                                className={`font-semibold ${
                                  bloque.fueraDeExamen
                                    ? 'text-slate-600 dark:text-slate-400'
                                    : TIPO_KICKER_COLOR[bloque.tipo]
                                }`}
                              >
                                {TIPO_LABEL[bloque.tipo]}
                              </span>
                              {bloque.fueraDeExamen && (
                                <>
                                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                                    ·
                                  </span>
                                  <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
                                    <Ban className="w-3.5 h-3.5" />
                                    <span>Fuera del examen</span>
                                  </span>
                                </>
                              )}
                            </div>

                            {bloque.referenciaEjercicio && (
                              <button
                                type="button"
                                onClick={onIrAEjercicios}
                                className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                              >
                                <span>Practicar: {bloque.referenciaEjercicio}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <h3 className="text-base md:text-lg font-semibold text-slate-900 dark:text-slate-100">
                            <MathText text={bloque.titulo} />
                          </h3>

                          {bloque.contenido && (
                            <div className="text-sm md:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                              <MathText text={bloque.contenido} block />
                            </div>
                          )}

                          {bloque.formulaDestacada && (
                            <div className="py-2 px-4 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 text-slate-900 dark:text-slate-100">
                              <MathFormula formula={bloque.formulaDestacada} display />
                            </div>
                          )}

                          {bloque.lista && (
                            <ul className="space-y-2 text-sm md:text-[15px] text-slate-700 dark:text-slate-300 list-disc pl-5">
                              {bloque.lista.map((item, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  <MathText text={item} />
                                </li>
                              ))}
                            </ul>
                          )}

                          {/* Matriz 6x6 del producto cartesiano de dos dados (Diapositiva 22) */}
                          {bloque.gridCartesiano && (
                            <div className="overflow-x-auto pt-1">
                              <table className="w-full max-w-xl text-center border-collapse font-mono text-xs md:text-sm tabular-nums">
                                <tbody>
                                  {bloque.gridCartesiano.filas.map((f) => (
                                    <tr key={f}>
                                      {bloque.gridCartesiano!.columnas.map((c) => (
                                        <td
                                          key={`${f}-${c}`}
                                          className="border border-amber-200/80 dark:border-amber-900/50 py-1.5 px-2 text-slate-800 dark:text-slate-200 bg-white/70 dark:bg-slate-900/50"
                                        >
                                          ({f}, {c})
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {/* Tablas (comparativas o tablas de verdad) */}
                          {bloque.tabla && (
                            <div className="overflow-x-auto pt-1">
                              {bloque.tabla.compacta ? (
                                <table className="w-auto min-w-[260px] text-center border-collapse text-sm border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                                  <thead>
                                    <tr className="bg-slate-100/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                                      {bloque.tabla.encabezados.map((h, idx) => (
                                        <th
                                          key={idx}
                                          className={`py-2 px-4 font-semibold text-slate-900 dark:text-slate-100 border-r last:border-r-0 border-slate-200 dark:border-slate-700 ${
                                            idx === bloque.tabla!.encabezados.length - 1
                                              ? 'bg-sky-50/80 dark:bg-sky-950/40'
                                              : ''
                                          }`}
                                        >
                                          <MathText text={h} disableGlossaryRefs />
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                                    {bloque.tabla.filas.map((fila, idx) => (
                                      <tr
                                        key={idx}
                                        className="bg-white dark:bg-slate-900/60"
                                      >
                                        {fila.celdas.map((celda, cIdx) => (
                                          <td
                                            key={cIdx}
                                            className={`py-2 px-4 border-r last:border-r-0 border-slate-200 dark:border-slate-800 ${
                                              cIdx === fila.celdas.length - 1
                                                ? 'font-semibold text-sky-900 dark:text-sky-300 bg-sky-50/40 dark:bg-sky-950/20'
                                                : 'text-slate-700 dark:text-slate-300'
                                            }`}
                                          >
                                            <MathText text={celda} disableGlossaryRefs />
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : (
                                <table className="w-full text-left border-collapse text-sm">
                                  <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800">
                                      {bloque.tabla.encabezados.map((h, idx) => (
                                        <th
                                          key={idx}
                                          className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-slate-100"
                                        >
                                          <MathText text={h} disableGlossaryRefs />
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                                    {bloque.tabla.filas.map((fila, idx) => (
                                      <tr key={idx}>
                                        {fila.celdas.map((celda, cIdx) => (
                                          <td
                                            key={cIdx}
                                            className={`py-3 pr-4 align-top leading-relaxed ${
                                              cIdx === 0
                                                ? 'w-56 text-slate-900 dark:text-slate-100'
                                                : 'text-slate-700 dark:text-slate-300'
                                            }`}
                                          >
                                            <MathText text={celda} />
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                            </div>
                          )}

                          {/* Las 8 leyes de conjuntos (Diapositivas 19-20) */}
                          {bloque.leyes && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                              {bloque.leyes.map((ley) => (
                                <div
                                  key={ley.numero}
                                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2"
                                >
                                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                    <span className="font-mono text-sky-700 dark:text-sky-400 mr-1.5 tabular-nums">
                                      {ley.numero}.
                                    </span>
                                    {ley.nombre}
                                  </div>
                                  <div className="space-y-1 text-sm text-slate-800 dark:text-slate-200">
                                    {ley.formulas.map((f, idx) => (
                                      <div key={idx} className="overflow-x-auto py-0.5">
                                        <MathFormula formula={f} />
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Diagramas SVG interactivos */}
                          {bloque.diagramaId === 'mapeo-funciones' && <FunctionMappingDiagram />}
                          {bloque.diagramaId === 'venn-teoria-2' && <VennTwoSetsDiagram />}
                          {bloque.diagramaId === 'venn-teoria-3' && (
                            <VennThreeSetsDiagram preset="venn-teoria-3" />
                          )}
                          {bloque.diagramaId === 'arbol-combinatoria' && (
                            <CombinatoricsDecisionTreeCard />
                          )}
                          {(bloque.diagramaId === 'grafo-vs-digrafo' ||
                            bloque.diagramaId === 'tipos-grafos' ||
                            bloque.diagramaId === 'conexo-vs-disconexo' ||
                            bloque.diagramaId === 'euler-ejemplo-subgrafos' ||
                            bloque.diagramaId === 'planos-k5-k33') && (
                            <TheoryGraphDiagram id={bloque.diagramaId} />
                          )}

                          {/* Ejemplos con solución oculta por defecto (Diapos 8, 9, 10, 12, 13, 14 y 23) */}
                          {bloque.subEjemplos && (
                            <div className="space-y-3 pt-2">
                              {bloque.subEjemplos.length > 1 && (
                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      toggleBloqueCompleto(
                                        bloque.id,
                                        bloque.subEjemplos!.length,
                                        !todosAbiertos
                                      )
                                    }
                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                                  >
                                    {todosAbiertos ? (
                                      <>
                                        <EyeOff className="w-3.5 h-3.5" />
                                        Ocultar todas las soluciones
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-3.5 h-3.5" />
                                        Mostrar todas las soluciones
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}

                              <div className="divide-y divide-amber-200/60 dark:divide-amber-900/40 border border-amber-200/70 dark:border-amber-900/40 rounded-lg bg-white/80 dark:bg-slate-900/70">
                                {bloque.subEjemplos.map((sub, idx) => {
                                  const key = `${bloque.id}-${idx}`;
                                  const abierta = Boolean(solucionesVisibles[key]);
                                  return (
                                    <div key={key} className="p-4 space-y-3">
                                      <div className="flex items-start justify-between gap-4">
                                        <div className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                                          <span className="font-mono font-semibold text-amber-800 dark:text-amber-400 mr-2">
                                            {sub.etiqueta}.
                                          </span>
                                          <MathText text={sub.enunciado} />
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() => toggleSubSolucion(key)}
                                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                                        >
                                          <span>{abierta ? 'Ocultar solución' : 'Ver solución'}</span>
                                          {abierta ? (
                                            <ChevronUp className="w-3.5 h-3.5" />
                                          ) : (
                                            <ChevronDown className="w-3.5 h-3.5" />
                                          )}
                                        </button>
                                      </div>

                                      {abierta && (
                                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                                          <ol className="list-decimal pl-5 space-y-1.5">
                                            {sub.pasos.map((paso, pIdx) => (
                                              <li key={pIdx} className="leading-relaxed">
                                                <MathText text={paso} />
                                              </li>
                                            ))}
                                          </ol>
                                          <div className="pt-2 text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                                            Resultado: <MathText text={sub.resultado} />
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {bloque.fueraDeExamen && (
                            <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/50 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-2">
                              <Ban className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                              <span>
                                Contenido incluido como referencia del temario oficial, pero <strong>no entra en el examen</strong> y queda excluido de ejercicios evaluables, tests, simulacros y juegos.
                              </span>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </>
        ) : (
          <div className="py-16 px-6 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="space-y-1.5">
              <p className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
                {temario.unidades.find((u) => u.id === unidadSeleccionada)?.titulo ?? 'Unidad'}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto leading-relaxed">
                Los apuntes de teoría de esta unidad aún están pendientes de incorporar.
                {(poolPorUnidad[unidadSeleccionada]?.preguntas.length ?? 0) > 0 && (
                  <>
                    {' '}
                    Sin embargo, ya tienes{' '}
                    <strong className="font-mono text-slate-900 dark:text-slate-100">
                      {poolPorUnidad[unidadSeleccionada]?.preguntas.length}
                    </strong>{' '}
                    preguntas oficiales de examen disponibles para practicar.
                  </>
                )}
              </p>
            </div>
            {(poolPorUnidad[unidadSeleccionada]?.preguntas.length ?? 0) > 0 && (
              <button
                type="button"
                onClick={onIrAEjercicios}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer"
              >
                <span>Practicar tests de esta unidad</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
