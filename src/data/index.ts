import temarioRaw from './temario.json';
import unidad1TeoriaRaw from './unidades/unidad-1-teoria.json';
import unidad1EjerciciosRaw from './unidades/unidad-1-ejercicios.json';
import unidad1PoolRaw from './pools/unidad-1-pool.json';
import unidad2TeoriaRaw from './unidades/unidad-2-teoria.json';
import unidad2EjerciciosRaw from './unidades/unidad-2-ejercicios.json';
import unidad2PoolRaw from './pools/unidad-2-pool.json';
import unidad3TeoriaRaw from './unidades/unidad-3-teoria.json';
import unidad3EjerciciosRaw from './unidades/unidad-3-ejercicios.json';
import unidad3PoolRaw from './pools/unidad-3-pool.json';
import unidad4TeoriaRaw from './unidades/unidad-4-teoria.json';
import unidad4EjerciciosRaw from './unidades/unidad-4-ejercicios.json';
import unidad4PoolRaw from './pools/unidad-4-pool.json';
import unidad5TeoriaRaw from './unidades/unidad-5-teoria.json';
import unidad5EjerciciosRaw from './unidades/unidad-5-ejercicios.json';
import unidad5PoolRaw from './pools/unidad-5-pool.json';
import unidad6TeoriaRaw from './unidades/unidad-6-teoria.json';
import unidad6EjerciciosRaw from './unidades/unidad-6-ejercicios.json';
import unidad6PoolRaw from './pools/unidad-6-pool.json';
import glosarioRaw from './glosario.json';
import {
  TemarioData,
  UnidadTeoriaData,
  UnidadEjerciciosData,
  UnidadPoolData,
  GlosarioData,
  PreguntaPool,
  ApartadoEjercicio,
  EjercicioClase,
} from '../types';

export const TEMARIO: TemarioData = temarioRaw as TemarioData;
export const GLOSARIO: GlosarioData = glosarioRaw as GlosarioData;

// Registro modular completo para las 6 unidades del curso.
export const TEORIA_POR_UNIDAD: Record<string, UnidadTeoriaData> = {
  'unidad-1': unidad1TeoriaRaw as UnidadTeoriaData,
  'unidad-2': unidad2TeoriaRaw as UnidadTeoriaData,
  'unidad-3': unidad3TeoriaRaw as UnidadTeoriaData,
  'unidad-4': unidad4TeoriaRaw as UnidadTeoriaData,
  'unidad-5': unidad5TeoriaRaw as UnidadTeoriaData,
  'unidad-6': unidad6TeoriaRaw as UnidadTeoriaData,
};

export const EJERCICIOS_POR_UNIDAD: Record<string, UnidadEjerciciosData> = {
  'unidad-1': unidad1EjerciciosRaw as UnidadEjerciciosData,
  'unidad-2': unidad2EjerciciosRaw as UnidadEjerciciosData,
  'unidad-3': unidad3EjerciciosRaw as UnidadEjerciciosData,
  'unidad-4': unidad4EjerciciosRaw as UnidadEjerciciosData,
  'unidad-5': unidad5EjerciciosRaw as UnidadEjerciciosData,
  'unidad-6': unidad6EjerciciosRaw as UnidadEjerciciosData,
};

export const POOL_POR_UNIDAD: Record<string, UnidadPoolData> = {
  'unidad-1': unidad1PoolRaw as UnidadPoolData,
  'unidad-2': unidad2PoolRaw as UnidadPoolData,
  'unidad-3': unidad3PoolRaw as UnidadPoolData,
  'unidad-4': unidad4PoolRaw as UnidadPoolData,
  'unidad-5': unidad5PoolRaw as UnidadPoolData,
  'unidad-6': unidad6PoolRaw as UnidadPoolData,
};

export function obtenerUnidadesDisponibles(): string[] {
  return TEMARIO.unidades.filter((u) => u.disponible).map((u) => u.id);
}

export function obtenerTodasLasPreguntas(
  unidadIds?: string[],
  preguntasGeneradas: PreguntaPool[] = []
): PreguntaPool[] {
  const ids = unidadIds && unidadIds.length > 0 ? unidadIds : obtenerUnidadesDisponibles();
  const setIds = new Set(ids);
  const base = ids.flatMap((id) => POOL_POR_UNIDAD[id]?.preguntas ?? []);
  const extras = preguntasGeneradas.filter((p) => setIds.has(p.unidadId));
  return [...base, ...extras];
}

export function obtenerTodosLosEjercicios(unidadIds?: string[]): EjercicioClase[] {
  const ids = unidadIds && unidadIds.length > 0 ? unidadIds : obtenerUnidadesDisponibles();
  return ids.flatMap((id) => EJERCICIOS_POR_UNIDAD[id]?.ejercicios ?? []);
}

export function obtenerTodosLosApartados(unidadIds?: string[]): ApartadoEjercicio[] {
  return obtenerTodosLosEjercicios(unidadIds)
    .filter((ej) => !ej.noHacer)
    .flatMap((ej) => ej.apartados.filter((ap) => !ap.noHacer));
}
