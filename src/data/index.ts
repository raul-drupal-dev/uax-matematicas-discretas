import { ASIGNATURA_MATEMATICAS_DISCRETAS } from './asignaturas/matematicas-discretas';
import { ASIGNATURA_HABILIDADES_PROFESIONALES } from './asignaturas/habilidades-profesionales';
import { ASIGNATURA_INGENIERIA_WEB_1 } from './asignaturas/ingenieria-web-1';
import {
  ApartadoEjercicio,
  AsignaturaData,
  CursoInfo,
  CursoNumero,
  EjercicioClase,
  PreguntaPool,
} from '../types';

export const CURSOS: CursoInfo[] = [
  {
    numero: 1,
    nombre: 'Primero',
    etiquetaCorta: '1º Curso',
    descripcion: 'Asignaturas de primer curso del Grado en Inteligencia Artificial y Computación.',
  },
  {
    numero: 2,
    nombre: 'Segundo',
    etiquetaCorta: '2º Curso',
    descripcion: 'Asignaturas de segundo curso del Grado en Inteligencia Artificial y Computación.',
  },
];

// Registro central de asignaturas: cada una vive aislada en src/data/asignaturas/<id>/
export const ASIGNATURAS: AsignaturaData[] = [
  ASIGNATURA_MATEMATICAS_DISCRETAS,
  ASIGNATURA_HABILIDADES_PROFESIONALES,
  ASIGNATURA_INGENIERIA_WEB_1,
];

export const ASIGNATURA_POR_DEFECTO: AsignaturaData = ASIGNATURA_MATEMATICAS_DISCRETAS;

export function obtenerAsignaturaPorId(id: string | null | undefined): AsignaturaData | undefined {
  if (!id) return undefined;
  return ASIGNATURAS.find((a) => a.meta.id === id);
}

export function obtenerAsignaturasDeCurso(curso: CursoNumero): AsignaturaData[] {
  return ASIGNATURAS.filter((a) => a.meta.curso === curso);
}

export function obtenerCursoInfo(curso: CursoNumero): CursoInfo {
  return (
    CURSOS.find((c) => c.numero === curso) ?? {
      numero: curso,
      nombre: `${curso}º Curso`,
      etiquetaCorta: `${curso}º`,
      descripcion: '',
    }
  );
}

export function obtenerUnidadesDisponibles(asignatura: AsignaturaData): string[] {
  return asignatura.temario.unidades.filter((u) => u.disponible).map((u) => u.id);
}

export function obtenerTodasLasPreguntas(
  asignatura: AsignaturaData,
  unidadIds?: string[],
  preguntasGeneradas: PreguntaPool[] = []
): PreguntaPool[] {
  const ids =
    unidadIds && unidadIds.length > 0 ? unidadIds : obtenerUnidadesDisponibles(asignatura);
  const setIds = new Set(ids);
  const base = ids.flatMap((id) => asignatura.poolPorUnidad[id]?.preguntas ?? []);
  const extras = preguntasGeneradas.filter((p) => setIds.has(p.unidadId));
  return [...base, ...extras];
}

export function obtenerTodosLosEjercicios(
  asignatura: AsignaturaData,
  unidadIds?: string[]
): EjercicioClase[] {
  const ids =
    unidadIds && unidadIds.length > 0 ? unidadIds : obtenerUnidadesDisponibles(asignatura);
  return ids.flatMap((id) => asignatura.ejerciciosPorUnidad[id]?.ejercicios ?? []);
}

export function obtenerTodosLosApartados(
  asignatura: AsignaturaData,
  unidadIds?: string[]
): ApartadoEjercicio[] {
  return obtenerTodosLosEjercicios(asignatura, unidadIds)
    .filter((ej) => !ej.noHacer)
    .flatMap((ej) => ej.apartados.filter((ap) => !ap.noHacer));
}
