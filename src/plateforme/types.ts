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
  | { type: "tableau"; entetes: string[]; lignes: string[][]; legende?: string; /** Sur petit écran, chaque ligne devient une fiche (en-têtes répétés). */ empile?: boolean }
  /** Extrait officiel (loi, règlement, norme), cité mot pour mot. */
  | { type: "citation"; texte: string; source: string; url?: string; titre?: string }
  /** Définition officielle citée (norme, loi), avec sa source. */
  | { type: "officielle"; definition: DefinitionOfficielle };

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

/** Une étape de l’échelle du cours, de la donnée à l’information. Le ton fixe la couleur (code du cours). */
export interface Etape {
  id: string;
  /** Libellé affiché sur l’échelle (ex. « Référence spatiale »). */
  nom: string;
  ton: "donnee" | "reference" | "sig" | "information";
  /** Numéros des chapitres de l’étape, dans l’ordre. */
  chapitres: number[];
  /** Une phrase : ce que l’étape ajoute à la donnée. */
  role: string;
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
  /** Image d’en-tête (bandeau du chapitre, vignette de l’accueil). */
  image?: ImageModule;
}

/** Une page de ressource (cadre réglementaire, guide…). */
export interface PageModule {
  id: string;
  titre: string;
  /** Libellé court de l’en-tête. */
  titreCourt: string;
  intro?: string;
  image?: ImageModule;
  blocs: Bloc[];
}

/** Une image embarquée avec son crédit court (affiché sur l’image). */
export interface ImageModule {
  src: string;
  alt: string;
  credit: string;
  /** Lien vers la source (page de la licence ou du fichier). */
  source?: string;
  /** object-position du cadrage. */
  position?: string;
}

/** Une définition officielle (norme, loi, règlement), citée mot pour mot, avec sa source exacte. */
export interface DefinitionOfficielle {
  /** Désignation officielle (peut différer du terme employé dans le module). */
  terme: string;
  /** La citation, exacte. */
  texte: string;
  langue: "fr" | "en";
  /** Source primaire et article : « ISO 19109:2015, art. 4.13 », « RLRQ, c. A-23, art. 34 ». */
  source: string;
  /** Lien vers la fiche ou le texte consulté. */
  url: string;
  /** Référence (liste des références) par laquelle la définition a été consultée. */
  ref?: string;
  /** Page de la norme chez l’éditeur. */
  norme?: string;
  /** Pour une définition seulement publiée en anglais : traduction libre, signalée comme telle. */
  traduction?: string;
  note?: string;
}

export interface Terme {
  id: string;
  terme: string;
  /** Définition pédagogique, en langage simple. */
  definition: string;
  /** Définitions officielles qui encadrent la notion. */
  officielles?: DefinitionOfficielle[];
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
  categorie: "ouvrage" | "norme" | "loi" | "documentation" | "terminologie" | "article" | "donnees";
  /** Notice bibliographique complète, déjà mise en forme. */
  notice: string;
  url?: string;
  /** Ce que l’on trouve dans la source, pour ce module. */
  usage?: string;
}

/** Propriétés reçues par une diapositive du diaporama. */
export interface DiapoProps<D = any> {
  /** Textes et paramètres de la diapo, fournis par le contenu. */
  donnees: D;
  /** Nombre de révélations déclenchées (0 = état initial). */
  revelation: number;
}
export type GabaritDiapo<D = any> = ComponentType<DiapoProps<D>>;

/** Une diapositive du parcours de présentation (diaporama imagé et adaptatif). */
export interface Diapo {
  id: string;
  /** Titre court : barre de progression, vue des notes. */
  titre: string;
  /** Identifiant du gabarit (composant) qui dessine la diapo. */
  gabarit: string;
  donnees?: unknown;
  /** Nombre de révélations successives. */
  revelations: number;
  /** Ce que dit l’enseignant. */
  notes: string;
  /** Durée prévue (secondes). */
  duree: number;
  /** Fond de la diapo : blanc, papier chaud ou sombre (photo plein cadre). */
  theme?: "clair" | "papier" | "sombre";
}

/** Crédit d’une image embarquée (photo, imagerie). */
export interface CreditImage {
  id: string;
  titre: string;
  auteur: string;
  licence: string;
  licenceUrl?: string | null;
  source: string;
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
  /** L’échelle du cours : étapes de la donnée à l’information, chacune regroupant des chapitres. */
  etapes?: Etape[];
  glossaire: Terme[];
  references: Reference[];
  figures: Record<string, FigureComposant>;
  /** Mention des données fictives et des simplifications. */
  avertissement: string;
  /** Idée finale du module. */
  conclusion: string;
  /** Parcours de présentation imagé ; s’il est fourni, il remplace les étapes des chapitres. */
  diaporama?: Diapo[];
  gabarits?: Record<string, GabaritDiapo>;
  /** Images embarquées et leurs licences (affichées dans les références). */
  credits?: CreditImage[];
  /** Image d’accueil. */
  imageAccueil?: ImageModule;
  /** Pages de ressources supplémentaires (#/page/<id>), affichées dans l’en-tête. */
  pages?: PageModule[];
}
