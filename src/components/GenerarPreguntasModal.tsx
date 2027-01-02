import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Check,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Play,
} from 'lucide-react';
import { useSubject } from '../context/SubjectContext';
import {
  DificultadPregunta,
  PreguntaPool,
  ProgresoUsuario,
  TipoPregunta,
} from '../types';

interface GenerarPreguntasModalProps {
  abierto: boolean;
  onCerrar: () => void;
  unidadesIniciales: string[];
  dificultadInicial: 'todas' | DificultadPregunta;
  cantidadInicial?: number;
  progreso: ProgresoUsuario;
  preguntasExistentes: PreguntaPool[];
  onPreguntasGeneradas: (nuevas: PreguntaPool[]) => void;
  onIniciarTestConPreguntas: (preguntas: PreguntaPool[]) => void;
}

const CANTIDADES_OPCIONES = [4, 8, 12, 16] as const;

const DIFICULTADES_META: Array<{
  id: DificultadPregunta;
  label: string;
  desc: string;
}> = [
  { id: 'basico', label: 'Básico', desc: 'Definiciones y 1 paso' },
  { id: 'medio', label: 'Medio', desc: 'Aplicación y clasificación' },
  { id: 'trampa', label: 'Trampa', desc: 'Matices típicos de examen' },
];

const TIPOS_META: Array<{ id: TipoPregunta; label: string }> = [
  { id: 'multiple', label: 'Opción múltiple' },
  { id: 'verdadero_falso', label: 'Verdadero / Falso' },
  { id: 'respuesta_corta', label: 'Respuesta corta' },
];

function nombreCortoUnidad(titulo: string): string {
  const idx = titulo.indexOf(':');
  return idx >= 0 ? titulo.slice(idx + 1).trim() : titulo;
}

export const GenerarPreguntasModal: React.FC<GenerarPreguntasModalProps> = ({
  abierto,
  onCerrar,
  unidadesIniciales,
  dificultadInicial,
  cantidadInicial = 8,
  progreso,
  preguntasExistentes,
  onPreguntasGeneradas,
  onIniciarTestConPreguntas,
}) => {
  const { asignatura, temario, unidadesDisponibles } = useSubject();
  const [unidades, setUnidades] = useState<string[]>(() =>
    unidadesIniciales.length > 0 ? unidadesIniciales : unidadesDisponibles
  );
  const [dificultades, setDificultades] = useState<DificultadPregunta[]>(() =>
    dificultadInicial === 'todas' ? ['basico', 'medio', 'trampa'] : [dificultadInicial]
  );
  const [tipos, setTipos] = useState<TipoPregunta[]>([
    'multiple',
    'verdadero_falso',
    'respuesta_corta',
  ]);
  const [cantidad, setCantidad] = useState<number>(cantidadInicial);
  const [promptUsuario, setPromptUsuario] = useState<string>('');
  const [cargando, setCargando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [generadasRecientes, setGeneradasRecientes] = useState<PreguntaPool[] | null>(null);

  // Sincronizar valores iniciales cada vez que se abre el modal
  useEffect(() => {
    if (!abierto) return;
    setUnidades(unidadesIniciales.length > 0 ? unidadesIniciales : unidadesDisponibles);
    setDificultades(
      dificultadInicial === 'todas' ? ['basico', 'medio', 'trampa'] : [dificultadInicial]
    );
    setCantidad(cantidadInicial);
    setErrorMsg(null);
    setGeneradasRecientes(null);
  }, [abierto, unidadesIniciales, dificultadInicial, cantidadInicial, unidadesDisponibles]);

  // Cerrar con Escape si no está cargando
  useEffect(() => {
    if (!abierto) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !cargando) {
        onCerrar();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [abierto, cargando, onCerrar]);

  // Subtemas donde el estudiante ha fallado recientemente dentro de las unidades elegidas
  const subtemasConFallos = useMemo(() => {
    const conteo = new Map<string, number>();
    const unidadesSet = new Set(unidades);
    for (const p of preguntasExistentes) {
      if (!unidadesSet.has(p.unidadId)) continue;
      const st = progreso.preguntasEstado[p.id];
      if (st && st.totalFallos > 0 && !st.dominada) {
        conteo.set(p.subtema, (conteo.get(p.subtema) ?? 0) + st.totalFallos);
      }
    }
    return Array.from(conteo.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([subtema]) => subtema);
  }, [preguntasExistentes, progreso.preguntasEstado, unidades]);

  const sugerenciasPrompt = useMemo(() => {
    const lista: Array<{ etiqueta: string; texto: string }> = [
      {
        etiqueta: 'Estilo examen UAX',
        texto:
          'Enunciados claros y concisos estilo examen oficial, equilibrando teoría y aplicación directa.',
      },
      {
        etiqueta: 'Trampas típicas',
        texto:
          'Prioriza errores frecuentes de examen (matices en definiciones, condiciones necesarias vs suficientes y contraejemplos).',
      },
      {
        etiqueta: 'Más práctica numérica',
        texto:
          'Incluye ejercicios breves de cálculo directo paso a paso que puedan resolverse sin calculadora.',
      },
    ];

    if (subtemasConFallos.length > 0) {
      lista.push({
        etiqueta: 'Reforzar mis fallos',
        texto: `Enfócate especialmente en reforzar estos subtemas donde he fallado recientemente: ${subtemasConFallos.join(', ')}.`,
      });
    } else {
      lista.push({
        etiqueta: 'Solo conceptos teóricos',
        texto:
          'Preguntas conceptuales rápidas sin cálculos largos, centradas en propiedades, teoremas y definiciones clave.',
      });
    }

    return lista;
  }, [subtemasConFallos]);

  if (!abierto) return null;

  const todasUnidadesDisponibles = unidadesDisponibles;
  const todasSeleccionadas = unidades.length === todasUnidadesDisponibles.length;

  const toggleUnidad = (id: string) => {
    setUnidades((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const toggleDificultad = (dif: DificultadPregunta) => {
    setDificultades((prev) =>
      prev.includes(dif)
        ? prev.length > 1
          ? prev.filter((x) => x !== dif)
          : prev
        : [...prev, dif]
    );
  };

  const toggleTipo = (tipo: TipoPregunta) => {
    setTipos((prev) =>
      prev.includes(tipo)
        ? prev.length > 1
          ? prev.filter((x) => x !== tipo)
          : prev
        : [...prev, tipo]
    );
  };

  const handleGenerar = async () => {
    setCargando(true);
    setErrorMsg(null);

    try {
      const enunciadosExistentes = preguntasExistentes
        .filter((p) => unidades.includes(p.unidadId))
        .slice(-30)
        .map((p) => p.enunciado);

      const response = await fetch('/api/generar-preguntas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          asignaturaId: asignatura.meta.id,
          unidades,
          dificultades,
          cantidad,
          tipos,
          promptUsuario: promptUsuario.trim(),
          enunciadosExistentes,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        preguntas?: PreguntaPool[];
        error?: string;
      };

      if (!response.ok) {
        setErrorMsg(
          data.error ||
            'No se pudieron generar las preguntas en este momento. Inténtalo de nuevo.'
        );
        return;
      }

      const nuevas = Array.isArray(data.preguntas) ? data.preguntas : [];
      if (nuevas.length === 0) {
        setErrorMsg('No se devolvieron preguntas nuevas. Prueba con otras indicaciones.');
        return;
      }

      onPreguntasGeneradas(nuevas);
      setGeneradasRecientes(nuevas);
    } catch {
      setErrorMsg(
        'No se pudo conectar con el servidor para generar las preguntas. Comprueba tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setCargando(false);
    }
  };

  const resumenPorUnidadGeneradas = generadasRecientes
    ? temario.unidades
        .map((u) => ({
          numero: u.numero,
          cantidad: generadasRecientes.filter((p) => p.unidadId === u.id).length,
        }))
        .filter((x) => x.cantidad > 0)
    : [];

  const resumenDificultadTexto =
    dificultades.length === 3
      ? 'Todos los niveles'
      : dificultades
          .map((d) => DIFICULTADES_META.find((m) => m.id === d)?.label ?? d)
          .join(', ');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-generar-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[1px]"
      onClick={() => {
        if (!cargando) onCerrar();
      }}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del modal */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <h2
              id="modal-generar-titulo"
              className="font-serif text-xl font-semibold text-slate-900 dark:text-slate-50"
            >
              Generar nuevas preguntas de test
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Elige unidades, dificultad, formato y añade indicaciones específicas sobre qué quieres practicar.
            </p>
          </div>
          <button
            type="button"
            disabled={cargando}
            onClick={onCerrar}
            aria-label="Cerrar ventana"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cuerpo */}
        {generadasRecientes ? (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Se han añadido {generadasRecientes.length} preguntas nuevas a tu banco
                </span>
              </div>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 tabular-nums">
                Reparto:{' '}
                {resumenPorUnidadGeneradas
                  .map((r) => `Unidad ${r.numero} (${r.cantidad})`)
                  .join(' · ')}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Vista rápida de los subtemas generados
              </p>
              <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 max-h-56 overflow-y-auto">
                {generadasRecientes.map((p, idx) => {
                  const uInfo = temario.unidades.find((u) => u.id === p.unidadId);
                  return (
                    <li
                      key={p.id}
                      className="px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
                    >
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        <span className="font-mono text-slate-500 mr-1.5 tabular-nums">
                          {idx + 1}.
                        </span>
                        {p.subtema}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {uInfo ? `U${uInfo.numero}` : p.unidadId} ·{' '}
                        <span className="capitalize">{p.dificultad}</span> ·{' '}
                        {p.tipo === 'multiple'
                          ? 'Opción múltiple'
                          : p.tipo === 'verdadero_falso'
                            ? 'V/F'
                            : 'Respuesta corta'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setGeneradasRecientes(null)}
                className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Generar otro lote
              </button>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onCerrar}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  Guardar y cerrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onIniciarTestConPreguntas(generadasRecientes);
                    onCerrar();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Practicar estas {generadasRecientes.length} preguntas ahora</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* 1. Unidades */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  1. Unidades del temario
                </label>
                {!todasSeleccionadas && (
                  <button
                    type="button"
                    disabled={cargando}
                    onClick={() => setUnidades(todasUnidadesDisponibles)}
                    className="text-xs text-sky-700 dark:text-sky-400 hover:underline cursor-pointer disabled:opacity-40"
                  >
                    Seleccionar todas
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {temario.unidades.map((u) => {
                  const activa = unidades.includes(u.id);
                  return (
                    <button
                      key={u.id}
                      type="button"
                      disabled={!u.disponible || cargando}
                      onClick={() => toggleUnidad(u.id)}
                      className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        activa
                          ? 'border-sky-600 bg-sky-50/80 dark:bg-sky-950/35 text-slate-900 dark:text-slate-50'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          Unidad {u.numero} · {nombreCortoUnidad(u.titulo)}
                        </p>
                      </div>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                          activa
                            ? 'bg-sky-600 border-sky-600 text-white'
                            : 'border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {activa && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Dificultad */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  2. Nivel de dificultad
                </label>
                {dificultades.length < 3 && (
                  <button
                    type="button"
                    disabled={cargando}
                    onClick={() => setDificultades(['basico', 'medio', 'trampa'])}
                    className="text-xs text-sky-700 dark:text-sky-400 hover:underline cursor-pointer disabled:opacity-40"
                  >
                    Todos los niveles
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {DIFICULTADES_META.map((d) => {
                  const activa = dificultades.includes(d.id);
                  return (
                    <button
                      key={d.id}
                      type="button"
                      disabled={cargando}
                      onClick={() => toggleDificultad(d.id)}
                      className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                        activa
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-600'
                      }`}
                    >
                      <p className="text-xs font-semibold">{d.label}</p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          activa
                            ? 'text-slate-200 dark:text-sky-100'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {d.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Cantidad y formato */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  3. Cantidad de preguntas
                </label>
                <div className="flex items-center gap-1.5">
                  {CANTIDADES_OPCIONES.map((n) => (
                    <button
                      key={n}
                      type="button"
                      disabled={cargando}
                      onClick={() => setCantidad(n)}
                      className={`flex-1 py-2 text-xs font-mono font-medium rounded-lg border transition-colors cursor-pointer tabular-nums disabled:opacity-50 ${
                        cantidad === n
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  4. Formato de respuesta
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {TIPOS_META.map((t) => {
                    const activo = tipos.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        disabled={cargando}
                        onClick={() => toggleTipo(t.id)}
                        className={`px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                          activo
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-600 dark:bg-sky-600'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 5. Prompt personalizado */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="prompt-generador-preguntas"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  5. Qué tipo de preguntas quieres (opcional)
                </label>
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                  {promptUsuario.length}/600
                </span>
              </div>

              <textarea
                id="prompt-generador-preguntas"
                rows={3}
                maxLength={600}
                disabled={cargando}
                value={promptUsuario}
                onChange={(e) => setPromptUsuario(e.target.value)}
                placeholder="Ej.: Enfócate en preguntas trampa sobre diagramas de Hasse, contrarrecíproco y combinaciones con repetición, con explicaciones muy claras."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/40 disabled:opacity-50 resize-y"
              />

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-0.5">
                  Ideas rápidas:
                </span>
                {sugerenciasPrompt.map((sug) => (
                  <button
                    key={sug.etiqueta}
                    type="button"
                    disabled={cargando}
                    onClick={() => setPromptUsuario(sug.texto)}
                    className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer disabled:opacity-40 whitespace-nowrap"
                  >
                    {sug.etiqueta}
                  </button>
                ))}
              </div>
            </div>

            {/* Error */}
            {errorMsg && (
              <div className="p-3.5 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/30 text-xs text-rose-900 dark:text-rose-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            {/* Pie del modal */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {cantidad} preguntas · {unidades.length}{' '}
                {unidades.length === 1 ? 'unidad' : 'unidades'} · {resumenDificultadTexto}
              </p>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={cargando}
                  onClick={onCerrar}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={cargando}
                  onClick={handleGenerar}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 disabled:opacity-60 cursor-pointer disabled:cursor-wait whitespace-nowrap"
                >
                  {cargando ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Generando {cantidad} preguntas...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Generar {cantidad} preguntas</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
