import React, { createContext, useContext } from 'react';

interface GlossaryContextValue {
  irAGlosario: (entradaId: string) => void;
  irATemarioBloque: (unidadId: string, bloqueId: string) => void;
}

const GlossaryContext = createContext<GlossaryContextValue | null>(null);

export const GlossaryProvider: React.FC<{
  value: GlossaryContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <GlossaryContext.Provider value={value}>{children}</GlossaryContext.Provider>
);

export function useGlossaryNavigation(): GlossaryContextValue | null {
  return useContext(GlossaryContext);
}
