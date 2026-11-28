/**
 * Chapitre 7 — extrait élargi du site fictif de l’école (repère local, mètres).
 *
 * TOUTES CES DONNÉES SONT FICTIVES. Elles prolongent contenu/site.ts sans le contredire :
 * le bâtiment B-1 (l’école, [40 ; 60] × [30 ; 40]) et les arbres A, B, C ont exactement
 * les valeurs du site commun (vérifié par tests/ch07.test.ts). On y ajoute d’autres arbres,
 * d’autres bâtiments, des secteurs d’entretien et le réseau des sentiers de la cour.
 *
 * Ce fichier n’importe que du code pur (extensions .ts) pour rester testable par node --test.
 */
import type { Point, Rect } from "../../../../geometrie/plan.ts";

/** Emprise du terrain (identique à TERRAIN de site.ts). */
export const TERRAIN_7: Rect = { xmin: 0, xmax: 100, ymin: 0, ymax: 80 };

// ───────────────────────────────────────────── jeu A : inventaire des arbres

export interface ArbreInventaire {
  id: string;
  essence: string;
  /** Hauteur mesurée (m). */
  hauteur: number;
  /** Date de la mesure (AAAA-MM-JJ). */
  date: string;
  /** Position dans le repère local (m) — la géométrie (point). */
  position: Point;
}

export const ARBRES_7: ArbreInventaire[] = [
  { id: "A", essence: "érable", hauteur: 12, date: "2024-09-17", position: { x: 50, y: 48 } },
  { id: "B", essence: "érable", hauteur: 12, date: "2024-09-17", position: { x: 50, y: 65 } },
  { id: "C", essence: "chêne", hauteur: 6, date: "2024-09-17", position: { x: 70, y: 30 } },
  { id: "D", essence: "pin", hauteur: 14, date: "2024-09-18", position: { x: 8, y: 70 } },
  { id: "E", essence: "pin", hauteur: 11, date: "2024-09-18", position: { x: 14, y: 75 } },
  { id: "F", essence: "érable", hauteur: 9, date: "2024-09-18", position: { x: 18, y: 66 } },
  { id: "G", essence: "tilleul", hauteur: 10, date: "2024-09-18", position: { x: 11, y: 62 } },
  { id: "H", essence: "chêne", hauteur: 7, date: "2024-09-18", position: { x: 78, y: 62 } },
  { id: "I", essence: "tilleul", hauteur: 8, date: "2024-09-18", position: { x: 96, y: 60 } },
  { id: "J", essence: "érable", hauteur: 10, date: "2024-09-18", position: { x: 15, y: 30 } },
];

/** Placement des étiquettes des arbres (direction depuis le point), pour éviter les collisions dans le boisé. */
export const ETIQUETTE_ARBRE: Record<string, string> = { D: "o", E: "ne", F: "e", G: "so", H: "no", I: "o" };

// ───────────────────────────────────────────── jeu B : emprises des bâtiments

export interface Batiment {
  id: string;
  nom: string;
  usage: string;
  etages: number;
  /** Emprise au sol (rectangle, m) — la géométrie (zone). */
  emprise: Rect;
}

export const BATIMENTS: Batiment[] = [
  { id: "B-1", nom: "École", usage: "enseignement", etages: 2, emprise: { xmin: 40, xmax: 60, ymin: 30, ymax: 40 } },
  { id: "B-2", nom: "Gymnase", usage: "sport", etages: 1, emprise: { xmin: 20, xmax: 38, ymin: 10, ymax: 24 } },
  { id: "B-3", nom: "Remise", usage: "entreposage", etages: 1, emprise: { xmin: 82, xmax: 94, ymin: 66, ymax: 74 } },
  { id: "B-4", nom: "Garderie", usage: "service de garde", etages: 1, emprise: { xmin: 74, xmax: 92, ymin: 10, ymax: 24 } },
];

// ───────────────────────────────────────────── table sans géométrie : catalogue des essences

export interface Essence {
  essence: string;
  nomLatin: string;
  feuillage: string;
}
/** Catalogue du protocole d’inventaire (fictif) : dans ce protocole, chaque nom d’essence désigne une seule espèce. */
export const ESSENCES: Essence[] = [
  { essence: "érable", nomLatin: "Acer saccharum", feuillage: "feuillu" },
  { essence: "chêne", nomLatin: "Quercus rubra", feuillage: "feuillu" },
  { essence: "pin", nomLatin: "Pinus strobus", feuillage: "conifère" },
  { essence: "tilleul", nomLatin: "Tilia americana", feuillage: "feuillu" },
];

/** Schémas des trois tables (noms de colonnes, sans la géométrie). */
export const COLONNES = {
  arbres: ["id_arbre", "essence", "hauteur", "date_mesure"],
  batiments: ["id_bat", "nom", "usage", "etages"],
  essences: ["essence", "nom_latin", "feuillage"],
};

// ───────────────────────────────────────────── secteurs d’entretien (zones)

export interface Secteur {
  id: string;
  nom: string;
  emprise: Rect;
}
/** Secteurs d’entretien de la cour (fictifs). S2 et S3, S1 et S4 ne se touchent que par un coin, au point (35 ; 50). */
export const SECTEURS: Secteur[] = [
  { id: "S1", nom: "Terrain de jeux", emprise: { xmin: 0, xmax: 35, ymin: 0, ymax: 50 } },
  { id: "S2", nom: "Cour de l’école", emprise: { xmin: 35, xmax: 66, ymin: 0, ymax: 50 } },
  { id: "S3", nom: "Boisé", emprise: { xmin: 0, xmax: 35, ymin: 50, ymax: 80 } },
  { id: "S4", nom: "Pelouse nord", emprise: { xmin: 35, xmax: 100, ymin: 50, ymax: 80 } },
  { id: "S5", nom: "Cour de la garderie", emprise: { xmin: 66, xmax: 100, ymin: 0, ymax: 50 } },
];

// ───────────────────────────────────────────── réseau des sentiers (lignes)

export interface Noeud {
  id: string;
  p: Point;
  /** Nom d’une destination (porte, entrée, placette) ; absent pour une simple jonction. */
  nom?: string;
}
export interface Reseau {
  noeuds: Noeud[];
  /** Tronçons : indices de deux nœuds. */
  troncons: [number, number][];
}
/**
 * Les sentiers : l’allée des Érables (site.ts) découpée à chaque jonction, des embranchements
 * vers les portes, une boucle dans le boisé. La garderie n’est desservie que depuis la rue au
 * sud : son accès forme une composante séparée du réseau de la cour.
 */
export const RESEAU: Reseau = {
  noeuds: [
    { id: "n0", p: { x: 0, y: 52 }, nom: "Entrée ouest" },
    { id: "n1", p: { x: 12, y: 52 } },
    { id: "n2", p: { x: 24, y: 52 } },
    { id: "n3", p: { x: 29, y: 52 } },
    { id: "n4", p: { x: 30, y: 52 } },
    { id: "n5", p: { x: 44, y: 56 } },
    { id: "n6", p: { x: 56, y: 56 } },
    { id: "n7", p: { x: 88, y: 56 } },
    { id: "n8", p: { x: 100, y: 56 }, nom: "Entrée est" },
    { id: "n9", p: { x: 29, y: 24 }, nom: "Porte du gymnase" },
    { id: "n10", p: { x: 56, y: 40 }, nom: "Porte de l’école" },
    { id: "n11", p: { x: 88, y: 66 }, nom: "Porte de la remise" },
    { id: "n12", p: { x: 16, y: 68 }, nom: "Placette du boisé" },
    { id: "n13", p: { x: 83, y: 10 }, nom: "Porte de la garderie" },
    { id: "n14", p: { x: 83, y: 0 }, nom: "Entrée sud (rue)" },
  ],
  troncons: [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8],
    [3, 9], [6, 10], [7, 11],
    [1, 12], [2, 12],
    [13, 14],
  ],
};
/** Origine des itinéraires de l’exemple de connectivité. */
export const ORIGINE_RESEAU = 10;
/** Destinations proposées (indices de nœuds). */
export const DESTINATIONS = [9, 11, 12, 13];

/** Centre de l’école : point de vue de l’exemple de direction. */
export const CENTRE_ECOLE: Point = { x: 50, y: 35 };
