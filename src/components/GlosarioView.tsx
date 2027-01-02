import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Ban, Lock, Search } from 'lucide-react';
import { useSubject } from '../context/SubjectContext';
import { EntradaGlosario, ModuloActivo } from '../types';
import { MathText } from './MathText';

interface GlosarioViewProps {
  entradaDestacadaId: string | null;
  moduloOrigen: ModuloActivo | null;
  onVolverOrigen: () => void;
  onIrATemarioBloque: (unidadId: string, bloqueId: string) => void;
}

const MODULO_LABEL: Record<ModuloActivo, string> = {
  temario: 'Temario',
  ejercicios: 'Ejercicios',
  juegos: 'Juegos',
  tests: 'Tests y Simulacro',
  glosario: 'Glosario',
};

export const GlosarioView: React.FC<GlosarioViewProps> = ({
  entradaDestacadaId,
  moduloOrigen,
  onVolverOrigen,
  onIrATemarioBloque,
}) => {
  const { glosario, temario } = useSubject();
  const [unidadFiltro, setUnidadFiltro] = useState<string>('todas');
  const [temaFiltro, setTemaFiltro] = useState<string>('todos');
  const [busqueda, setBusqueda] = useState('');

  // Si llegamos desde una referencia [n], limpiamos filtros si ocultan el término y hacemos scroll
  useEffect(() => {
    if (!entradaDestacadaId) return;
    setUnidadFiltro('todas');
    setTemaFiltro('todos');
    setBusqueda('');

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`glosario-${entradaDestacadaId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [entradaDestacadaId]);

  // Temas disponibles según la unidad seleccionada (preservando orden oficial)
  const temasDisponibles = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const e of glosario.entradas) {
      if (unidadFiltro !== 'todas' && e.unidadId !== unidadFiltro) continue;
      if (!mapa.has(e.temaId)) {
        mapa.set(e.temaId, e.temaTitulo);
      }
    }
    return Array.from(mapa.entries()).map(([id, titulo]) => ({ id, titulo }));
  }, [unidadFiltro, glosario.entradas]);

  // Si cambia la unidad y el tema ya no existe en ella, resetear temaFiltro
  useEffect(() => {
    if (temaFiltro !== 'todos' && !temasDisponibles.some((t) => t.id === temaFiltro)) {
      setTemaFiltro('todos');
    }
  }, [temasDisponibles, temaFiltro]);

  const entradasFiltradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return glosario.entradas.filter((e) => {
      if (unidadFiltro !== 'todas' && e.unidadId !== unidadFiltro) return false;
      if (temaFiltro !== 'todos' && e.temaId !== temaFiltro) return false;
      if (!q) return true;
      const texto = [
        e.termino,
        e.definicion,
        e.ejemploCorto ?? '',
        e.temaTitulo,
        `[${e.numero}]`,
        `diapositiva ${e.diapositiva}`,
        e.fueraDeExamen ? 'fuera del examen no entra' : '',
      ]
        .join(' ')
        .toLowerCase();
      return texto.includes(q);
    });
  }, [unidadFiltro, temaFiltro, busqueda, glosario.entradas]);

  // Agrupación jerárquica preservando orden exacto: Unidad -> Tema -> Entradas ordenadas por número
  const agrupado = useMemo(() => {
    const porUnidad = new Map<
      string,
      {
        unidadId: string;
        unidadTitulo: string;
        temas: Map<string, { temaId: string; temaTitulo: string; entradas: EntradaGlosario[] }>;
      }
    >();

    for (const e of entradasFiltradas) {
      let grupoU = porUnidad.get(e.unidadId);
      if (!grupoU) {
        grupoU = {
          unidadId: e.unidadId,
          unidadTitulo: e.unidadTitulo,
          temas: new Map(),
        };
        porUnidad.set(e.unidadId, grupoU);
      }
      let grupoT = grupoU.temas.get(e.temaId);
      if (!grupoT) {
        grupoT = {
          temaId: e.temaId,
          temaTitulo: e.temaTitulo,
          entradas: [],
        };
        grupoU.temas.set(e.temaId, grupoT);
      }
      grupoT.entradas.push(e);
    }

    return Array.from(porUnidad.values()).map((u) => ({
      unidadId: u.unidadId,
      unidadTitulo: u.unidadTitulo,
      temas: Array.from(u.temas.values()),
    }));
  }, [entradasFiltradas]);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Cabecera de página única */}
      <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        {moduloOrigen && moduloOrigen !== 'glosario' && (
          <button
            type="button"
            onClick={onVolverOrigen}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a {MODULO_LABEL[moduloOrigen]}</span>
          </button>
        )}

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Referencia unificada</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{glosario.entradas.length} definiciones oficiales</span>
          <span aria-hidden="true">·</span>
          <span>Orden exacto de los apuntes</span>
        </div>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          Glosario de definiciones
        </h1>

        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
          Todas las definiciones oficiales agrupadas por unidad y tema en el orden en que aparecen en los apuntes. Cada entrada enlaza al punto exacto del temario donde se desarrolla en detalle, y las citas numeradas <span className="font-mono text-xs text-sky-700 dark:text-sky-400">[1]</span>, <span className="font-mono text-xs text-sky-700 dark:text-sky-400">[2]</span>… de la aplicación remiten directamente aquí.
        </p>

        {/* Controles de filtrado por Unidad, Tema y búsqueda */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setUnidadFiltro('todas')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                unidadFiltro === 'todas'
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              Todas las unidades
            </button>
            {temario.unidades.map((u) => {
              const activa = unidadFiltro === u.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  disabled={!u.disponible}
                  onClick={() => u.disponible && setUnidadFiltro(u.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
                    !u.disponible
                      ? 'border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                      : activa
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600 cursor-pointer'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer'
                  }`}
                >
                  <span>Unidad {u.numero}</span>
                  {!u.disponible && <Lock className="w-3 h-3" />}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6">
              <label htmlFor="glosario-tema-select" className="sr-only">
                Filtrar por tema
              </label>
              <select
                id="glosario-tema-select"
                value={temaFiltro}
                onChange={(e) => setTemaFiltro(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              >
                <option value="todos">Todos los temas</option>
                {temasDisponibles.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.titulo}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar término, definición o número [1]..."
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>
          </div>

          {(unidadFiltro !== 'todas' || temaFiltro !== 'todos' || busqueda.trim()) && (
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="tabular-nums">
                Mostrando {entradasFiltradas.length} de {glosario.entradas.length} definiciones
              </span>
              <button
                type="button"
                onClick={() => {
                  setUnidadFiltro('todas');
                  setTemaFiltro('todos');
                  setBusqueda('');
                }}
                className="text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Contenido unificado en una sola página: Unidad -> Tema -> Lista editorial limpia */}
      {agrupado.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No se encontraron definiciones con los filtros actuales.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {agrupado.map((grupoU) => (
            <section key={grupoU.unidadId} className="space-y-8">
              <div className="flex items-baseline justify-between gap-4 border-b border-slate-300 dark:border-slate-700 pb-2.5">
                <h2 className="font-serif text-2xl font-semibold text-slate-900 dark:text-slate-50">
                  {grupoU.unidadTitulo}
                </h2>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                  {grupoU.temas.reduce((acc, t) => acc + t.entradas.length, 0)} términos
                </span>
              </div>

              <div className="space-y-8">
                {grupoU.temas.map((grupoT) => (
                  <div key={grupoT.temaId} className="space-y-3">
                    <h3 className="text-sm font-semibold text-sky-800 dark:text-sky-400 tracking-tight">
                      {grupoT.temaTitulo}
                    </h3>

                    <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 rounded-xl overflow-hidden">
                      {grupoT.entradas.map((entrada) => {
                        const destacada = entradaDestacadaId === entrada.id;
                        return (
                          <div
                            key={entrada.id}
                            id={`glosario-${entrada.id}`}
                            className={`px-5 py-4 md:px-6 md:py-5 transition-colors scroll-mt-24 ${
                              destacada
                                ? 'bg-sky-50/90 dark:bg-sky-950/40 ring-1 ring-inset ring-sky-400/70 dark:ring-sky-600/70'
                                : entrada.fueraDeExamen
                                  ? 'bg-slate-50/70 dark:bg-slate-950/40'
                                  : ''
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                              <dt className="flex items-baseline gap-2.5 text-base font-semibold text-slate-900 dark:text-slate-100">
                                <span className="font-mono text-xs font-semibold text-sky-700 dark:text-sky-400 tabular-nums shrink-0">
                                  [{entrada.numero}]
                                </span>
                                <MathText text={entrada.termino} disableGlossaryRefs />
                              </dt>

                              <div className="flex flex-wrap items-center gap-3 text-xs shrink-0">
                                {entrada.fueraDeExamen && (
                                  <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap">
                                    <Ban className="w-3.5 h-3.5" />
                                    <span>Fuera del examen</span>
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    onIrATemarioBloque(entrada.unidadId, entrada.bloqueId)
                                  }
                                  className="inline-flex items-center gap-1 font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer whitespace-nowrap"
                                >
                                  <span>Ver en Temario</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <dd className="mt-2 sm:pl-8 space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                              <p>
                                <MathText
                                  text={entrada.definicion}
                                  excludeGlossaryId={entrada.id}
                                />
                              </p>
                              {entrada.ejemploCorto && (
                                <p className="text-xs md:text-[13px] text-slate-600 dark:text-slate-400">
                                  <span className="font-semibold text-slate-700 dark:text-slate-300 mr-1.5">
                                    Ejemplo:
                                  </span>
                                  <MathText
                                    text={entrada.ejemploCorto}
                                    excludeGlossaryId={entrada.id}
                                  />
                                </p>
                              )}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
