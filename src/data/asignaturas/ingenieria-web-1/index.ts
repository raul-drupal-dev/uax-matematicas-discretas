import temarioRaw from './temario.json';
import glosarioRaw from './glosario.json';
import unidad1TeoriaRaw from './unidades/unidad-1-teoria.json';
import unidad2TeoriaRaw from './unidades/unidad-2-teoria.json';
import unidad3TeoriaRaw from './unidades/unidad-3-teoria.json';
import unidad4TeoriaRaw from './unidades/unidad-4-teoria.json';
import unidad1PoolRaw from './pools/unidad-1-pool.json';
import unidad2PoolRaw from './pools/unidad-2-pool.json';
import unidad3PoolRaw from './pools/unidad-3-pool.json';
import unidad4PoolRaw from './pools/unidad-4-pool.json';
import unidad5PoolRaw from './pools/unidad-5-pool.json';
import unidad6PoolRaw from './pools/unidad-6-pool.json';
import { JUEGOS_INGENIERIA_WEB_1 } from './juegos';
import {
  AsignaturaData,
  GlosarioData,
  TemarioData,
  UnidadPoolData,
  UnidadTeoriaData,
} from '../../../types';

const temario = temarioRaw as TemarioData;
const glosario = glosarioRaw as GlosarioData;

export const ASIGNATURA_INGENIERIA_WEB_1: AsignaturaData = {
  meta: {
    id: 'ingenieria-web-1',
    curso: 2,
    nombre: 'Ingeniería Web I',
    nombreMarca: 'ingeniería web I',
    descripcion:
      'Introducción a la ingeniería web, HTML y CSS, JavaScript y DOM, bases de datos SQL, programación en PHP, diseño responsivo, AJAX, XML y JSON.',
    grado: temario.grado,
    universidad: temario.universidad,
    profesor: temario.profesor,
    storageKey: 'ingenieria_web_1_uax_progreso_v1',
    acento: 'indigo',
    modulosActivos: ['temario', 'juegos', 'tests', 'glosario'],
  },
  temario,
  glosario,
  teoriaPorUnidad: {
    'unidad-1': unidad1TeoriaRaw as UnidadTeoriaData,
    'unidad-2': unidad2TeoriaRaw as UnidadTeoriaData,
    'unidad-3': unidad3TeoriaRaw as UnidadTeoriaData,
    'unidad-4': unidad4TeoriaRaw as UnidadTeoriaData,
  },
  ejerciciosPorUnidad: {},
  poolPorUnidad: {
    'unidad-1': unidad1PoolRaw as UnidadPoolData,
    'unidad-2': unidad2PoolRaw as UnidadPoolData,
    'unidad-3': unidad3PoolRaw as UnidadPoolData,
    'unidad-4': unidad4PoolRaw as UnidadPoolData,
    'unidad-5': unidad5PoolRaw as UnidadPoolData,
    'unidad-6': unidad6PoolRaw as UnidadPoolData,
  },
  juegos: JUEGOS_INGENIERIA_WEB_1,
};
