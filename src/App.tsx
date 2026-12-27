import { useCallback, useEffect, useState } from 'react';
import { ModuloActivo, EstadoApartado, ProgresoUsuario, HistorialTest, PreguntaPool } from './types';
import {
  cargarProgreso,
  guardarProgreso,
  crearProgresoInicial,
  actualizarEstadoApartado,
  registrarResultadoPregunta,
  registrarIntentoExamenApartado,
  guardarSesionExamenEjercicios,
  guardarHistorialTest,
  agregarPreguntasGeneradas,
  reiniciarEjerciciosProgreso,
  reiniciarTestsProgreso,
} from './utils/storage';
import { GlossaryProvider } from './context/GlossaryContext';
import { TemarioView } from './components/TemarioView';
import { EjerciciosView } from './components/EjerciciosView';
import { JuegosView } from './components/JuegosView';
import { TestsView } from './components/TestsView';
import { GlosarioView } from './components/GlosarioView';
import { ProgresoDrawer } from './components/ProgresoDrawer';

const NAV_ITEMS: Array<{ id: ModuloActivo; label: string }> = [
  { id: 'temario', label: 'Temario' },
  { id: 'ejercicios', label: 'Ejercicios' },
  { id: 'juegos', label: 'Juegos' },
  { id: 'tests', label: 'Tests' },
  { id: 'glosario', label: 'Glosario' },
];

export default function App() {
  const [modulo, setModulo] = useState<ModuloActivo>('temario');
  const [unidadSeleccionada, setUnidadSeleccionada] = useState<string>('unidad-1');
  const [progreso, setProgreso] = useState<ProgresoUsuario>(() => cargarProgreso());
  const [drawerAbierto, setDrawerAbierto] = useState(false);

  // Estado para navegación cruzada Glosario <-> Temario y citas [1], [2], [3]
  const [glosarioDestacadoId, setGlosarioDestacadoId] = useState<string | null>(null);
  const [moduloOrigenGlosario, setModuloOrigenGlosario] = useState<ModuloActivo | null>(null);
  const [bloqueTemarioDestacadoId, setBloqueTemarioDestacadoId] = useState<string | null>(null);

  // Sincronizar tema oscuro/claro en <html> y persistir en localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (progreso.tema === 'oscuro') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    guardarProgreso(progreso);
  }, [progreso]);

  const irAGlosario = useCallback(
    (entradaId: string) => {
      if (modulo !== 'glosario') {
        setModuloOrigenGlosario(modulo);
      }
      setGlosarioDestacadoId(entradaId);
      setModulo('glosario');
    },
    [modulo]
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

  const handleToggleTema = () => {
    setProgreso((prev) => ({
      ...prev,
      tema: prev.tema === 'oscuro' ? 'claro' : 'oscuro',
    }));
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

  return (
    <GlossaryProvider value={{ irAGlosario, irATemarioBloque }}>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
        {/* Top Bar Contract estricto: 3 zonas (Brand | 5 links | 1 acción primaria) */}
        <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
            {/* Zona 1: Brand title en una sola línea */}
            <button
              type="button"
              onClick={() => cambiarModuloManual('temario')}
              className="font-serif text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              matematicas discretas
            </button>

            {/* Zona 2: 5 enlaces de navegación limpios en una sola línea */}
            <nav
              aria-label="Navegación principal"
              className="hidden md:flex items-center gap-7 text-sm font-medium"
            >
              {NAV_ITEMS.map((item) => {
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
            {NAV_ITEMS.map((item) => {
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
              onIrAEjercicios={() => cambiarModuloManual('ejercicios')}
              bloqueDestacadoId={bloqueTemarioDestacadoId}
            />
          )}

          {modulo === 'ejercicios' && (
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

          {modulo === 'glosario' && (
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
              Matemáticas Discretas · Universidad Alfonso X el Sabio (UAX) · Apuntes de Robert Monjo
            </span>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => cambiarModuloManual('glosario')}
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                Glosario unificado
              </button>
              <button
                type="button"
                onClick={handleToggleTema}
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                {progreso.tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              </button>
              <button
                type="button"
                onClick={() => setDrawerAbierto(true)}
                className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
              >
                Exportar / Importar progreso.json
              </button>
            </div>
          </div>
        </footer>

        <ProgresoDrawer
          abierto={drawerAbierto}
          onCerrar={() => setDrawerAbierto(false)}
          progreso={progreso}
          onToggleTema={handleToggleTema}
          onImportarProgreso={(nuevo) => setProgreso(nuevo)}
          onReiniciarEjercicios={() => handleReiniciarEjercicios()}
          onReiniciarTests={handleReiniciarTests}
          onReiniciarProgreso={() => setProgreso(crearProgresoInicial())}
        />
      </div>
    </GlossaryProvider>
  );
}
