/** Corps des étiquettes SVG du chapitre 6 : le plus petit libellé (0,82 × corps) reste à 13,5 px en exploration et à 16 px en présentation. */
import { corps } from "../../../../plateforme/interactions";
export const corpsFig = (largeur: number, mode: "exploration" | "presentation") => Math.max(corps(largeur, mode), (mode === "presentation" ? 16 : 13.5) / 0.82);
