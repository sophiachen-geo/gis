/**
 * Types des données (`donnees`) que le contenu du chapitre 6 transmet aux trois figures.
 * Aucun texte ici : seulement la forme des scénarios.
 */
import type { Rect } from "../../../../geometrie/plan.ts";
import type { EN } from "../../../../core/geodesy.ts";
import type { TypeComposante, Geometrie, MesureQualite, Scene } from "./modele.ts";
import type { Contexte, Fichier } from "./formats.ts";

// ───────────────────────────────────────────── fig. 6.1 — anatomie

export interface ChampCouche {
  nom: string;
  composante: "attributs" | "temps";
  num?: boolean;
  /** Unité affichée dans la fiche (m, étages…). */
  unite?: string;
}
export interface CoucheJeu {
  id: string;
  nom: string;
  champs: ChampCouche[];
}
export interface EntiteJeu {
  cle: string;
  couche: string;
  fid: number;
  nom: string;
  geometrie: Geometrie;
  valeurs: Record<string, string | number | null>;
  /** Ce que dit (ou ne dit pas) la composante temporelle pour cette entité. */
  temps: string;
}
export interface ItemMeta {
  cle: string;
  libelle: string;
  valeur: string;
  /** Composante à laquelle l’item se rattache aussi (le SRC : référence spatiale). */
  aussi?: TypeComposante;
}
export interface ElementQualite extends MesureQualite {
  nom: string;
  /** « jeu » ou identifiant de couche. */
  portee: string;
  porteeTexte: string;
  valeurTexte: string;
  unite: string;
  signification: string;
}
export interface Usage {
  cle: string;
  nom: string;
  exigences: Record<string, number>;
}
export interface DonneesAnatomie {
  jeu: {
    fichier: string;
    titre: string;
    epsg: number;
    nomSRC: string;
    origine: EN;
    terrain: Rect;
    metadonnees: ItemMeta[];
    couches: CoucheJeu[];
    entites: EntiteJeu[];
    qualite: ElementQualite[];
    usages: Usage[];
    usageInitial: string;
    dateUsage: string;
  };
  composantes: Record<TypeComposante, string>;
  textes: {
    composantes: string;
    entites: string;
    jeu: string;
    entite: string;
    resumeJeu: string;
    srcDeclare: string;
    repereLocal: string;
    conversion: string;
    geographiques: string;
    calcule: string;
    horsEntite: string;
    table: string;
    qualite: string;
    usage: string;
    dateUsage: string;
    suffit: string;
    insuffisant: string;
    sansExigence: string;
    horsPortee: string;
    adequat: string;
    nonAdequat: string;
    origine: string;
  };
  /** Entité choisie au départ. */
  selection: string;
  /** Attributs montrés en présentation (la fiche doit tenir sur l’écran). */
  champsPresentation: string[];
  /** Présentation : l’enveloppe du jeu résumée en une ligne (métadonnées, qualité). */
  resumePresentation: { meta: string; qualite: string; srcJeu: string; aucunTemps: string };
}

// ───────────────────────────────────────────── fig. 6.2 — représentations

export type IdRepresentation = "point" | "ligne" | "polygone" | "matrice" | "nuage" | "tin" | "maillage";
export interface FicheRepresentation {
  id: IdRepresentation;
  nom: string;
  famille: "entite" | "champ" | "echantillon";
  implantation: string;
  conserve: string;
  omet: string;
  usage: string;
  /** Libellé du paramètre de résolution ; null : sans objet. */
  parametre: string | null;
  sansParametre?: string;
  /** Valeurs du paramètre (de la plus grossière à la plus fine) et valeur de départ. */
  niveaux: number[];
  initial: number;
  unite: string;
}
export interface DonneesRepresentations {
  scene: Scene;
  representations: FicheRepresentation[];
  familles: Record<FicheRepresentation["famille"], string>;
  gauche: IdRepresentation;
  droite: IdRepresentation;
  /** Seuils des classes de hauteur (m) et seuil de canopée. */
  seuils: number[];
  seuilCanopee: number;
  textes: {
    comparer: string;
    panneau: string;
    representation: string;
    conserve: string;
    omet: string;
    usage: string;
    mesures: string;
    entites: string;
    longueur: string;
    aire: string;
    aireReference: string;
    aireGrille: string;
    ecart: string;
    cellules: string;
    hauteurMax: string;
    retours: string;
    classes: Record<"2" | "5" | "6", string>;
    noeuds: string;
    triangles: string;
    faces: string;
    volume: string;
    volumeReference: string;
    contourReel: string;
    contexte: string;
    legendeHauteur: string;
    vue3D: string;
    vuePlan: string;
  };
}

// ───────────────────────────────────────────── fig. 6.3 — formats

export interface Annotation {
  composantes: TypeComposante[];
  titre: string;
  texte: string;
}
export interface FormatTexte {
  id: Fichier["id"];
  onglet: string;
  nom: string;
  description: string;
  /** Exemple du schéma à trois axes qui correspond à ce fichier. */
  exemple: string;
  lectureNote: string;
}
export interface Axe {
  id: "referencement" | "modele" | "format";
  titre: string;
  valeurs: { id: string; libelle: string }[];
}
export interface ExempleAxes {
  id: string;
  fichier: Fichier["id"];
  libelle: string;
  referencement: string;
  modele: string;
  format: string;
}
export interface DonneesFormats {
  contexte: Contexte;
  formats: FormatTexte[];
  annotations: Record<string, Annotation>;
  axes: Axe[];
  exemples: ExempleAxes[];
  initial: Fichier["id"];
  textes: {
    formats: string;
    fichier: string;
    signification: string;
    consigne: string;
    meme: string;
    stocke: string;
    recalcule: string;
    ecart: string;
    aireDesignee: string;
    incertitude: string;
    axes: string;
    exemple: string;
    cellule: string;
    centreCellule: string;
    valeur: string;
    decode: string;
  };
}
