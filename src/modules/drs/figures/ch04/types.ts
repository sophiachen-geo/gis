/** Scénario de la figure « ch04-classement » (fourni par contenu/ch04.ts). */
import type { Point, Rect } from "../../../../geometrie/plan";

/** Les quatre réponses possibles à « Peut-on relier cette donnée à un lieu ? Comment ? ». */
export type IdReponse = "directe" | "indirecte" | "depend" | "aucune";

/** La donnée telle qu’elle est enregistrée. */
export type Specimen =
  /** Fichier texte (CSV) : lignes brutes, éventuellement accompagnées de métadonnées. */
  | { type: "texte"; fichier: string; lignes: string[]; metadonnees?: [string, string][] }
  /** Photographie : une matrice de pixels et ses balises EXIF. */
  | { type: "photo"; fichier: string; pixels: string; balises: [string, string][] }
  /** Image matricielle : extrait de la matrice de valeurs et balises du fichier TIFF. */
  | { type: "raster"; fichier: string; valeurs: number[][]; balises: [string, string][]; legende: string };

/** Ce que la chaîne de référence permet de retrouver, dessiné sur le plan du site. */
export type Lieu =
  | { forme: "aucun" }
  | { forme: "point"; position: Point; /** Objet photographié, mesuré… (dessiné en contexte). */ objet?: Point }
  | { forme: "zone"; polygone: Point[] }
  | { forme: "zone-floue"; polygone: Point[]; centre: Point }
  | { forme: "image"; rect: Rect; pixel: number }
  | { forme: "territoire" };

/** Un maillon de la chaîne : présent (enregistré), absent ou supposé (hypothèse). */
export interface Maillon {
  texte: string;
  etat: "present" | "absent" | "hypothese";
}

export interface Chaine {
  /** direct : coordonnées → système ; indirect : identifiant → source externe ; rompue ; conditionnelle. */
  type: "directe" | "indirecte" | "rompue" | "conditionnelle";
  /** Ce qui, dans la donnée, désigne le lieu. */
  designe: Maillon;
  /** Système, convention ou source externe nécessaire. */
  source: Maillon;
  lieu: Lieu;
  /** Ce que désigne le lieu retrouvé (légende du plan). */
  legende: string;
}

export interface Cas {
  id: string;
  /** Titre complet (en-tête du cas). */
  titre: string;
  /** Titre court (registre des cas). */
  court: string;
  specimen: Specimen;
  /** Meilleure réponse. */
  reponse: IdReponse;
  /** Réponses en partie justes (nuance). */
  nuances?: IdReponse[];
  /** Rétroaction pour chaque réponse. */
  retroactions: Record<IdReponse, string>;
  /** Explication générale (le « pourquoi »). */
  pourquoi: string;
  chaine: Chaine;
  /** Cas conditionnels : ce qui change si la source manquante existe. */
  hypothese?: { libelle: string; detail: string; chaine: Chaine; texte: string };
}

export interface DonneesClassement {
  question: string;
  options: { id: IdReponse; texte: string }[];
  libelles: {
    registre: string;
    cas: string;
    enregistre: string;
    designe: string;
    source: string;
    lieu: string;
    liens: { lit: string; cherche: string; designe: string };
    verdicts: { juste: string; nuance: string; non: string };
    pourquoi: string;
    aucunLieu: string;
    examines: string;
    chaine: string;
    avantReponse: string;
    reponseAttendue: string;
  };
  cas: Cas[];
  /** Présentation : identifiants des cas montrés côte à côte (la classe répond à voix haute). */
  presentation?: string[];
}
