import React, { useRef, useState } from 'react';
import { X, Sun, Moon, Download, Upload, Trash2, CheckCircle2, RotateCcw } from 'lucide-react';
import { ProgresoUsuario } from '../types';
import { useSubject } from '../context/SubjectContext';
import { exportarProgresoJSON, validarProgresoImportado } from '../utils/storage';
import { obtenerEstadoColorUnidad } from '../utils/testScheduler';

type ResetObjetivo = null | 'ejercicios' | 'tests' | 'todo';

interface ProgresoDrawerProps {
  abierto: boolean;
  onCerrar: () => void;
  progreso: ProgresoUsuario;
  onToggleTema: () => void;
  onImportarProgreso: (nuevo: ProgresoUsuario) => void;
  onReiniciarEjercicios: () => void;
  onReiniciarTests: (incluirGeneradas: boolean) => void;
  onReiniciarProgreso: () => void;
}

export const ProgresoDrawer: React.FC<ProgresoDrawerProps> = ({
  abierto,
  onCerrar,
  progreso,
  onToggleTema,
  onImportarProgreso,
  onReiniciarEjercicios,
  onReiniciarTests,
  onReiniciarProgreso,
}) => {
  const { asignatura, obtenerPreguntas, obtenerApartados } = useSubject();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [errorMensaje, setErrorMensaje] = useState<string | null>(null);
  const [resetObjetivo, setResetObjetivo] = useState<ResetObjetivo>(null);

  if (!abierto) return null;

  const todasPreguntas = obtenerPreguntas(undefined, progreso.preguntasGeneradas);
  const todosApartados = obtenerApartados();

  const poolDominadas = todasPreguntas.filter(
    (p) => progreso.preguntasEstado[p.id]?.dominada
  ).length;
  const ejDominados = todosApartados.filter(
    (a) => progreso.ejerciciosEstado[a.id] === 'dominado'
  ).length;
  const ejMeCuesta = todosApartados.filter(
    (a) => progreso.ejerciciosEstado[a.id] === 'me_cuesta'
  ).length;

  const pctPool =
    todasPreguntas.length > 0 ? Math.round((poolDominadas / todasPreguntas.length) * 100) : 0;
  const pctEj =
    todosApartados.length > 0 ? Math.round((ejDominados / todosApartados.length) * 100) : 0;

  const handleArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const { progreso: validado, error } = validarProgresoImportado(
          parsed,
          asignatura.meta.id
        );
        if (!validado) {
          setMensaje(null);
          setErrorMensaje(error ?? 'El archivo no tiene un formato válido de progreso.json.');
          return;
        }
        onImportarProgreso(validado);
        setErrorMensaje(null);
        setMensaje('Progreso importado correctamente.');
      } catch {
        setMensaje(null);
        setErrorMensaje('No se pudo leer el archivo JSON seleccionado.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[1px]"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-md h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 p-6 overflow-y-auto flex flex-col justify-between gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
                Mi progreso y ajustes
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {asignatura.meta.nombre} · Progreso independiente
              </p>
            </div>
            <button
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar panel"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Apariencia */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Apariencia
            </p>
            <button
              type="button"
              onClick={onToggleTema}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-sm font-medium text-slate-800 dark:text-slate-200 hover:border-slate-400 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                {progreso.tema === 'oscuro' ? (
                  <Moon className="w-4 h-4 text-sky-400" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-500" />
                )}
                <span>{progreso.tema === 'oscuro' ? 'Modo oscuro activo' : 'Modo claro activo'}</span>
              </span>
              <span className="text-xs text-sky-700 dark:text-sky-400">Cambiar</span>
            </button>
          </div>

          {/* Dominio del curso */}
          <div className="space-y-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Dominio del curso
            </p>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">
                    Pool de preguntas (2 seguidas)
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    {poolDominadas}/{todasPreguntas.length} ({pctPool}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-sky-600 transition-all"
                    style={{ width: `${pctPool}%` }}
                  />
                </div>
              </div>

              {todosApartados.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">
                      Ejercicios de clase dominados
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                      {ejDominados}/{todosApartados.length} ({pctEj}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all"
                      style={{ width: `${pctEj}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-1">
                {todosApartados.length > 0 ? (
                  <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Marcados «Me cuesta»</p>
                    <p className="font-mono text-lg font-semibold text-rose-700 dark:text-rose-400 tabular-nums mt-0.5">
                      {ejMeCuesta}
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Tests realizados</p>
                    <p className="font-mono text-lg font-semibold text-sky-700 dark:text-sky-400 tabular-nums mt-0.5">
                      {progreso.historialTests.length}
                    </p>
                  </div>
                )}
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {todosApartados.length > 0 ? 'Mejor racha V/F' : 'Flashcards revisadas'}
                  </p>
                  <p className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {todosApartados.length > 0
                      ? progreso.mejorRachaVF
                      : progreso.flashcardsRevisadas.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Histórico reciente de tests */}
          {progreso.historialTests.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Últimos tests realizados
              </p>
              <div className="space-y-2">
                {progreso.historialTests.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500 dark:text-slate-400">
                        {new Date(item.fecha).toLocaleDateString('es-ES')} ·{' '}
                        {item.tipo === 'simulacro' ? 'Simulacro' : 'Test'}
                      </span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {item.nota.toFixed(1)}/10 ({item.aciertos}/{item.total})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {item.desgloseUnidades.map((du) => {
                        const color = obtenerEstadoColorUnidad(du.aciertos, du.total);
                        const cls =
                          color === 'verde'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                            : color === 'rojo'
                              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                              : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700';
                        return (
                          <span
                            key={du.unidadId}
                            className={`px-2 py-0.5 rounded border font-mono text-[11px] tabular-nums ${cls}`}
                            title={`${du.unidadTitulo}: ${du.aciertos}/${du.total}`}
                          >
                            U{du.unidadNumero} {du.aciertos}/{du.total}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Historial de simulacros */}
          {progreso.historialSimulacros.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Últimos simulacros
              </p>
              <div className="space-y-2">
                {progreso.historialSimulacros.slice(0, 5).map((sim, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-500 dark:text-slate-400">
                      {new Date(sim.fecha).toLocaleDateString('es-ES')}
                    </span>
                    <span className="font-mono font-medium text-slate-900 dark:text-slate-100 tabular-nums">
                      Test {sim.aciertosTest}/{sim.totalTest}
                      {sim.totalEjercicios > 0 &&
                        ` · Práctica ${sim.ejerciciosAutoevaluados}/${sim.totalEjercicios}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Historial de Modo Examen de ejercicios */}
          {progreso.historialExamenesEjercicios.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Últimos exámenes de ejercicios
              </p>
              <div className="space-y-2">
                {progreso.historialExamenesEjercicios.slice(0, 5).map((ses, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs flex items-center justify-between gap-2"
                  >
                    <span className="text-slate-500 dark:text-slate-400">
                      {new Date(ses.fecha).toLocaleDateString('es-ES')} · {ses.unidadLabel}
                    </span>
                    <span className="font-mono font-medium tabular-nums">
                      <span className="text-emerald-700 dark:text-emerald-400">
                        {ses.aciertos} bien
                      </span>{' '}
                      ·{' '}
                      <span className="text-rose-700 dark:text-rose-400">
                        {ses.fallos} mal
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Copia de seguridad localStorage */}
          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Copia de seguridad local (`progreso.json`)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  exportarProgresoJSON(progreso, asignatura.meta.id);
                  setErrorMensaje(null);
                  setMensaje(`Archivo progreso-${asignatura.meta.id}.json descargado.`);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Exportar JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Importar JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleArchivo}
                className="hidden"
              />
            </div>

            {mensaje && (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{mensaje}</span>
              </p>
            )}
            {errorMensaje && (
              <p className="text-xs text-rose-700 dark:text-rose-400">
                {errorMensaje}
              </p>
            )}
          </div>
        </div>

        {/* Reiniciar progreso (granular) */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Volver a empezar
          </p>

          {resetObjetivo === null ? (
            <div className="space-y-1.5">
              {todosApartados.length > 0 && (
                <button
                  type="button"
                  onClick={() => setResetObjetivo('ejercicios')}
                  className="w-full inline-flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reiniciar ejercicios de clase</span>
                  </span>
                  <span className="text-[11px] text-slate-500">Solo ejercicios</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setResetObjetivo('tests')}
                className="w-full inline-flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reiniciar tests e histórico</span>
                </span>
                <span className="text-[11px] text-slate-500">Solo tests</span>
              </button>

              <button
                type="button"
                onClick={() => setResetObjetivo('todo')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Reiniciar todo el progreso local</span>
              </button>
            </div>
          ) : resetObjetivo === 'ejercicios' ? (
            <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 space-y-2">
              <p className="text-xs text-amber-950 dark:text-amber-200">
                Se restablecerán a «Pendiente» todos los ejercicios de clase y su historial de Modo Examen. Tus tests e histórico se mantendrán intactos.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReiniciarEjercicios();
                    setResetObjetivo(null);
                    setMensaje('Ejercicios de clase reiniciados.');
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 dark:bg-sky-600 text-white cursor-pointer"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setResetObjetivo(null)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : resetObjetivo === 'tests' ? (
            <div className="p-3 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 space-y-2">
              <p className="text-xs text-amber-950 dark:text-amber-200">
                Se borrará el historial de tests, simulacros y el progreso del pool de preguntas. Tus ejercicios de clase se mantendrán intactos.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReiniciarTests(false);
                    setResetObjetivo(null);
                    setMensaje('Tests e histórico reiniciados.');
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-slate-900 dark:bg-sky-600 text-white cursor-pointer"
                >
                  {progreso.preguntasGeneradas.length > 0
                    ? 'Reiniciar (conservar generadas)'
                    : 'Confirmar'}
                </button>
                {progreso.preguntasGeneradas.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onReiniciarTests(true);
                      setResetObjetivo(null);
                      setMensaje('Tests, histórico y preguntas generadas reiniciados.');
                    }}
                    className="px-3 py-1.5 text-xs font-medium rounded-md bg-rose-600 text-white cursor-pointer"
                  >
                    Borrar también generadas
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setResetObjetivo(null)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 space-y-2">
              <p className="text-xs text-rose-900 dark:text-rose-200">
                ¿Seguro que quieres borrar todas tus marcas, ejercicios, tests, histórico y rachas? Exporta antes una copia si deseas conservarlo.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReiniciarProgreso();
                    setResetObjetivo(null);
                    setMensaje('Todo el progreso reiniciado.');
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-rose-600 text-white cursor-pointer"
                >
                  Confirmar borrado
                </button>
                <button
                  type="button"
                  onClick={() => setResetObjetivo(null)}
                  className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
