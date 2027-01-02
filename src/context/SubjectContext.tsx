import React, { createContext, useContext, useMemo } from 'react';
import {
  ApartadoEjercicio,
  AsignaturaData,
  EjercicioClase,
  EntradaGlosario,
  GlosarioData,
  JuegosAsignaturaData,
  PreguntaPool,
  TemarioData,
  UnidadEjerciciosData,
  UnidadPoolData,
  UnidadTeoriaData,
} from '../types';
import {
  obtenerTodasLasPreguntas,
  obtenerTodosLosApartados,
  obtenerTodosLosEjercicios,
  obtenerUnidadesDisponibles,
} from '../data';

export interface GlossaryIndex {
  aliasMap: Map<string, EntradaGlosario>;
  regexSource: string | null;
}

export interface SubjectContextValue {
  asignatura: AsignaturaData;
  temario: TemarioData;
  glosario: GlosarioData;
  teoriaPorUnidad: Record<string, UnidadTeoriaData>;
  ejerciciosPorUnidad: Record<string, UnidadEjerciciosData>;
  poolPorUnidad: Record<string, UnidadPoolData>;
  juegos: JuegosAsignaturaData;
  unidadesDisponibles: string[];
  glossaryIndex: GlossaryIndex;
  obtenerPreguntas: (
    unidadIds?: string[],
    preguntasGeneradas?: PreguntaPool[]
  ) => PreguntaPool[];
  obtenerEjercicios: (unidadIds?: string[]) => EjercicioClase[];
  obtenerApartados: (unidadIds?: string[]) => ApartadoEjercicio[];
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildGlossaryIndex(glosario: GlosarioData): GlossaryIndex {
  const aliasMap = new Map<string, EntradaGlosario>();
  const sortedAliases: Array<{ alias: string; entrada: EntradaGlosario }> = [];

  for (const entrada of glosario.entradas) {
    for (const alias of entrada.aliases) {
      const key = alias.toLowerCase();
      if (key && !aliasMap.has(key)) {
        aliasMap.set(key, entrada);
        sortedAliases.push({ alias: key, entrada });
      }
    }
  }

  sortedAliases.sort((a, b) => b.alias.length - a.alias.length);

  const regexSource =
    sortedAliases.length > 0
      ? `(?<![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])(${sortedAliases.map((a) => escapeRegex(a.alias)).join('|')})(?![A-Za-zÁÉÍÓÚÜÑáéíóúüñ])`
      : null;

  return { aliasMap, regexSource };
}

const SubjectContext = createContext<SubjectContextValue | null>(null);

export const SubjectProvider: React.FC<{
  asignatura: AsignaturaData;
  children: React.ReactNode;
}> = ({ asignatura, children }) => {
  const value = useMemo<SubjectContextValue>(() => {
    const unidadesDisponibles = obtenerUnidadesDisponibles(asignatura);
    const glossaryIndex = buildGlossaryIndex(asignatura.glosario);

    return {
      asignatura,
      temario: asignatura.temario,
      glosario: asignatura.glosario,
      teoriaPorUnidad: asignatura.teoriaPorUnidad,
      ejerciciosPorUnidad: asignatura.ejerciciosPorUnidad,
      poolPorUnidad: asignatura.poolPorUnidad,
      juegos: asignatura.juegos,
      unidadesDisponibles,
      glossaryIndex,
      obtenerPreguntas: (unidadIds, preguntasGeneradas) =>
        obtenerTodasLasPreguntas(asignatura, unidadIds, preguntasGeneradas),
      obtenerEjercicios: (unidadIds) => obtenerTodosLosEjercicios(asignatura, unidadIds),
      obtenerApartados: (unidadIds) => obtenerTodosLosApartados(asignatura, unidadIds),
    };
  }, [asignatura]);

  return <SubjectContext.Provider value={value}>{children}</SubjectContext.Provider>;
};

export function useSubject(): SubjectContextValue {
  const ctx = useContext(SubjectContext);
  if (!ctx) {
    throw new Error('useSubject debe usarse dentro de un SubjectProvider');
  }
  return ctx;
}

export function useOptionalSubject(): SubjectContextValue | null {
  return useContext(SubjectContext);
}
