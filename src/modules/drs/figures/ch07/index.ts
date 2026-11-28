/** Figures du chapitre 7, enregistrées par identifiant (préfixe « ch07- »). */
import type { FigureComposant } from "../../../../plateforme/types";
import { Jointure } from "./Jointure";
import { Relations } from "./Relations";
import { Composantes } from "./Composantes";
import { Couches } from "./Couches";

export const FIGURES_CH07: Record<string, FigureComposant> = {
  "ch07-sig": Composantes,
  "ch07-jointure": Jointure,
  "ch07-couches": Couches,
  "ch07-relations": Relations,
};
