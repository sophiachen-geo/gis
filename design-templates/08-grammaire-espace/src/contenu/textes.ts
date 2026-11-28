/**
 * Textes et valeurs du SCÉNARIO d’exemple que met en scène le design « Grammaire de l’espace » :
 * la région de Québec, la station Vieux-Québec et son niveau d’eau de 4,38 m, les repères
 * NAD83 / NAD27 / MTM 7, les étendues des plans et les légendes de figures propres à ce module.
 *
 * Le design (src/design/) lit ce fichier : il n’y reste ni nom de lieu, ni étendue, ni légende
 * propre au scénario. Le vocabulaire de la grammaire elle-même (le point, la ligne, la zone et la
 * cellule ; contenance, distance, proximité ; taille, valeur, grain… ; « Fig. I.n — ») reste dans
 * le design : voir README.md, « Libellés propres au design ».
 *
 * Pour un autre scénario, réécrire ce fichier en même temps que content.ts et donnees/.
 * – Les tableaux indexés par étape gardent la longueur d’ETAPES (huit étapes, dans le même ordre).
 * – Les espaces insécables font partie du texte : U+00A0 devant « : », U+202F (fine) devant « ; ? ».
 *   Quelques libellés d’origine portent une espace ordinaire ; ils sont conservés tels quels.
 * – Les étendues sont exprimées dans le plan de dessin (UTM 19N NAD83, mètres), comme REGION et PORT.
 */
import { AMBIGUITE_GEO, GENRE_LIEU, distanceLisible, nb, type CoucheId, type LectureId } from "./content.ts";
import type { Lieu, Route, Station } from "../moteur/geo.ts";
import type { ScrId } from "../moteur/geodesy.ts";

/** Emprise d’un fond : un centre (plan) et une largeur en mètres, plafonnée, proportionnelle au rapport largeur / hauteur de la figure. */
export interface CadreFond {
  largeurMax: number;
  largeurParRatio: number;
}

// ═════════════════════════════════════════════ I — LE POINT

/** Une phrase de grammaire : le rôle de l’étape (en capitales, dans la marge) et ce qu’elle ajoute. */
export interface PhraseGrammaire {
  role: string;
  texte: string;
}

/** Ce que chaque étape de la figure I ajoute à la grammaire : un élément par étape d’ETAPES, dans le même ordre. */
export const GRAMMAIRE_I: PhraseGrammaire[] = [
  { role: "Aucune implantation", texte: "Sans position, un nombre reste hors du plan." },
  { role: "Variable : la taille", texte: "Une longueur se dessine par une longueur : 4,38 unités le long d’un axe gradué." },
  { role: "Variable : l’orientation", texte: "Dressée sur une ligne de base — le zéro des cartes —, la longueur devient une hauteur." },
  { role: "Variable : la position", texte: "Sur l’axe du temps, la barre prend sa place parmi les vingt-quatre heures du jour." },
  { role: "Implantation : la zone", texte: "Un toponyme désigne une étendue au contour indéterminé, pas encore un point." },
  { role: "Implantation : le point", texte: `Deux axes se croisent en un point — mais dans quel repère ? Les deux candidats sont à ${distanceLisible(AMBIGUITE_GEO.ecart)} l’un de l’autre.` },
  { role: "Implantation : le point", texte: "Le repère nommé, il ne reste qu’un point : la mesure a une position." },
  { role: "Relation : l’ordre, le voisinage", texte: "Cinq points ordonnés le long du fleuve : leurs tailles se comparent, d’amont en aval." },
];

/** Texte alternatif de la figure I à chaque étape (le design le préfixe de « Figure I.n — ») : un élément par étape. */
export const DESCRIPTION_I: string[] = [
  "Un plan vide, avec son origine et ses deux axes. Le nombre 4,38 reste en dehors.",
  "Une barre horizontale de 4,38 unités posée sur un axe gradué de 0 à 6 mètres.",
  "La barre, dressée sur la ligne du zéro des cartes, atteint 4,38 mètres sur l’axe vertical.",
  "Vingt-quatre barres, une par heure ; celle de 7 h 30 atteint 4,38 mètres.",
  "Le rivage du Vieux-Port et une zone au contour indéterminé nommée Vieux-Québec, où se trouve la mesure.",
  "Deux paires d’axes portant la même latitude et la même longitude se croisent en deux points distants de 36 mètres.",
  "Un seul repère, NAD83 (SCRS) : un seul point, sur le quai, qui porte la mesure de 4,38 mètres.",
  "Le fleuve et cinq stations reliées d’amont en aval ; chaque station porte une barre proportionnelle à son niveau d’eau.",
];

/** Fonds géographiques de la figure I : étape 4 (le toponyme) et étapes 5-6 (les deux repères). L’étape 7 montre REGION. */
export const CADRES_I: { toponyme: CadreFond & { centre: { x: number; y: number } }; reperes: CadreFond & { decalageN: number } } = {
  /** Le rivage du Vieux-Port, autour d’un centre fixe. */
  toponyme: { centre: { x: 332000, y: 5186520 }, largeurMax: 1800, largeurParRatio: 1400 },
  /** Centré entre les deux lectures (AMBIGUITE_GEO.nad83 et .nad27), remonté de `decalageN` mètres. */
  reperes: { decalageN: 18, largeurMax: 430, largeurParRatio: 1000 },
};

/** Étape 4 : la zone du toponyme, une ellipse posée à la main sur le fond (centre E, N et demi-axes rx, ry en mètres) et son nom. */
export const ZONE_I: { nom: string; E: number; N: number; rx: number; ry: number } = { nom: "Vieux-Québec", E: 331700, N: 5186700, rx: 380, ry: 320 };

/** Axes de la figure abstraite (étapes 1 à 3). */
export const AXES_I: { max: number; heureMesure: number } = {
  /** Haut des axes des longueurs et des hauteurs, dans l’unité de la mesure : graduations de 0 à 6 (demi-unités sur l’axe horizontal). Doit dépasser VALEUR et maree(h). */
  max: 6,
  /** Heure de la mesure sur l’axe des vingt-quatre heures, en heures décimales (7,5 = 7 h 30, MESURE.heure). */
  heureMesure: 7.5,
};

/** Libellés dessinés de la figure I. L’unité abrégée et la grandeur viennent de MESURE (unite, grandeur), le cours d’eau de MESURE.cours. */
export const LIBELLES_I = {
  /** Nom de l’unité, au bout de l’axe gradué (étape 1). */
  uniteAxe: "mètres",
  /** La ligne de base, sous la barre dressée (étapes 2-3). */
  ligneDeBase: "ligne de base : zéro des cartes",
  /** Étape 4 : la question que pose la zone du toponyme. */
  questionZone: "où, dans la zone ?",
  /** Étape 5 : la lecture dans le second repère (encre d’accent, tireté). */
  lectureSecond: "lu en NAD27 ?",
  /** Étape 5 : la lecture dans le premier repère (noir). */
  lecturePremier: "lu en NAD83 ?",
  /** Étape 6 : le repère nommé, sous le point unique. */
  repereNomme: "NAD83 (SCRS) · EPSG:4617",
  /** Étape 7 : les deux bouts de la suite ordonnée (premier et dernier point). */
  debut: "amont",
  fin: "aval",
};

/** Étape 7 : côté de l’étiquette de chaque station (1 = à droite de la barre, −1 = à gauche ; 1 par défaut) et noms raccourcis. Clés : Station.id. */
export const STATIONS_I: { cote: Record<string, 1 | -1>; nomCourt: Record<string, string> } = {
  cote: { neuville: 1, "saint-nicolas": 1, "vieux-quebec": -1, lauzon: 1, "saint-francois": -1 },
  nomCourt: { "saint-francois": "Saint-François" },
};

// ═════════════════════════════════════════════ II — LA LIGNE

/** Étendue du plan de la figure II (largeurs en mètres) : le curseur d’échelle va du quai (largeurMin) à la région (largeurMax), en progression géométrique. */
export const ETENDUE_II: { largeurMin: number; largeurMax: number; largeurInitiale: number; decalageCentre: { E: number; N: number }; largeurDetail: number } = {
  largeurMin: 420,
  largeurMax: 260000,
  /** Largeur du plan à l’ouverture. */
  largeurInitiale: 760,
  /** Le plan reste centré entre la station et sa lecture en NAD27 : décalage depuis COORD (m). */
  decalageCentre: { E: 20, N: 110 },
  /** Sous cette largeur, et si le plan tient dans PORT, le rivage détaillé du port remplace celui de la région. */
  largeurDetail: 2000,
};

/** Le repère du point A : celui dans lequel la paire de coordonnées a été levée. */
export const REPERE_A_II: { scr: ScrId; etiquette: string; role: string; nord: string } = {
  scr: "UTM19_NAD83",
  /** Étiquette du point A sur le plan. */
  etiquette: "A · lu en NAD83",
  /** Dans la marge, après « A — » et le nom court du système. */
  role: "le repère du levé",
  /** Construction de la rotation : le nord du premier quadrillage. */
  nord: "nord du quadrillage UTM",
};

/** Les deux seconds repères proposés pour le point B (clés : LectureId de lectures()). nom : texte alternatif ; court : étiquette « B · lu en … ». */
export const REPERES_B_II: Record<Extract<LectureId, "B" | "C">, { scr: ScrId; nom: string; court: string }> = {
  B: { scr: "UTM19_NAD27", nom: "NAD27 / UTM 19N", court: "NAD27" },
  C: { scr: "MTM7_NAD83", nom: "NAD83 / MTM 7", court: "MTM 7" },
};

/** Libellés de la figure II et de sa marge. */
export const LIBELLES_II = {
  /** Légende de la figure, après « Fig. II — ». */
  legende: "une seule paire de coordonnées",
  /** Construction de la rotation : le nord du second quadrillage, quand il est tourné. */
  nordB: "nord du quadrillage MTM",
  /** Les deux bouts du curseur d’échelle. */
  echelleMin: "quai",
  echelleMax: "région",
  /** Bouton qui ramène A sur COORD. */
  replacer: "Replacer A sur la station",
  /** Où tombe B une fois A déplacé (Lecture.milieu) ; sans déplacement, c’est Lecture.ou qui s’affiche. */
  milieu: { eau: "Dans le fleuve.", terre: "Sur la terre ferme.", hors: "Hors du port." },
};

/** Texte alternatif de la figure II (le design le préfixe de « Figure II — »). */
export const descriptionII = (E: number, N: number, nomSecond: string, ecart: number) =>
  `deux quadrillages sur le plan du port. La paire ${nb(E)} m E, ${nb(N)} m N désigne le point A en NAD83 / UTM 19N et le point B en ${nomSecond}, à ${distanceLisible(ecart)}.`;

// ═════════════════════════════════════════════ III — LA ZONE ET LA CELLULE

/** Relief de la figure III : agrégation de la grille et classes de valeur. */
export const RELIEF_III: { facteur: number; seuils: number[] } = {
  /** Blocs de 8 × 8 cellules du MNT (300 m) : cellules de 2,4 km, 30 × 20 sur la région. */
  facteur: 8,
  /** Bornes supérieures (m) des cinq premières classes ; six classes en tout, autant que de gris dans le design. */
  seuils: [25, 75, 150, 250, 400],
};

/** Ce que la marge dit de chaque couche : son implantation et la variable visuelle qui la porte. */
export const VARIABLES_III: Record<CoucheId, { impl: string; variable: string }> = {
  stations: { impl: "point", variable: "forme, encre et taille : une barre par niveau" },
  lieux: { impl: "point", variable: "taille : la surface du cercle suit la population" },
  routes: { impl: "ligne", variable: "taille : l’épaisseur suit la classe" },
  eau: { impl: "zone", variable: "grain : des lignes horizontales" },
  relief: { impl: "cellule", variable: "valeur : six classes, de 0 à plus de 400 m" },
};

/** Curseur de lecture et cadre de la figure III (mètres). */
export const CURSEUR_III: { depart: { dE: number; dN: number }; pas: number; pasGraduation: number } = {
  /** Position de départ : décalage depuis la station principale (stationVQ). */
  depart: { dE: 11200, dN: -3600 },
  /** Pas des flèches du clavier (Maj : × 10). */
  pas: 300,
  /** Une graduation du cadre tous les 10 km (étiquetées en kilomètres). */
  pasGraduation: 10000,
};

/** Libellés de la figure III et de sa marge. */
export const LIBELLES_III = {
  /** Légende de la figure, après « Fig. III — ». */
  legende: "cinq couches, cinq manières d’occuper le plan",
  /** Texte alternatif de la figure (le design le préfixe de « Figure III — »). */
  description: "la région de Québec en cinq couches ; le curseur de lecture dessine les relations spatiales.",
  /** Titre des axes du cadre, en version longue puis courte (cadre étroit). */
  axes: "abscisse E et ordonnée N, en kilomètres — NAD83 (SCRS) / UTM 19N",
  axesCourt: "E et N en km — UTM 19N",
  /** Note de bas de marge quand une couche au moins est retirée (n = couches tracées). */
  noteCouches: (n: number) => `${n} couche${n > 1 ? "s" : ""} sur 5 : les autres n’ont pas bougé — chacune est indépendante.`,
};

/** Phrases de lecture au curseur, une par couche : affichées sous la figure, lues par les lecteurs d’écran. */
export const LECTURE_III = {
  /** Contenance : la cellule (colonne et rangée comptées à partir de 1) et sa valeur. */
  cellule: (colonne: number, rangee: number, altitude: number) => `cellule (colonne ${colonne}, rangée ${rangee}) : ${nb(Math.round(altitude))} m`,
  /** Contenance : le plan d’eau qui contient le curseur, ou aucun. */
  zone: (plan: { nom: string | null } | null) => (plan ? `dans ${plan.nom ?? "un plan d’eau sans nom"}` : "dans aucune zone d’eau"),
  /** Distance : la route la plus proche, avec son numéro. */
  route: (r: Pick<Route, "nom" | "ref">, distance: number) => `${r.nom}${r.ref ? ` (${r.ref})` : ""} — ${distanceLisible(distance)}`,
  /** Proximité : la station la plus proche et son niveau. */
  station: (s: Pick<Station, "nom" | "niveau">, distance: number) => `station ${s.nom}, ${nb(s.niveau, 2)} m — ${distanceLisible(distance)}`,
  /** Proximité : le lieu habité le plus proche, son genre et sa population. */
  lieu: (l: Pick<Lieu, "nom" | "genre" | "population">, distance: number) => `${l.nom} (${GENRE_LIEU[l.genre]}${l.population ? `, ${nb(l.population)} hab.` : ""}) — ${distanceLisible(distance)}`,
};
