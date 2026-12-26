import {
  ProgresoUsuario,
  EstadoApartado,
  ProgresoPregunta,
  HistorialApartadoExamen,
  SesionExamenEjercicios,
} from '../types';

export const STORAGE_KEY = 'matematicas_discretas_uax_progreso_v1';

export function crearProgresoInicial(): ProgresoUsuario {
  return {
    version: 1,
    tema: 'claro',
    ejerciciosEstado: {},
    ejerciciosExamenHistorial: {},
    historialExamenesEjercicios: [],
    preguntasEstado: {},
    mejorRachaVF: 0,
    rachaActualVF: 0,
    flashcardsRevisadas: [],
    demostracionesCompletadas: [],
    emparejarCompletados: [],
    historialSimulacros: [],
    actualizadoEn: new Date().toISOString(),
  };
}

export function cargarProgreso(): ProgresoUsuario {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return crearProgresoInicial();
    const parsed = JSON.parse(raw) as Partial<ProgresoUsuario>;
    return {
      ...crearProgresoInicial(),
      ...parsed,
      ejerciciosEstado: parsed.ejerciciosEstado ?? {},
      ejerciciosExamenHistorial: parsed.ejerciciosExamenHistorial ?? {},
      historialExamenesEjercicios: Array.isArray(parsed.historialExamenesEjercicios)
        ? parsed.historialExamenesEjercicios
        : [],
      preguntasEstado: parsed.preguntasEstado ?? {},
      flashcardsRevisadas: Array.isArray(parsed.flashcardsRevisadas) ? parsed.flashcardsRevisadas : [],
      demostracionesCompletadas: Array.isArray(parsed.demostracionesCompletadas) ? parsed.demostracionesCompletadas : [],
      emparejarCompletados: Array.isArray(parsed.emparejarCompletados) ? parsed.emparejarCompletados : [],
      historialSimulacros: Array.isArray(parsed.historialSimulacros) ? parsed.historialSimulacros : [],
    };
  } catch {
    return crearProgresoInicial();
  }
}

export function guardarProgreso(progreso: ProgresoUsuario): void {
  try {
    const actualizado: ProgresoUsuario = {
      ...progreso,
      actualizadoEn: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(actualizado));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function registrarResultadoPregunta(
  prev: ProgresoUsuario,
  preguntaId: string,
  correcta: boolean
): ProgresoUsuario {
  const actual: ProgresoPregunta = prev.preguntasEstado[preguntaId] ?? {
    aciertosSeguidos: 0,
    totalAciertos: 0,
    totalFallos: 0,
    dominada: false,
    ultimoResultado: null,
  };

  const nuevosSeguidos = correcta ? actual.aciertosSeguidos + 1 : 0;
  const dominada = correcta ? actual.dominada || nuevosSeguidos >= 2 : false;

  const siguiente: ProgresoPregunta = {
    aciertosSeguidos: nuevosSeguidos,
    totalAciertos: actual.totalAciertos + (correcta ? 1 : 0),
    totalFallos: actual.totalFallos + (correcta ? 0 : 1),
    dominada,
    ultimoResultado: correcta ? 'acierto' : 'fallo',
  };

  return {
    ...prev,
    preguntasEstado: {
      ...prev.preguntasEstado,
      [preguntaId]: siguiente,
    },
    actualizadoEn: new Date().toISOString(),
  };
}

export function actualizarEstadoApartado(
  prev: ProgresoUsuario,
  apartadoId: string,
  estado: EstadoApartado
): ProgresoUsuario {
  return {
    ...prev,
    ejerciciosEstado: {
      ...prev.ejerciciosEstado,
      [apartadoId]: estado,
    },
    actualizadoEn: new Date().toISOString(),
  };
}

export function registrarIntentoExamenApartado(
  prev: ProgresoUsuario,
  apartadoId: string,
  correcto: boolean,
  autoevaluado: boolean
): ProgresoUsuario {
  const actual: HistorialApartadoExamen = prev.ejerciciosExamenHistorial[apartadoId] ?? {
    intentos: 0,
    aciertos: 0,
    fallos: 0,
    ultimoResultado: correcto ? 'acierto' : 'fallo',
    ultimaFecha: new Date().toISOString(),
    autoevaluado,
  };

  const actualizado: HistorialApartadoExamen = {
    intentos: actual.intentos + 1,
    aciertos: actual.aciertos + (correcto ? 1 : 0),
    fallos: actual.fallos + (correcto ? 0 : 1),
    ultimoResultado: correcto ? 'acierto' : 'fallo',
    ultimaFecha: new Date().toISOString(),
    autoevaluado,
  };

  return {
    ...prev,
    ejerciciosEstado: {
      ...prev.ejerciciosEstado,
      [apartadoId]: correcto ? 'dominado' : 'me_cuesta',
    },
    ejerciciosExamenHistorial: {
      ...prev.ejerciciosExamenHistorial,
      [apartadoId]: actualizado,
    },
    actualizadoEn: new Date().toISOString(),
  };
}

export function guardarSesionExamenEjercicios(
  prev: ProgresoUsuario,
  sesion: Omit<SesionExamenEjercicios, 'fecha'>
): ProgresoUsuario {
  const nueva: SesionExamenEjercicios = {
    ...sesion,
    fecha: new Date().toISOString(),
  };
  return {
    ...prev,
    historialExamenesEjercicios: [nueva, ...prev.historialExamenesEjercicios].slice(0, 30),
    actualizadoEn: new Date().toISOString(),
  };
}

export function exportarProgresoJSON(progreso: ProgresoUsuario): void {
  const blob = new Blob([JSON.stringify(progreso, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'progreso.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function validarProgresoImportado(data: unknown): ProgresoUsuario | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Partial<ProgresoUsuario>;
  if (typeof obj.version !== 'number') return null;
  return {
    ...crearProgresoInicial(),
    ...obj,
    ejerciciosEstado:
      obj.ejerciciosEstado && typeof obj.ejerciciosEstado === 'object'
        ? obj.ejerciciosEstado
        : {},
    ejerciciosExamenHistorial:
      obj.ejerciciosExamenHistorial && typeof obj.ejerciciosExamenHistorial === 'object'
        ? obj.ejerciciosExamenHistorial
        : {},
    historialExamenesEjercicios: Array.isArray(obj.historialExamenesEjercicios)
      ? obj.historialExamenesEjercicios
      : [],
    preguntasEstado:
      obj.preguntasEstado && typeof obj.preguntasEstado === 'object'
        ? obj.preguntasEstado
        : {},
    flashcardsRevisadas: Array.isArray(obj.flashcardsRevisadas) ? obj.flashcardsRevisadas : [],
    demostracionesCompletadas: Array.isArray(obj.demostracionesCompletadas)
      ? obj.demostracionesCompletadas
      : [],
    emparejarCompletados: Array.isArray(obj.emparejarCompletados) ? obj.emparejarCompletados : [],
    historialSimulacros: Array.isArray(obj.historialSimulacros) ? obj.historialSimulacros : [],
    actualizadoEn: new Date().toISOString(),
  };
}
