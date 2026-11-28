/**
 * Le site d’exemple, commun à tout le module : la cour d’une école, un bâtiment, des arbres.
 *
 * TOUTES CES DONNÉES SONT FICTIVES (adresse, lot, coordonnées, mesures), sauf les systèmes de
 * référence (NAD83 (SCRS), MTM fuseau 7, UTM fuseau 19N) et la municipalité, qui sont réels.
 * Les coordonnées géographiques et projetées de l’arbre A sont CALCULÉES à partir du repère
 * local par la géodésie du dépôt (src/core/geodesy.ts) : elles sont cohérentes entre elles.
 */
import type { Arbre } from "../../../geometrie/exposition.ts";
import type { Rect, Point } from "../../../geometrie/plan.ts";
import { tmInverse, tmDirect, SCR, GRS80, type LonLat, type EN } from "../../../core/geodesy.ts";

/** Le repère local du site : origine à la borne B-0 (coin sud-ouest du terrain), axes parallèles au quadrillage MTM 7, en mètres. */
export const REPERE_LOCAL = {
  nom: "Repère local du site",
  origine: "borne B-0, coin sud-ouest du terrain",
  unite: "mètre",
  axes: "x vers l’est, y vers le nord du quadrillage",
};

/** Emprise du terrain (m, repère local). */
export const TERRAIN: Rect = { xmin: 0, xmax: 100, ymin: 0, ymax: 80 };

/** Le bâtiment de l’école (chapitre 8 : valeurs imposées par le scénario). */
export const ECOLE: Rect = { xmin: 40, xmax: 60, ymin: 30, ymax: 40 };
export const BATIMENT_ECOLE = { id: "B-1", nom: "École", usage: "enseignement", etages: 2, emprise: ECOLE };

/** Les trois arbres du laboratoire (chapitre 8 : valeurs imposées par le scénario). */
export const ARBRES: Arbre[] = [
  { id: "A", essence: "érable", hauteur: 12, position: { x: 50, y: 48 } },
  { id: "B", essence: "érable", hauteur: 12, position: { x: 50, y: 65 } },
  { id: "C", essence: "chêne", hauteur: 6, position: { x: 70, y: 30 } },
];

/** L’arbre qui sert de fil conducteur (chapitres 2, 5, 6) : l’érable A. */
export const ERABLE = {
  id: "A",
  nomCommun: "érable à sucre",
  nomLatin: "Acer saccharum",
  hauteur: 12,
  dateMesure: "2024-09-17",
  dateMesureTexte: "17 septembre 2024",
  methode: "clinomètre, à 20 m du tronc",
  diametreHauteurPoitrine: 0.46,
  rayonCouronne: 4.5,
  position: ARBRES[0].position,
  /** Altitude du sol au pied de l’arbre (m) — fictive. */
  altitudeSol: 62.4,
  referenceVerticale: "CGVD2013",
};

/** Mise en place du repère local dans MTM fuseau 7, NAD83 (SCRS) — fictive mais plausible (Québec). */
export const ORIGINE_MTM7: EN = { E: 246300, N: 5183900 };

/** Position d’un point du repère local en MTM 7 (axes parallèles au quadrillage). */
export const enMTM7 = (p: Point): EN => ({ E: ORIGINE_MTM7.E + p.x, N: ORIGINE_MTM7.N + p.y });
/** Position géographique NAD83 (SCRS) d’un point du repère local. */
export const enGeographique = (p: Point): LonLat => tmInverse(enMTM7(p), SCR.MTM7_NAD83.projection!, GRS80);
/** Position UTM 19N NAD83 (SCRS) d’un point du repère local. */
export const enUTM19 = (p: Point): EN => tmDirect(enGeographique(p), SCR.UTM19_NAD83.projection!, GRS80);

/** Identifiants géographiques du site — FICTIFS sauf la municipalité. */
export const IDENTIFIANTS = {
  adresse: "1200, rue des Érables, Québec (Québec)",
  codePostal: "G1X 0A0",
  lotCadastral: "6 123 456",
  cadastre: "cadastre du Québec",
  municipalite: "Ville de Québec",
  /** Code géographique de la municipalité (Ville de Québec). */
  codeMunicipalite: "23027",
  allee: "allée des Érables",
  toponyme: "Boisé de la cour de l’école",
};

/** L’allée piétonne qui traverse la cour, pour le référencement linéaire (m, repère local) — fictive. */
export const ALLEE: Point[] = [
  { x: 0, y: 52 },
  { x: 30, y: 52 },
  { x: 44, y: 56 },
  { x: 100, y: 56 },
];

/** Carroyage du site en mailles de 10 m, identifiées par une lettre (colonnes, d’ouest en est) et un chiffre (rangées, du sud au nord). */
export const MAILLE = 10;
export function identifiantMaille(p: Point): string {
  const col = Math.floor(p.x / MAILLE), rang = Math.floor(p.y / MAILLE);
  return `${String.fromCharCode(65 + col)}${rang + 1}`;
}
