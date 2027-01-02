import temarioRaw from './temario.json';
import glosarioRaw from './glosario.json';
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
import { JUEGOS_MATEMATICAS_DISCRETAS } from './juegos';
import {
  AsignaturaData,
  GlosarioData,
  TemarioData,
  UnidadEjerciciosData,
  UnidadPoolData,
  UnidadTeoriaData,
} from '../../../types';

const temario = temarioRaw as TemarioData;
const glosario = glosarioRaw as GlosarioData;

export const ASIGNATURA_MATEMATICAS_DISCRETAS: AsignaturaData = {
  meta: {
    id: 'matematicas-discretas',
    curso: 1,
    nombre: 'Matemáticas Discretas',
    nombreMarca: 'matematicas discretas',
    descripcion:
      'Teoría de conjuntos, lógica proposicional y de predicados, métodos de demostración, secuencias y relaciones, combinatoria y teoría de grafos.',
    grado: temario.grado,
    universidad: temario.universidad,
    profesor: temario.profesor,
    // Se conserva exactamente la clave histórica para no perder el progreso ya guardado
    storageKey: 'matematicas_discretas_uax_progreso_v1',
    acento: 'sky',
    modulosActivos: ['temario', 'ejercicios', 'juegos', 'tests', 'glosario'],
  },
  temario,
  glosario,
  teoriaPorUnidad: {
    'unidad-1': unidad1TeoriaRaw as UnidadTeoriaData,
    'unidad-2': unidad2TeoriaRaw as UnidadTeoriaData,
    'unidad-3': unidad3TeoriaRaw as UnidadTeoriaData,
    'unidad-4': unidad4TeoriaRaw as UnidadTeoriaData,
    'unidad-5': unidad5TeoriaRaw as UnidadTeoriaData,
    'unidad-6': unidad6TeoriaRaw as UnidadTeoriaData,
  },
  ejerciciosPorUnidad: {
    'unidad-1': unidad1EjerciciosRaw as UnidadEjerciciosData,
    'unidad-2': unidad2EjerciciosRaw as UnidadEjerciciosData,
    'unidad-3': unidad3EjerciciosRaw as UnidadEjerciciosData,
    'unidad-4': unidad4EjerciciosRaw as UnidadEjerciciosData,
    'unidad-5': unidad5EjerciciosRaw as UnidadEjerciciosData,
    'unidad-6': unidad6EjerciciosRaw as UnidadEjerciciosData,
  },
  poolPorUnidad: {
    'unidad-1': unidad1PoolRaw as UnidadPoolData,
    'unidad-2': unidad2PoolRaw as UnidadPoolData,
    'unidad-3': unidad3PoolRaw as UnidadPoolData,
    'unidad-4': unidad4PoolRaw as UnidadPoolData,
    'unidad-5': unidad5PoolRaw as UnidadPoolData,
    'unidad-6': unidad6PoolRaw as UnidadPoolData,
  },
  juegos: JUEGOS_MATEMATICAS_DISCRETAS,
};
