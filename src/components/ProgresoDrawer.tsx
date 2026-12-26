import React, { useRef, useState } from 'react';
import { X, Sun, Moon, Download, Upload, Trash2, CheckCircle2 } from 'lucide-react';
import { ProgresoUsuario } from '../types';
import { obtenerTodasLasPreguntas, obtenerTodosLosApartados } from '../data';
import { exportarProgresoJSON, validarProgresoImportado } from '../utils/storage';

interface ProgresoDrawerProps {
  abierto: boolean;
  onCerrar: () => void;
  progreso: ProgresoUsuario;
  onToggleTema: () => void;
  onImportarProgreso: (nuevo: ProgresoUsuario) => void;
  onReiniciarProgreso: () => void;
}

export const ProgresoDrawer: React.FC<ProgresoDrawerProps> = ({
  abierto,
  onCerrar,
  progreso,
  onToggleTema,
  onImportarProgreso,
  onReiniciarProgreso,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [confirmandoReset, setConfirmandoReset] = useState(false);

  if (!abierto) return null;

  const todasPreguntas = obtenerTodasLasPreguntas();
  const todosApartados = obtenerTodosLosApartados();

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
        const validado = validarProgresoImportado(parsed);
        if (!validado) {
          setMensaje('El archivo no tiene un formato válido de progreso.json.');
          return;
        }
        onImportarProgreso(validado);
        setMensaje('Progreso importado correctamente.');
      } catch {
        setMensaje('No se pudo leer el archivo JSON seleccionado.');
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
            <h2 className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-100">
              Mi progreso y ajustes
            </h2>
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
              Dominio de Unidad 1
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

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Marcados «Me cuesta»</p>
                  <p className="font-mono text-lg font-semibold text-rose-700 dark:text-rose-400 tabular-nums mt-0.5">
                    {ejMeCuesta}
                  </p>
                </div>
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Mejor racha V/F</p>
                  <p className="font-mono text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                    {progreso.mejorRachaVF}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Historial de simulacros */}
          {progreso.historialSimulacros.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Últimos simulacros (12 + 4)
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
                      Test {sim.aciertosTest}/{sim.totalTest} · Práctica {sim.ejerciciosAutoevaluados}/
                      {sim.totalEjercicios}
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
                  exportarProgresoJSON(progreso);
                  setMensaje('Archivo progreso.json descargado.');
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
          </div>
        </div>

        {/* Reiniciar progreso */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          {!confirmandoReset ? (
            <button
              type="button"
              onClick={() => setConfirmandoReset(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reiniciar todo el progreso local
            </button>
          ) : (
            <div className="p-3 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 space-y-2">
              <p className="text-xs text-rose-900 dark:text-rose-200">
                ¿Seguro que quieres borrar tus marcas, rachas y dominio? Exporta antes una copia si deseas conservarlo.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onReiniciarProgreso();
                    setConfirmandoReset(false);
                    setMensaje('Progreso reiniciado.');
                  }}
                  className="px-3 py-1.5 text-xs font-medium rounded-md bg-rose-600 text-white cursor-pointer"
                >
                  Confirmar borrado
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmandoReset(false)}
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
