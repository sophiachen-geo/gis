/** Figures du chapitre 9, enregistrées par identifiant (préfixe « ch09- »). */
import type { FigureComposant } from "../../../../plateforme/types";
import { Chaine } from "./Chaine";
import { Qualite } from "./Qualite";

export const FIGURES_CH09: Record<string, FigureComposant> = {
  "ch09-chaine": Chaine,
  "ch09-qualite": Qualite,
};
