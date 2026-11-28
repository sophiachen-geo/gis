/** Chapitre 10 — Retour aux objectifs (à rédiger). */
import type { Chapitre, Terme } from "../../../plateforme/types";

export const chapitre: Chapitre = {
  numero: 10,
  id: "retour",
  titre: "Retour aux objectifs",
  titreCourt: "Retour",
  question: "Qu’avons-nous transformé, de la première donnée à l’information finale ?",
  objectifs: [1, 2, 3],
  blocs: [{ type: "texte", texte: "Chapitre en cours de rédaction." }],
  resume: [],
  presentation: [],
};

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [];
