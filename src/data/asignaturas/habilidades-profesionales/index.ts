import temarioRaw from './temario.json';
import glosarioRaw from './glosario.json';
import unidad1TeoriaRaw from './unidades/unidad-1-teoria.json';
import unidad2TeoriaRaw from './unidades/unidad-2-teoria.json';
import unidad3TeoriaRaw from './unidades/unidad-3-teoria.json';
import unidad1PoolRaw from './pools/unidad-1-pool.json';
import unidad2PoolRaw from './pools/unidad-2-pool.json';
import unidad3PoolRaw from './pools/unidad-3-pool.json';
import { JUEGOS_HABILIDADES_PROFESIONALES } from './juegos';
import {
  AsignaturaData,
  GlosarioData,
  TemarioData,
  UnidadPoolData,
  UnidadTeoriaData,
} from '../../../types';

const temario = temarioRaw as TemarioData;
const glosario = glosarioRaw as GlosarioData;

export const ASIGNATURA_HABILIDADES_PROFESIONALES: AsignaturaData = {
  meta: {
    id: 'habilidades-profesionales',
    curso: 1,
    nombre: 'Habilidades Profesionales',
    nombreMarca: 'habilidades profesionales',
    descripcion:
      'Habilidades comunicativas (storytelling, diseño de presentaciones y lenguaje no verbal), resolución de conflictos y negociación, y gestión del tiempo, equipos, reuniones y acceso al mundo laboral.',
    grado: temario.grado,
    universidad: temario.universidad,
    profesor: temario.profesor,
    storageKey: 'habilidades_profesionales_uax_progreso_v1',
    acento: 'emerald',
    modulosActivos: ['temario', 'juegos', 'tests', 'glosario'],
  },
  temario,
  glosario,
  teoriaPorUnidad: {
    'unidad-1': unidad1TeoriaRaw as UnidadTeoriaData,
    'unidad-2': unidad2TeoriaRaw as UnidadTeoriaData,
    'unidad-3': unidad3TeoriaRaw as UnidadTeoriaData,
  },
  ejerciciosPorUnidad: {},
  poolPorUnidad: {
    'unidad-1': unidad1PoolRaw as UnidadPoolData,
    'unidad-2': unidad2PoolRaw as UnidadPoolData,
    'unidad-3': unidad3PoolRaw as UnidadPoolData,
  },
  juegos: JUEGOS_HABILIDADES_PROFESIONALES,
};
