/** Scénario de la figure « ch05-explorateur » (fourni par contenu/ch05.ts). */
import type { Point } from "../../../../geometrie/plan";
import type { Rue } from "./fond-site";

export type IdMecanisme =
  | "geographiques"
  | "projetees"
  | "tridimensionnelles"
  | "locales"
  | "adresse"
  | "code-postal"
  | "cadastre"
  | "administratif"
  | "toponyme"
  | "relative"
  | "lineaire"
  | "maille";

/** Famille pédagogique (regroupement du module, pas une norme). */
export type Famille = "directe" | "indirecte" | "particulier";
/** Ce que la référence désigne, codé par l’implantation (Bertin). */
export type Implantation = "point" | "zone" | "zone-floue" | "ligne" | "cellule" | "vecteur";

export interface Mecanisme {
  id: IdMecanisme;
  nom: string;
  famille: Famille;
  implantation: Implantation;
  /** Pour les mécanismes particuliers : ce qu’ils empruntent aux deux familles. */
  emprunte?: string;
  /** Norme ou référence (balisage [ref:id] permis). */
  norme?: string;
  /** Valeur enregistrée (grand corps) ; gabarit {cle} rempli par la figure pour les mécanismes réglables. */
  enregistre: string;
  /** Précision sous la valeur enregistrée (système, unité, source). */
  precision: string;
  designe: string;
  retrouver: string;
  necessaire: string;
  analyses: string;
  limites: string;
  /** Légendes du dessin (gabarits). */
  dessin: Record<string, string>;
}

export interface QuartierFictif {
  emprise: { xmin: number; xmax: number; ymin: number; ymax: number };
  /** Axes de rues (polylignes) et largeur de chaussée (m). */
  rues: { axe: Point[]; nom?: string }[];
  largeurRue: number;
  /** Lots voisins (contexte). */
  lots: Point[][];
  /** Étendue reconstituée du code postal. */
  codePostal: Point[];
  /** Aire de diffusion (fictive). */
  aireDiffusion: Point[];
}

export interface DonneesExplorateur {
  familles: Record<Famille, { titre: string; sousTitre: string }>;
  /** Avertissement : regroupement pédagogique, pas une classification normalisée. */
  avertissement: string;
  /** Légende des glyphes d’implantation. */
  implantations: Record<Implantation, string>;
  rubriques: { enregistre: string; designe: string; retrouver: string; necessaire: string; analyses: string; limites: string };
  comparer: { libelle: string; detail: string };
  mecanismes: Mecanisme[];
  /** Réglages propres à certains mécanismes. */
  reglages: {
    decimales: { legende: string; options: number[] };
    projection: { legende: string; mtm: string; utm: string };
    geocodage: { legende: string; entree: string; centre: string; interpolation: string };
    unite: { legende: string; aire: string; municipalite: string };
    maille: { legende: string; options: number[]; convention: number };
  };
  site: { ecole: string; allee: string; rue: string; borne: string; arbre: string };
  scene: { rue: Rue; entree: Point; troncon: { debut: Point; fin: Point; numDebut: number; numFin: number }; numero: number; quartier: QuartierFictif; toponyme: Point[];
    /** Position relative : repère, distance enregistrée (m) et direction notée (azimut du secteur, degrés). */
    relatif: { repere: Point; distance: number; azimut: number };
  };
}
