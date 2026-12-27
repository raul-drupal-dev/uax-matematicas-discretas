import temarioRaw from './temario.json';
import unidad1TeoriaRaw from './unidades/unidad-1-teoria.json';
import unidad1EjerciciosRaw from './unidades/unidad-1-ejercicios.json';
import unidad1PoolRaw from './pools/unidad-1-pool.json';
import unidad2TeoriaRaw from './unidades/unidad-2-teoria.json';
import unidad2EjerciciosRaw from './unidades/unidad-2-ejercicios.json';
import unidad2PoolRaw from './pools/unidad-2-pool.json';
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

// Registro modular por unidad: para añadir unidades 3 a 6, basta con importar sus JSON aquí.
export const TEORIA_POR_UNIDAD: Record<string, UnidadTeoriaData> = {
  'unidad-1': unidad1TeoriaRaw as UnidadTeoriaData,
  'unidad-2': unidad2TeoriaRaw as UnidadTeoriaData,
};

export const EJERCICIOS_POR_UNIDAD: Record<string, UnidadEjerciciosData> = {
  'unidad-1': unidad1EjerciciosRaw as UnidadEjerciciosData,
  'unidad-2': unidad2EjerciciosRaw as UnidadEjerciciosData,
};

export const POOL_POR_UNIDAD: Record<string, UnidadPoolData> = {
  'unidad-1': unidad1PoolRaw as UnidadPoolData,
  'unidad-2': unidad2PoolRaw as UnidadPoolData,
};

export function obtenerUnidadesDisponibles(): string[] {
  return TEMARIO.unidades.filter((u) => u.disponible).map((u) => u.id);
}

export function obtenerTodasLasPreguntas(unidadIds?: string[]): PreguntaPool[] {
  const ids = unidadIds && unidadIds.length > 0 ? unidadIds : obtenerUnidadesDisponibles();
  return ids.flatMap((id) => POOL_POR_UNIDAD[id]?.preguntas ?? []);
}

export function obtenerTodosLosEjercicios(unidadIds?: string[]): EjercicioClase[] {
  const ids = unidadIds && unidadIds.length > 0 ? unidadIds : obtenerUnidadesDisponibles();
  return ids.flatMap((id) => EJERCICIOS_POR_UNIDAD[id]?.ejercicios ?? []);
}

export function obtenerTodosLosApartados(unidadIds?: string[]): ApartadoEjercicio[] {
  return obtenerTodosLosEjercicios(unidadIds).flatMap((ej) => ej.apartados);
}
