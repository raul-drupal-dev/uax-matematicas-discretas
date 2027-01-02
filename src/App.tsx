import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  AsignaturaData,
  EstadoApartado,
  HistorialTest,
  ModuloActivo,
  PreguntaPool,
  ProgresoUsuario,
} from './types';
import { obtenerAsignaturaPorId, obtenerUnidadesDisponibles } from './data';
import {
  actualizarEstadoApartado,
  agregarPreguntasGeneradas,
  cargarProgreso,
  cargarTemaGlobal,
  crearProgresoInicial,
  guardarHistorialTest,
  guardarProgreso,
  guardarSesionExamenEjercicios,
  guardarTemaGlobal,
  registrarIntentoExamenApartado,
  registrarResultadoPregunta,
  reiniciarEjerciciosProgreso,
  reiniciarTestsProgreso,
} from './utils/storage';
import { GlossaryProvider } from './context/GlossaryContext';
import { SubjectProvider } from './context/SubjectContext';
import { HubView } from './components/HubView';
import { TemarioView } from './components/TemarioView';
import { EjerciciosView } from './components/EjerciciosView';
import { JuegosView } from './components/JuegosView';
import { TestsView } from './components/TestsView';
import { GlosarioView } from './components/GlosarioView';
import { ProgresoDrawer } from './components/ProgresoDrawer';

const ALL_NAV_ITEMS: Array<{ id: ModuloActivo; label: string }> = [
  { id: 'temario', label: 'Temario' },
  { id: 'ejercicios', label: 'Ejercicios' },
  { id: 'juegos', label: 'Juegos' },
  { id: 'tests', label: 'Tests' },
  { id: 'glosario', label: 'Glosario' },
];

function leerAsignaturaIdDesdeUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.pathname.match(/^\/asignatura\/([^/]+)\/?$/);
  if (!match) return null;
  const id = decodeURIComponent(match[1]);
  return obtenerAsignaturaPorId(id) ? id : null;
}

interface SubjectWorkspaceProps {
  asignatura: AsignaturaData;
  tema: 'claro' | 'oscuro';
  onToggleTema: () => void;
  onVolverAlHub: () => void;
}

function SubjectWorkspace({
  asignatura,
  tema,
  onToggleTema,
  onVolverAlHub,
}: SubjectWorkspaceProps) {
  const navItems = ALL_NAV_ITEMS.filter((item) =>
    asignatura.meta.modulosActivos.includes(item.id)
  );
  const moduloInicial = navItems[0]?.id ?? 'temario';
  const primeraUnidad =
    obtenerUnidadesDisponibles(asignatura)[0] ?? asignatura.temario.unidades[0]?.id ?? 'unidad-1';

  const [modulo, setModulo] = useState<ModuloActivo>(moduloInicial);
  const [unidadSeleccionada, setUnidadSeleccionada] = useState<string>(primeraUnidad);
  const [progreso, setProgreso] = useState<ProgresoUsuario>(() =>
    cargarProgreso(asignatura.meta.storageKey, asignatura.meta.id)
  );
  const [drawerAbierto, setDrawerAbierto] = useState(false);

  // Estado para navegación cruzada Glosario <-> Temario y citas [1], [2], [3]
  const [glosarioDestacadoId, setGlosarioDestacadoId] = useState<string | null>(null);
  const [moduloOrigenGlosario, setModuloOrigenGlosario] = useState<ModuloActivo | null>(null);
  const [bloqueTemarioDestacadoId, setBloqueTemarioDestacadoId] = useState<string | null>(null);

  // Sincronizar tema global dentro del estado de progreso y persistir en localStorage aislado
  useEffect(() => {
    setProgreso((prev) => (prev.tema === tema ? prev : { ...prev, tema }));
  }, [tema]);

  useEffect(() => {
    guardarProgreso(asignatura.meta.storageKey, progreso);
  }, [asignatura.meta.storageKey, progreso]);

  const irAGlosario = useCallback(
    (entradaId: string) => {
      if (!asignatura.meta.modulosActivos.includes('glosario')) return;
      if (modulo !== 'glosario') {
        setModuloOrigenGlosario(modulo);
      }
      setGlosarioDestacadoId(entradaId);
      setModulo('glosario');
    },
    [modulo, asignatura.meta.modulosActivos]
  );

  const irATemarioBloque = useCallback((unidadId: string, bloqueId: string) => {
    setUnidadSeleccionada(unidadId);
    setBloqueTemarioDestacadoId(bloqueId);
    setModulo('temario');
  }, []);

  const cambiarModuloManual = (destino: ModuloActivo) => {
    if (destino === 'glosario') {
      setGlosarioDestacadoId(null);
      setModuloOrigenGlosario(null);
    }
    if (destino === 'temario') {
      setBloqueTemarioDestacadoId(null);
    }
    setModulo(destino);
  };

  const handleCambiarEstadoApartado = (apartadoId: string, estado: EstadoApartado) => {
    setProgreso((prev) => actualizarEstadoApartado(prev, apartadoId, estado));
  };

  const handleRegistrarIntentoExamenApartado = (
    apartadoId: string,
    correcto: boolean,
    autoevaluado: boolean
  ) => {
    setProgreso((prev) =>
      registrarIntentoExamenApartado(prev, apartadoId, correcto, autoevaluado)
    );
  };

  const handleGuardarSesionExamenEjercicios = (
    aciertos: number,
    fallos: number,
    total: number,
    unidadLabel: string
  ) => {
    setProgreso((prev) =>
      guardarSesionExamenEjercicios(prev, { aciertos, fallos, total, unidadLabel })
    );
  };

  const handleRegistrarRespuestaPool = (preguntaId: string, correcta: boolean) => {
    setProgreso((prev) => registrarResultadoPregunta(prev, preguntaId, correcta));
  };

  const handleGuardarHistorialTest = (entrada: Omit<HistorialTest, 'id' | 'fecha'>) => {
    setProgreso((prev) => guardarHistorialTest(prev, entrada));
  };

  const handleAgregarPreguntasGeneradas = (nuevas: PreguntaPool[]) => {
    setProgreso((prev) => agregarPreguntasGeneradas(prev, nuevas));
  };

  const handleReiniciarEjercicios = (apartadoIds?: string[]) => {
    setProgreso((prev) => reiniciarEjerciciosProgreso(prev, apartadoIds));
  };

  const handleReiniciarTests = (incluirGeneradas: boolean) => {
    setProgreso((prev) => reiniciarTestsProgreso(prev, incluirGeneradas));
  };

  const handleGuardarSimulacro = (
    aciertosTest: number,
    totalTest: number,
    ejerciciosAutoevaluados: number,
    totalEjercicios: number,
    tiempoUsadoSegundos: number | null
  ) => {
    setProgreso((prev) => ({
      ...prev,
      historialSimulacros: [
        {
          fecha: new Date().toISOString(),
          aciertosTest,
          totalTest,
          ejerciciosAutoevaluados,
          totalEjercicios,
          tiempoUsadoSegundos,
        },
        ...prev.historialSimulacros,
      ].slice(0, 20),
    }));
  };

  const tieneGlosario = asignatura.meta.modulosActivos.includes('glosario');
  const tieneEjercicios = asignatura.meta.modulosActivos.includes('ejercicios');

  return (
    <SubjectProvider asignatura={asignatura}>
      <GlossaryProvider value={{ irAGlosario, irATemarioBloque }}>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
          {/* Top Bar Contract: 3 zonas (Brand + volver | links | 1 acción primaria) */}
          <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
              {/* Zona 1: Volver al hub + Brand title */}
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={onVolverAlHub}
                  title="Volver a todas las asignaturas"
                  aria-label="Volver a todas las asignaturas"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-50 transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Asignaturas</span>
                </button>
                <span
                  aria-hidden="true"
                  className="h-4 w-px bg-slate-200 dark:bg-slate-800 shrink-0"
                />
                <button
                  type="button"
                  onClick={() => cambiarModuloManual(moduloInicial)}
                  className="flex items-center gap-2 font-serif text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap truncate cursor-pointer"
                >
                  <span className="truncate">{asignatura.meta.nombreMarca}</span>
                  <span className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {asignatura.meta.curso}º
                  </span>
                </button>
              </div>

              {/* Zona 2: Enlaces de navegación activos */}
              <nav
                aria-label="Navegación principal"
                className="hidden md:flex items-center gap-7 text-sm font-medium"
              >
                {navItems.map((item) => {
                  const activo = modulo === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => cambiarModuloManual(item.id)}
                      className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                        activo
                          ? 'border-sky-600 text-slate-950 dark:text-white'
                          : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              {/* Zona 3: 1 acción primaria */}
              <button
                type="button"
                onClick={() => setDrawerAbierto(true)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Mi progreso
              </button>
            </div>

            {/* Navegación móvil compacta */}
            <nav
              aria-label="Navegación móvil"
              className="md:hidden flex items-center justify-around border-t border-slate-200 dark:border-slate-800 px-2 py-1.5 bg-white dark:bg-slate-950 overflow-x-auto"
            >
              {navItems.map((item) => {
                const activo = modulo === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => cambiarModuloManual(item.id)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                      activo
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-950 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </header>

          {/* Área principal */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
            {modulo === 'temario' && (
              <TemarioView
                unidadSeleccionada={unidadSeleccionada}
                onSeleccionarUnidad={setUnidadSeleccionada}
                onIrAEjercicios={() =>
                  cambiarModuloManual(tieneEjercicios ? 'ejercicios' : 'tests')
                }
                bloqueDestacadoId={bloqueTemarioDestacadoId}
              />
            )}

            {modulo === 'ejercicios' && tieneEjercicios && (
              <EjerciciosView
                unidadInicial={unidadSeleccionada}
                progreso={progreso}
                onCambiarEstadoApartado={handleCambiarEstadoApartado}
                onRegistrarIntentoExamenApartado={handleRegistrarIntentoExamenApartado}
                onGuardarSesionExamenEjercicios={handleGuardarSesionExamenEjercicios}
                onReiniciarEjercicios={handleReiniciarEjercicios}
              />
            )}

            {modulo === 'juegos' && (
              <JuegosView
                progreso={progreso}
                onActualizarProgreso={setProgreso}
                onRegistrarRespuestaPool={handleRegistrarRespuestaPool}
              />
            )}

            {modulo === 'tests' && (
              <TestsView
                progreso={progreso}
                onRegistrarRespuestaPool={handleRegistrarRespuestaPool}
                onGuardarHistorialTest={handleGuardarHistorialTest}
                onAgregarPreguntasGeneradas={handleAgregarPreguntasGeneradas}
                onReiniciarTests={handleReiniciarTests}
                onGuardarSimulacro={handleGuardarSimulacro}
              />
            )}

            {modulo === 'glosario' && tieneGlosario && (
              <GlosarioView
                entradaDestacadaId={glosarioDestacadoId}
                moduloOrigen={moduloOrigenGlosario}
                onVolverOrigen={() => {
                  if (moduloOrigenGlosario) {
                    setModulo(moduloOrigenGlosario);
                    setModuloOrigenGlosario(null);
                  }
                }}
                onIrATemarioBloque={irATemarioBloque}
              />
            )}
          </main>

          {/* Pie discreto con accesos reales */}
          <footer className="border-t border-slate-200 dark:border-slate-800 py-6 mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span>
                {asignatura.meta.nombre} ({asignatura.meta.curso}º) · {asignatura.meta.universidad}{' '}
                · Apuntes de {asignatura.meta.profesor}
              </span>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onVolverAlHub}
                  className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                >
                  Cambiar asignatura
                </button>
                {tieneGlosario && (
                  <button
                    type="button"
                    onClick={() => cambiarModuloManual('glosario')}
                    className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                  >
                    Glosario unificado
                  </button>
                )}
                <button
                  type="button"
                  onClick={onToggleTema}
                  className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                >
                  {tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerAbierto(true)}
                  className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
                >
                  Exportar / Importar progreso
                </button>
              </div>
            </div>
          </footer>

          <ProgresoDrawer
            abierto={drawerAbierto}
            onCerrar={() => setDrawerAbierto(false)}
            progreso={progreso}
            onToggleTema={onToggleTema}
            onImportarProgreso={(nuevo) => setProgreso({ ...nuevo, tema })}
            onReiniciarEjercicios={() => handleReiniciarEjercicios()}
            onReiniciarTests={handleReiniciarTests}
            onReiniciarProgreso={() =>
              setProgreso(crearProgresoInicial(asignatura.meta.id, tema))
            }
          />
        </div>
      </GlossaryProvider>
    </SubjectProvider>
  );
}

export default function App() {
  const [asignaturaId, setAsignaturaId] = useState<string | null>(() =>
    leerAsignaturaIdDesdeUrl()
  );
  const [tema, setTema] = useState<'claro' | 'oscuro'>(() => cargarTemaGlobal());

  const asignaturaActiva = obtenerAsignaturaPorId(asignaturaId);

  // Sincronizar clase dark en <html> y persistir preferencia global de tema
  useEffect(() => {
    const root = document.documentElement;
    if (tema === 'oscuro') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    guardarTemaGlobal(tema);
  }, [tema]);

  // Actualizar título de pestaña según pantalla activa
  useEffect(() => {
    if (asignaturaActiva) {
      document.title = `${asignaturaActiva.meta.nombre} · UAX Estudio`;
    } else {
      document.title = 'UAX Estudio · Asignaturas';
    }
  }, [asignaturaActiva]);

  // Escuchar navegación atrás/adelante del navegador
  useEffect(() => {
    const onPopState = () => {
      setAsignaturaId(leerAsignaturaIdDesdeUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const abrirAsignatura = useCallback((id: string) => {
    if (!obtenerAsignaturaPorId(id)) return;
    window.history.pushState({ asignaturaId: id }, '', `/asignatura/${encodeURIComponent(id)}`);
    setAsignaturaId(id);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const volverAlHub = useCallback(() => {
    window.history.pushState({}, '', '/');
    setAsignaturaId(null);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleToggleTema = useCallback(() => {
    setTema((prev) => (prev === 'oscuro' ? 'claro' : 'oscuro'));
  }, []);

  if (!asignaturaActiva) {
    return (
      <HubView
        tema={tema}
        onToggleTema={handleToggleTema}
        onSeleccionarAsignatura={abrirAsignatura}
      />
    );
  }

  return (
    <SubjectWorkspace
      key={asignaturaActiva.meta.id}
      asignatura={asignaturaActiva}
      tema={tema}
      onToggleTema={handleToggleTema}
      onVolverAlHub={volverAlHub}
    />
  );
}
