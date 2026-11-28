import { createContext, useContext } from "react";
import type { ModuleDef, Mode } from "./types";

export const ContexteModule = createContext<ModuleDef | null>(null);
export const ContexteMode = createContext<Mode>("exploration");

export function useModule(): ModuleDef {
  const m = useContext(ContexteModule);
  if (!m) throw new Error("useModule hors d’un <ContexteModule.Provider>");
  return m;
}
export const useMode = () => useContext(ContexteMode);
