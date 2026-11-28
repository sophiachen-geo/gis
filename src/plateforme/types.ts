/**
 * Contrat d’un module pédagogique.
 *
 * La plateforme (src/plateforme) ne connaît aucun contenu : elle reçoit un ModuleDef et
 * l’affiche en deux modes — présentation guidée et exploration autonome. Un module se compose
 * de contenu (textes, scénarios, données) et de figures interactives enregistrées par
 * identifiant. Un futur module de géomatique réutilise la plateforme telle quelle.
 */
import type { ComponentType } from "react";

export type Mode = "exploration" | "presentation";

/** Propriétés reçues par toute figure interactive. */
export interface FigureProps<D = unknown> {
  /** Scénario et textes de la figure, fournis par le contenu (jamais écrits dans la figure). */
  donnees: D;
  mode: Mode;
  /** Présentation : nombre de révélations déclenchées par l’enseignant (0 = état initial). */
  revelation: number;
}
export type FigureComposant<D = any> = ComponentType<FigureProps<D>>;

/** Une question à choix, avec rétroaction expliquée pour chaque option. */
export interface ExerciceChoix {
  type: "choix";
  id: string;
  question: string;
  /** Contexte optionnel affiché avant la question. */
  mise?: string;
  options: { texte: string; correct: boolean; retroaction: string }[];
  /** Plusieurs bonnes réponses possibles. */
  multiple?: boolean;
  /** Explication générale, affichée après la réponse. */
  explication?: string;
}
export type Exercice = ExerciceChoix;

/**
 * Bloc de contenu d’un chapitre. Le texte accepte un balisage minimal :
 *   **gras**   *italique*   [[id-du-terme]] ou [[id-du-terme|texte affiché]]   [ref:id-reference]
 */
export type Bloc =
  | { type: "texte"; texte: string }
  | { type: "intertitre"; texte: string; id?: string }
  | { type: "liste"; items: string[]; ordonnee?: boolean }
  | { type: "definition"; terme: string; texte: string; source?: string }
  | { type: "retenir"; texte: string }
  | { type: "note"; texte: string }
  | { type: "figure"; figure: string; numero: string; titre: string; legende?: string; donnees?: unknown; nature?: "simulation" | "illustration" | "donnees-fictives" }
  | { type: "plusLoin"; titre: string; blocs: Bloc[] }
  | { type: "exercice"; exercice: Exercice }
  | { type: "tableau"; entetes: string[]; lignes: string[][]; legende?: string };

/** Une étape du parcours de présentation guidée. */
export interface EtapePresentation {
  id: string;
  /** Chapitre d’origine (pour la navigation et le repère de progression). */
  chapitre: number;
  titre: string;
  /** Texte essentiel, une ou deux lignes au plus. */
  texte?: string;
  /** Lignes révélées une à une par l’enseignant (si pas de figure, ou en plus). */
  elements?: string[];
  figure?: { id: string; donnees?: unknown };
  /** Nombre de révélations de l’étape (par défaut : nombre d’éléments). */
  revelations?: number;
  /** Notes de l’enseignant (vue des notes). */
  notes: string;
  /** Durée visée, en secondes. */
  duree: number;
}

export interface Chapitre {
  numero: number;
  id: string;
  titre: string;
  /** Pour la navigation. */
  titreCourt: string;
  /** Question directrice du chapitre. */
  question?: string;
  /** Objectifs d’apprentissage servis (1, 2, 3). */
  objectifs?: number[];
  blocs: Bloc[];
  /** Points du résumé imprimable. */
  resume: string[];
  /** Étapes du parcours de présentation issues de ce chapitre. */
  presentation?: EtapePresentation[];
}

export interface Terme {
  id: string;
  terme: string;
  definition: string;
  anglais?: string;
  voir?: string[];
  /** Chapitre où la notion est introduite. */
  chapitre?: number;
  /** Identifiant d’une référence (references.ts) qui appuie la définition. */
  source?: string;
}

export interface Reference {
  id: string;
  /** Catégorie d’affichage. */
  categorie: "ouvrage" | "norme" | "documentation" | "terminologie" | "article" | "donnees";
  /** Notice bibliographique complète, déjà mise en forme. */
  notice: string;
  url?: string;
  /** Ce que l’on trouve dans la source, pour ce module. */
  usage?: string;
}

export interface ModuleDef {
  id: string;
  titre: string;
  sousTitre?: string;
  public: string;
  /** Objectifs d’apprentissage observables. */
  objectifs: string[];
  /** Phrase qui précède les objectifs. */
  introObjectifs: string;
  chapitres: Chapitre[];
  glossaire: Terme[];
  references: Reference[];
  figures: Record<string, FigureComposant>;
  /** Mention des données fictives et des simplifications. */
  avertissement: string;
  /** Idée finale du module. */
  conclusion: string;
}
