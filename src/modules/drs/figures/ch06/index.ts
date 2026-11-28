/** Figures du chapitre 6, enregistrées par identifiant (préfixe « ch06- »). */
import type { FigureComposant } from "../../../../plateforme/types";
import { Anatomie } from "./Anatomie";
import { Representations } from "./Representations";
import { Formats } from "./Formats";

export const FIGURES_CH06: Record<string, FigureComposant> = {
  "ch06-anatomie": Anatomie,
  "ch06-representations": Representations,
  "ch06-formats": Formats,
};
