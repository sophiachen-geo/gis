/** Figures du chapitre 3, enregistrées par identifiant (préfixe « ch03- »). */
import type { FigureComposant } from "../../../../plateforme/types";
import { Sequence } from "./Sequence";
import { Notions } from "./Notions";
import { Labo } from "./Labo";

export const FIGURES_CH03: Record<string, FigureComposant> = {
  "ch03-sequence": Sequence,
  "ch03-notions": Notions,
  "ch03-labo": Labo,
};
