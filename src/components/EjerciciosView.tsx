import React, { useMemo, useState } from 'react';
import {
  Lightbulb,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  Circle,
  Info,
  Lock,
  BookOpen,
  ClipboardCheck,
  Ban,
  RotateCcw,
  Star,
} from 'lucide-react';
import { useSubject } from '../context/SubjectContext';
import { EstadoApartado, ProgresoUsuario } from '../types';
import { MathText } from './MathText';
import { DatosEnunciadoPanel } from './DatosEnunciadoPanel';
import { VennThreeSetsDiagram } from './SvgDiagrams';
import { ExerciseGraphDiagram } from './GraphDiagrams';
import { ImportanteBadge } from './ImportanteBadge';
import { EjerciciosExamenView, EjercicioConUnidad } from './EjerciciosExamenView';

type FiltroEjercicio = 'todos' | 'importante' | 'me_cuesta' | 'dominado' | 'errata';
type ModoEjercicios = 'estudio' | 'examen';

interface EjerciciosViewProps {
  unidadInicial: string;
  progreso: ProgresoUsuario;
  onCambiarEstadoApartado: (apartadoId: string, estado: EstadoApartado) => void;
  onRegistrarIntentoExamenApartado: (
    apartadoId: string,
    correcto: boolean,
    autoevaluado: boolean
  ) => void;
  onGuardarSesionExamenEjercicios: (
    aciertos: number,
    fallos: number,
    total: number,
    unidadLabel: string
  ) => void;
  onReiniciarEjercicios: (apartadoIds?: string[]) => void;
}

export const EjerciciosView: React.FC<EjerciciosViewProps> = ({
  unidadInicial,
  progreso,
  onCambiarEstadoApartado,
  onRegistrarIntentoExamenApartado,
  onGuardarSesionExamenEjercicios,
  onReiniciarEjercicios,
}) => {
  const { temario, ejerciciosPorUnidad } = useSubject();
  const [modoEjercicios, setModoEjercicios] = useState<ModoEjercicios>('estudio');
  const [unidadFiltro, setUnidadFiltro] = useState<string>(unidadInicial || 'todas');
  const [filtro, setFiltro] = useState<FiltroEjercicio>('todos');
  const [pistasAbiertas, setPistasAbiertas] = useState<Record<string, boolean>>({});
  const [solucionesAbiertas, setSolucionesAbiertas] = useState<Record<string, boolean>>({});
  const [desglosesAbiertos, setDesglosesAbiertos] = useState<Record<string, boolean>>({});
  const [confirmandoReset, setConfirmandoReset] = useState(false);
  const [avisoReset, setAvisoReset] = useState<string | null>(null);

  const ejerciciosPorFiltroUnidad = useMemo<EjercicioConUnidad[]>(() => {
    const unidadesObjetivo =
      unidadFiltro === 'todas'
        ? temario.unidades.filter((u) => u.disponible)
        : temario.unidades.filter((u) => u.id === unidadFiltro && u.disponible);

    return unidadesObjetivo.flatMap((u) => {
      const bloqueUnidad = ejerciciosPorUnidad[u.id];
      if (!bloqueUnidad) return [];
      return bloqueUnidad.ejercicios.map((ej) => ({
        ...ej,
        unidadId: u.id,
        unidadNumero: u.numero,
        unidadTitulo: u.titulo,
      }));
    });
  }, [unidadFiltro, temario.unidades, ejerciciosPorUnidad]);

  const ejerciciosEvaluablesParaExamen = useMemo<EjercicioConUnidad[]>(() => {
    return ejerciciosPorFiltroUnidad
      .filter((ej) => !ej.noHacer)
      .map((ej) => ({
        ...ej,
        apartados: ej.apartados.filter((ap) => !ap.noHacer),
      }))
      .filter((ej) => ej.apartados.length > 0);
  }, [ejerciciosPorFiltroUnidad]);

  const conteos = useMemo(() => {
    const evaluables = ejerciciosPorFiltroUnidad
      .filter((e) => !e.noHacer)
      .flatMap((e) =>
        e.apartados
          .filter((a) => !a.noHacer)
          .map((a) => ({ apartado: a, importante: Boolean(e.importante) }))
      );
    return {
      todos: evaluables.length,
      importante: evaluables.filter((x) => x.importante).length,
      me_cuesta: evaluables.filter(
        (x) => progreso.ejerciciosEstado[x.apartado.id] === 'me_cuesta'
      ).length,
      dominado: evaluables.filter(
        (x) => progreso.ejerciciosEstado[x.apartado.id] === 'dominado'
      ).length,
      errata: evaluables.filter((x) => Boolean(x.apartado.notaErrata)).length,
    };
  }, [ejerciciosPorFiltroUnidad, progreso.ejerciciosEstado]);

  const ejerciciosFiltrados = useMemo(() => {
    return ejerciciosPorFiltroUnidad
      .map((ej) => {
        if (ej.noHacer) {
          return filtro === 'todos' ? ej : { ...ej, apartados: [] };
        }
        const apartados = ej.apartados.filter((ap) => {
          if (ap.noHacer) return filtro === 'todos';
          const st = progreso.ejerciciosEstado[ap.id] ?? 'pendiente';
          if (filtro === 'importante') return Boolean(ej.importante);
          if (filtro === 'me_cuesta') return st === 'me_cuesta';
          if (filtro === 'dominado') return st === 'dominado';
          if (filtro === 'errata') return Boolean(ap.notaErrata);
          return true;
        });
        return { ...ej, apartados };
      })
      .filter((ej) => ej.apartados.length > 0);
  }, [ejerciciosPorFiltroUnidad, filtro, progreso.ejerciciosEstado]);

  const unidadActivaInfo =
    unidadFiltro === 'todas'
      ? null
      : temario.unidades.find((u) => u.id === unidadFiltro) ?? null;

  const unidadLabel = unidadActivaInfo
    ? `Unidad ${unidadActivaInfo.numero}`
    : 'Todas las unidades';

  const apartadosEvaluablesIds = useMemo(() => {
    return ejerciciosPorFiltroUnidad
      .filter((e) => !e.noHacer)
      .flatMap((e) => e.apartados.filter((a) => !a.noHacer).map((a) => a.id));
  }, [ejerciciosPorFiltroUnidad]);

  const tieneProgresoVisible = useMemo(() => {
    const algunEstado = apartadosEvaluablesIds.some((id) => {
      const st = progreso.ejerciciosEstado[id];
      return (st && st !== 'pendiente') || Boolean(progreso.ejerciciosExamenHistorial[id]);
    });
    if (algunEstado) return true;
    return unidadFiltro === 'todas' && progreso.historialExamenesEjercicios.length > 0;
  }, [
    apartadosEvaluablesIds,
    progreso.ejerciciosEstado,
    progreso.ejerciciosExamenHistorial,
    progreso.historialExamenesEjercicios.length,
    unidadFiltro,
  ]);

  const porcentajeDominado =
    conteos.todos > 0 ? Math.round((conteos.dominado / conteos.todos) * 100) : 0;

  const todosDominados = conteos.todos > 0 && conteos.dominado === conteos.todos;

  const confirmarReinicioVisible = () => {
    if (unidadFiltro === 'todas') {
      onReiniciarEjercicios();
      setAvisoReset('Progreso de todos los ejercicios de clase reiniciado.');
    } else {
      onReiniciarEjercicios(apartadosEvaluablesIds);
      setAvisoReset(`Progreso de los ejercicios de ${unidadLabel} reiniciado.`);
    }
    setPistasAbiertas({});
    setSolucionesAbiertas({});
    setDesglosesAbiertos({});
    setFiltro('todos');
    setConfirmandoReset(false);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Cabecera */}
      <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{modoEjercicios === 'estudio' ? 'Active Recall' : 'Modo Examen'}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {ejerciciosPorFiltroUnidad.length} ejercicios oficiales
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{conteos.todos} apartados completos</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-medium text-emerald-700 dark:text-emerald-400">
              {conteos.dominado}/{conteos.todos} dominados ({porcentajeDominado}%)
            </span>
          </div>

          {/* Selector de modo: Estudio vs Examen */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg shrink-0">
            <button
              type="button"
              onClick={() => setModoEjercicios('estudio')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                modoEjercicios === 'estudio'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Modo Estudio</span>
            </button>
            <button
              type="button"
              onClick={() => setModoEjercicios('examen')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                modoEjercicios === 'examen'
                  ? 'bg-slate-900 dark:bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Modo Examen (sin pistas)</span>
            </button>
          </div>
        </div>

        <h1 className="font-serif text-3xl md:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {unidadActivaInfo
            ? `Ejercicios de clase — ${unidadActivaInfo.titulo}`
            : 'Ejercicios para hacer en clase'}
        </h1>

        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          {modoEjercicios === 'estudio'
            ? 'Filtra por unidad o por estado. Intenta resolver cada apartado por tu cuenta antes de abrir la pista o la solución paso a paso.'
            : 'Responde directamente sin pistas ni diagramas resueltos. Recibirás corrección en verde o rojo y la explicación paso a paso en todos los apartados.'}
        </p>

        {/* Filtro por unidad */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Unidad:
          </span>
          <button
            type="button"
            onClick={() => {
              setUnidadFiltro('todas');
              setConfirmandoReset(false);
            }}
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
                onClick={() => {
                  if (u.disponible) {
                    setUnidadFiltro(u.id);
                    setConfirmandoReset(false);
                  }
                }}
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

        {/* Barra de filtros por estado (solo en Modo Estudio) + botón volver a empezar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {modoEjercicios === 'estudio' ? (
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit">
              {[
                { id: 'todos' as const, label: 'Todos', count: conteos.todos },
                { id: 'importante' as const, label: 'Importantes', count: conteos.importante },
                { id: 'me_cuesta' as const, label: 'Me cuesta', count: conteos.me_cuesta },
                { id: 'dominado' as const, label: 'Dominados', count: conteos.dominado },
                { id: 'errata' as const, label: 'Con errata corregida', count: conteos.errata },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFiltro(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    filtro === tab.id
                      ? tab.id === 'importante'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                      : tab.id === 'importante'
                        ? 'text-amber-800 dark:text-amber-300 hover:bg-amber-100/70 dark:hover:bg-amber-950/40'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.id === 'importante' && (
                    <Star
                      className={`w-3.5 h-3.5 shrink-0 ${
                        filtro === 'importante'
                          ? 'fill-white text-white'
                          : 'fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400'
                      }`}
                    />
                  )}
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">({tab.count})</span>
                </button>
              ))}
            </div>
          ) : (
            <div />
          )}

          {tieneProgresoVisible && !confirmandoReset && (
            <button
              type="button"
              onClick={() => {
                setAvisoReset(null);
                setConfirmandoReset(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-rose-400 hover:text-rose-700 dark:hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                {unidadFiltro === 'todas'
                  ? 'Volver a empezar todos los ejercicios'
                  : `Volver a empezar (${unidadLabel})`}
              </span>
            </button>
          )}
        </div>

        {confirmandoReset && (
          <div className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-rose-900 dark:text-rose-200">
              {unidadFiltro === 'todas'
                ? 'Se restablecerán a «Pendiente» todos los apartados de clase y su historial de Modo Examen. Tus tests no se verán afectados.'
                : `Se restablecerán a «Pendiente» los ${apartadosEvaluablesIds.length} apartados de ${unidadLabel} y sus intentos en Modo Examen.`}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={confirmarReinicioVisible}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer"
              >
                Confirmar reinicio
              </button>
              <button
                type="button"
                onClick={() => setConfirmandoReset(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {avisoReset && !confirmandoReset && (
          <div className="p-3 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 flex items-center justify-between gap-3 text-xs text-emerald-800 dark:text-emerald-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{avisoReset}</span>
            </span>
            <button
              type="button"
              onClick={() => setAvisoReset(null)}
              className="text-[11px] font-medium underline cursor-pointer"
            >
              Ocultar
            </button>
          </div>
        )}

        {todosDominados && !confirmandoReset && (
          <div className="p-4 rounded-xl border border-emerald-300/80 dark:border-emerald-800/70 bg-emerald-50/80 dark:bg-emerald-950/30 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Has dominado todos los ejercicios de {unidadLabel.toLowerCase()} ({conteos.dominado}/{conteos.todos})
                </span>
              </p>
              <p className="text-xs text-emerald-800/90 dark:text-emerald-300/90">
                Puedes volver a empezar desde cero para repasar sin marcas previas.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAvisoReset(null);
                setConfirmandoReset(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-emerald-700 dark:bg-emerald-600 text-white hover:bg-emerald-800 dark:hover:bg-emerald-500 transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Volver a empezar</span>
            </button>
          </div>
        )}
      </div>

      {/* MODO EXAMEN */}
      {modoEjercicios === 'examen' ? (
        <EjerciciosExamenView
          key={unidadFiltro}
          ejerciciosDisponibles={ejerciciosEvaluablesParaExamen}
          unidadLabel={unidadLabel}
          progreso={progreso}
          onRegistrarIntento={onRegistrarIntentoExamenApartado}
          onGuardarSesion={onGuardarSesionExamenEjercicios}
        />
      ) : ejerciciosFiltrados.length === 0 ? (
        <div className="py-14 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No hay apartados en la categoría seleccionada todavía.
          </p>
          <button
            type="button"
            onClick={() => setFiltro('todos')}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white dark:bg-sky-600 cursor-pointer"
          >
            Ver todos los ejercicios
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {ejerciciosFiltrados.map((ej) => {
            const desgloseAbierto = Boolean(desglosesAbiertos[ej.id]);
            const esEjercicioNoHacer = Boolean(ej.noHacer);
            const esImportante = Boolean(ej.importante);
            return (
              <section
                key={ej.id}
                className={`rounded-xl border overflow-hidden ${
                  esEjercicioNoHacer
                    ? 'border-slate-200/90 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 opacity-85'
                    : esImportante
                      ? 'border-amber-400/90 dark:border-amber-600/80 bg-white dark:bg-slate-900 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                {/* Enunciado general del ejercicio */}
                <div
                  className={`p-5 md:p-6 space-y-4 border-b border-slate-200 dark:border-slate-800 ${
                    esEjercicioNoHacer
                      ? 'bg-slate-100/70 dark:bg-slate-900/70'
                      : esImportante
                        ? 'bg-amber-50/50 dark:bg-amber-950/20'
                        : 'bg-slate-50/70 dark:bg-slate-900/90'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Unidad {ej.unidadNumero}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono font-semibold ${
                          esEjercicioNoHacer
                            ? 'text-slate-500 dark:text-slate-400'
                            : 'text-sky-700 dark:text-sky-400'
                        }`}
                      >
                        Ejercicio {ej.numero}
                      </span>
                      {esImportante && !esEjercicioNoHacer && <ImportanteBadge />}
                      {esEjercicioNoHacer && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                            <Ban className="w-3.5 h-3.5" />
                            <span>No hacer · No entra en el examen</span>
                          </span>
                        </>
                      )}
                    </div>
                    {!esEjercicioNoHacer && (
                      <span className="tabular-nums">
                        {ej.apartados.length}{' '}
                        {ej.apartados.length === 1 ? 'apartado visible' : 'apartados visibles'}
                      </span>
                    )}
                  </div>

                  <h2
                    className={`font-serif text-xl font-semibold ${
                      esEjercicioNoHacer
                        ? 'text-slate-600 dark:text-slate-300'
                        : 'text-slate-900 dark:text-slate-50'
                    }`}
                  >
                    <MathText text={ej.titulo} />
                  </h2>

                  <div className="text-sm md:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                    <MathText text={ej.enunciadoGeneral} block />
                  </div>

                  {ej.datosEnunciado && <DatosEnunciadoPanel datos={ej.datosEnunciado} />}

                  {ej.importante && ej.notaImportante && !esEjercicioNoHacer && (
                    <div className="p-3.5 rounded-lg border border-amber-400/80 dark:border-amber-700/80 bg-amber-50/90 dark:bg-amber-950/35 text-xs md:text-sm text-amber-950 dark:text-amber-100 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-900 dark:text-amber-300 uppercase tracking-wide text-[11px]">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-400 shrink-0" />
                        <span>Nota importante del profesor</span>
                      </div>
                      <p className="leading-relaxed">
                        <MathText text={ej.notaImportante} />
                      </p>
                    </div>
                  )}

                  {esEjercicioNoHacer && (
                    <div className="p-3.5 rounded-lg border border-slate-300/80 dark:border-slate-700 bg-white/80 dark:bg-slate-950/50 text-xs md:text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                      <Ban className="w-4 h-4 shrink-0 mt-0.5 text-slate-500 dark:text-slate-400" />
                      <span>
                        Ejercicio marcado como <strong>NO HACER</strong> en el material oficial. No entra en el examen ni cuenta para tu progreso, por lo que no se incluye resolución.
                      </span>
                    </div>
                  )}

                  {ej.notaErrataGeneral && (
                    <div className="p-3.5 rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 text-xs md:text-sm text-amber-950 dark:text-amber-200 space-y-1">
                      <div className="font-semibold flex items-center gap-1.5">
                        <Info className="w-4 h-4 shrink-0" />
                        <span>[Nota de corrección]</span>
                      </div>
                      <p className="leading-relaxed">
                        <MathText text={ej.notaErrataGeneral} />
                      </p>
                    </div>
                  )}

                  {/* Desglose previo oculto por defecto (Ej. 4) */}
                  {ej.desglosePrevio && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setDesglosesAbiertos((prev) => ({
                            ...prev,
                            [ej.id]: !prev[ej.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <span>
                          {desgloseAbierto
                            ? 'Ocultar desglose de regiones del diagrama'
                            : 'Ver desglose paso a paso de las 7 regiones'}
                        </span>
                        {desgloseAbierto ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {desgloseAbierto && (
                        <ul className="mt-3 p-4 rounded-lg bg-white dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                          {ej.desglosePrevio.map((linea, idx) => (
                            <li key={idx} className="leading-relaxed">
                              <MathText text={linea} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  {/* Diagrama de Venn SVG interactivo para Ej. 4 y Ej. 5 */}
                  {ej.diagramaVennId && (
                    <div className="pt-2">
                      <VennThreeSetsDiagram preset={ej.diagramaVennId} />
                    </div>
                  )}

                  {/* Diagrama de grafo SVG para ejercicios de Teoría de Grafos */}
                  {ej.diagramaGrafoId && (
                    <div className="pt-2">
                      <ExerciseGraphDiagram id={ej.diagramaGrafoId} />
                    </div>
                  )}
                </div>

                {/* Lista de apartados */}
                {(!esEjercicioNoHacer || ej.apartados.length > 1) && (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {ej.apartados.map((ap) => {
                    const esNoHacer = esEjercicioNoHacer || Boolean(ap.noHacer);
                    if (esNoHacer) {
                      return (
                        <div
                          key={ap.id}
                          className="p-5 md:p-6 space-y-2.5 bg-slate-50/60 dark:bg-slate-950/30"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                              Apartado {ap.letra}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                              <Ban className="w-3.5 h-3.5" />
                              <span>No hacer · No entra en el examen</span>
                            </span>
                          </div>
                          <div className="text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                            <MathText text={ap.enunciado} />
                          </div>
                          {!esEjercicioNoHacer && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Este apartado está marcado como «NO HACER» en las soluciones oficiales y queda excluido del examen y del progreso.
                            </p>
                          )}
                        </div>
                      );
                    }

                    const estado: EstadoApartado = progreso.ejerciciosEstado[ap.id] ?? 'pendiente';
                    const histExamen = progreso.ejerciciosExamenHistorial[ap.id];
                    const pistaAbierta = Boolean(pistasAbiertas[ap.id]);
                    const solAbierta = Boolean(solucionesAbiertas[ap.id]);

                    return (
                      <div key={ap.id} className="p-5 md:p-6 space-y-4">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                                Apartado {ap.letra}
                              </span>
                              {ap.notaErrata && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-amber-700 dark:text-amber-400">
                                    [Nota de corrección]
                                  </span>
                                </>
                              )}
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  estado === 'dominado'
                                    ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                                    : estado === 'me_cuesta'
                                      ? 'text-rose-700 dark:text-rose-400 font-medium'
                                      : 'text-slate-500 dark:text-slate-400'
                                }
                              >
                                {estado === 'dominado'
                                  ? 'Dominado'
                                  : estado === 'me_cuesta'
                                    ? 'Me cuesta'
                                    : 'Pendiente'}
                              </span>
                              {histExamen && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                                    Examen: {histExamen.aciertos} bien / {histExamen.fallos} mal
                                  </span>
                                </>
                              )}
                            </div>

                            <div className="text-sm md:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                              <MathText text={ap.enunciado} />
                            </div>

                            {ap.diagramaGrafoId && (
                              <div className="pt-2">
                                <ExerciseGraphDiagram id={ap.diagramaGrafoId} />
                              </div>
                            )}
                          </div>

                          {/* Marcadores de estado */}
                          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg self-start shrink-0">
                            <button
                              type="button"
                              onClick={() => onCambiarEstadoApartado(ap.id, 'pendiente')}
                              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap ${
                                estado === 'pendiente'
                                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                              }`}
                            >
                              <Circle className="w-3.5 h-3.5" />
                              Pendiente
                            </button>
                            <button
                              type="button"
                              onClick={() => onCambiarEstadoApartado(ap.id, 'me_cuesta')}
                              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap ${
                                estado === 'me_cuesta'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400'
                              }`}
                            >
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Me cuesta
                            </button>
                            <button
                              type="button"
                              onClick={() => onCambiarEstadoApartado(ap.id, 'dominado')}
                              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap ${
                                estado === 'dominado'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Dominado
                            </button>
                          </div>
                        </div>

                        {/* Controles Active Recall */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              setPistasAbiertas((prev) => ({ ...prev, [ap.id]: !prev[ap.id] }))
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                            <span>{pistaAbierta ? 'Ocultar pista' : 'Ver pista'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setSolucionesAbiertas((prev) => ({
                                ...prev,
                                [ap.id]: !prev[ap.id],
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span>
                              {solAbierta ? 'Ocultar solución' : 'Mostrar solución paso a paso'}
                            </span>
                            {solAbierta ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>

                        {/* Pista */}
                        {pistaAbierta && (
                          <div className="p-3.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 text-sm text-slate-800 dark:text-slate-200">
                            <span className="font-semibold text-amber-900 dark:text-amber-300 mr-1.5">
                              Pista:
                            </span>
                            <MathText text={ap.pista} />
                          </div>
                        )}

                        {/* Nota de corrección visible */}
                        {ap.notaErrata && (
                          <div className="p-3.5 rounded-lg bg-amber-50/90 dark:bg-amber-950/30 border border-amber-300/80 dark:border-amber-800/70 text-xs md:text-sm text-amber-950 dark:text-amber-200 space-y-1">
                            <div className="font-semibold flex items-center gap-1.5">
                              <Info className="w-4 h-4 shrink-0" />
                              <span>[Nota de corrección]</span>
                            </div>
                            <p className="leading-relaxed">
                              <MathText text={ap.notaErrata} />
                            </p>
                          </div>
                        )}

                        {/* Solución paso a paso */}
                        {solAbierta && (
                          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-3">
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                              Resolución paso a paso
                            </p>
                            <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                              {ap.solucionPasos.map((paso, idx) => (
                                <li key={idx} className="leading-relaxed">
                                  <MathText text={paso} />
                                </li>
                              ))}
                            </ol>
                            {ap.tablaSolucion && (
                              <div className="overflow-x-auto pt-1">
                                <table className="w-auto min-w-[280px] text-center border-collapse text-xs md:text-sm border border-slate-200 dark:border-slate-700">
                                  <thead>
                                    <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                                      {ap.tablaSolucion.encabezados.map((h, hIdx) => (
                                        <th
                                          key={hIdx}
                                          className={`py-2 px-3 font-semibold text-slate-900 dark:text-slate-100 border-r last:border-r-0 border-slate-200 dark:border-slate-700 whitespace-nowrap ${
                                            hIdx === ap.tablaSolucion!.encabezados.length - 1
                                              ? 'bg-emerald-50/80 dark:bg-emerald-950/40'
                                              : ''
                                          }`}
                                        >
                                          <MathText text={h} disableGlossaryRefs />
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                                    {ap.tablaSolucion.filas.map((fila, fIdx) => (
                                      <tr key={fIdx} className="bg-white dark:bg-slate-900/60">
                                        {fila.map((celda, cIdx) => (
                                          <td
                                            key={cIdx}
                                            className={`py-1.5 px-3 border-r last:border-r-0 border-slate-200 dark:border-slate-800 ${
                                              cIdx === fila.length - 1
                                                ? 'font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-50/40 dark:bg-emerald-950/20'
                                                : 'text-slate-700 dark:text-slate-300'
                                            }`}
                                          >
                                            {celda}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                            {ap.diagramaGrafoSolucionId && (
                              <div className="pt-2">
                                <ExerciseGraphDiagram id={ap.diagramaGrafoSolucionId} />
                              </div>
                            )}
                            <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 text-sm font-semibold text-emerald-800 dark:text-emerald-400">
                              Resultado final: <MathText text={ap.resultadoFinal} />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
