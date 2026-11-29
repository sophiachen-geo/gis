/** Registre des figures du module : identifiant → composant. Chaque chapitre enregistre les siennes. */
import "./figures.css";
import type { FigureComposant } from "../../../plateforme/types";
import { FIGURES_CH02 } from "./ch02";
import { FIGURES_CH03 } from "./ch03";
import { FIGURES_CH04 } from "./ch04";
import { FIGURES_CH05 } from "./ch05";
import { FIGURES_CH06 } from "./ch06";
import { FIGURES_CH07 } from "./ch07";
import { FIGURES_CH08 } from "./ch08";
import { FIGURES_CH09 } from "./ch09";
import { FIGURES_CH10 } from "./ch10";

export const FIGURES: Record<string, FigureComposant> = {
  ...FIGURES_CH02,
  ...FIGURES_CH03,
  ...FIGURES_CH04,
  ...FIGURES_CH05,
  ...FIGURES_CH06,
  ...FIGURES_CH07,
  ...FIGURES_CH08,
  ...FIGURES_CH09,
  ...FIGURES_CH10,
};
