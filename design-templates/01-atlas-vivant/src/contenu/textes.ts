/**
 * Textes et réglages du SCÉNARIO mis en scène par l’« Atlas vivant » : la station Vieux-Québec,
 * son niveau d’eau de 4,38 m, le fleuve Saint-Laurent, le Vieux-Port, la région de Québec.
 *
 * Tout ce qui appartient à cet exemple — toponymes, phrases d’explication, positions d’étiquettes
 * posées à la main, cadrages et emprises en mètres (plan UTM 19N NAD83), listes d’hydronymes et de
 * lieux — est rassemblé ici, groupé par planche. Le design (src/design/) n’en garde que son propre
 * vocabulaire (filet, amorces, cartons, passes d’encre… ; voir README, « Libellés propres au design »).
 *
 * Pour un autre scénario : réécrire ce fichier avec content.ts et donnees/ ; les types ci-dessous
 * disent ce que le design attend. Typographie : apostrophe ’, espace insécable U+00A0 (\u00a0)
 * et espace fine insécable U+202F (\u202f) exactement comme ils doivent s’imprimer.
 */
import { AMBIGUITE_GEO, LECTURES, MESURE, distanceLisible, dms, nb, type LectureId, type NumExperience } from "./content.ts";
import { PORT, REGION, stationVQ, stations, type Emprise } from "../moteur/geo.ts";
import { SCR, type ScrId } from "../moteur/geodesy.ts";

/** Position d’une étiquette posée à la main : décalage (dx, dy) en unités u depuis le symbole, et ancrage du texte. */
export interface PoseEtiquette {
  dx: number;
  dy: number;
  ancre: "start" | "end";
}
/** Point du plan (m, UTM 19N NAD83). */
export interface PointPlan {
  x: number;
  y: number;
}
/** Tronçon du fleuve, en abscisses du plan (m) : de `de` à `a`. */
export interface Troncon {
  de: number;
  a: number;
}

/** Largeur (m) du cadrage régional : la feuille de la planche III, la fin de la planche I et la plus petite échelle de la planche II. */
const LARGEUR_REGION = 72000;

// ═════════════════════════════════════════════ COMMUN AUX TROIS PLANCHES
export interface TextesCommuns {
  /** Titre court de chaque planche, porté sous son carton dans le tableau d’assemblage. */
  titresCourts: Record<NumExperience, string>;
  /** Ce que désigne chaque carton du tableau d’assemblage (fin du libellé accessible « Planche N — titre : … »). */
  assemblage: Record<NumExperience, string>;
  /** Largeur (m) du cadrage régional. */
  largeurRegion: number;
  /** Hydronyme écrit le long de l’axe du fleuve (planches I, II et III). Sa longueur sert aussi à vérifier qu’il tient sur l’axe. */
  fleuve: string;
  /** Tronçons du fleuve où l’hydronyme peut s’écrire : en amont des ponts, et chenal sud de l’île d’Orléans en aval. */
  axesFleuve: { amont: Troncon; aval: Troncon };
}
export const COMMUN: TextesCommuns = {
  titresCourts: { 1: "La valeur", 2: "Les systèmes", 3: "Les couches" },
  assemblage: { 1: "le point de la station", 2: "la feuille du port", 3: "la feuille de la région" },
  largeurRegion: LARGEUR_REGION,
  fleuve: "Fleuve Saint-Laurent",
  axesFleuve: { amont: { de: 300500, a: 325500 }, aval: { de: 338500, a: 363500 } },
};

// ═════════════════════════════════════════════ PLANCHE I — la valeur
export interface TextesPlanche1 {
  /** Feuille de la station (passes 1 à 7) : largeur du terrain (m), et décalage du centre vers l’ouest et vers le nord (fractions de la largeur et de la hauteur) pour que la station tombe un peu à droite et au-dessous du centre. */
  feuilleStation: { largeur: number; decalageOuest: number; decalageNord: number };
  /** Tronçon amont où s’écrit l’hydronyme sur la planche achevée (plus long que celui de la planche III). */
  axeAmont: Troncon;
  /** Étiquettes des stations voisines sur la planche achevée, par identifiant de station. */
  poseStations: Record<string, PoseEtiquette>;
  /** Nom abrégé d’une station sur la carte, quand son nom complet est trop long. */
  nomsCourts: Record<string, string>;
  /** Unité de la valeur, précédée de son espace insécable. */
  unite: string;
  /** Ce que mesure la valeur (au-dessus du grand nombre, puis en tête de la notice de levé). */
  sujet: string;
  /** Le grand nombre devenu étiquette : nom du lieu, et ligne de date. */
  heros: { lieu: string; date: string };
  /** Notice de levé (cartouche du pied) : référence de la valeur, puis un champ par passe (n = indice de la passe dans ETAPES). */
  notice: { zero: string; champs: { n: number; nom: string; valeur: string }[] };
  /** Description de la carte pour les lecteurs d’écran, selon l’état de la planche. */
  carte: { achevee: string; indefinie: string; graduee: string; vierge: (lecture: string) => string };
  /** Passe 6 (système inconnu) : les deux positions possibles, annotées sur la carte (le design ajoute « \u202f? »). */
  doute: { nad27: string; nad83: string };
  /** Complément de l’explication de la passe 6 (ajouté après une espace). */
  ecartIci: string;
  /** Note sous l’échelle graphique : planche achevée, système inconnu, système connu ; et pied d’une feuille vierge. */
  pied: { achevee: string; indefinie: string; graduee: string; vierge: string };
}
export const PLANCHE_1: TextesPlanche1 = {
  feuilleStation: { largeur: 620, decalageOuest: 0.05, decalageNord: 0.06 },
  axeAmont: { de: 304500, a: 327000 },
  poseStations: {
    neuville: { dx: -0.4, dy: -2.6, ancre: "start" },
    "saint-nicolas": { dx: 0.9, dy: 1.7, ancre: "start" },
    lauzon: { dx: 0.9, dy: 1.9, ancre: "start" },
    "saint-francois": { dx: -0.9, dy: 1.6, ancre: "end" },
  },
  nomsCourts: { "saint-francois": "Saint-François" },
  unite: "\u00a0m",
  sujet: "Niveau d’eau",
  heros: { lieu: "Vieux-Québec", date: "Levé du 14 mai 2024, 7\u00a0h\u00a030" },
  notice: {
    zero: "au-dessus du zéro des cartes",
    champs: [
      { n: 3, nom: "Levé du", valeur: `${MESURE.date}, à ${MESURE.heure} (${MESURE.fuseau})` },
      { n: 4, nom: "Station", valeur: `${MESURE.station}, ${MESURE.cours}` },
      { n: 5, nom: "Position", valeur: `${dms(stationVQ.lat, "lat")}, ${dms(stationVQ.lon, "lon")}` },
      { n: 6, nom: "Système de référence", valeur: `${SCR.GEO_NAD83.datumNom} — EPSG:${SCR.GEO_NAD83.epsg}` },
      { n: 7, nom: "Voisinage", valeur: `${stations.length} stations le long du fleuve` },
    ],
  },
  carte: {
    achevee: "Planche achevée : le fleuve Saint-Laurent et cinq stations de niveau d’eau, dont Vieux-Québec, 4,38 mètres.",
    indefinie: `Papier blanc gradué en latitude et en longitude, système inconnu : deux points possibles pour la station, à ${distanceLisible(AMBIGUITE_GEO.ecart)} l’un de l’autre.`,
    graduee: "Papier blanc gradué en latitude et en longitude ; un point, la station Vieux-Québec.",
    vierge: (lecture) => `Papier blanc. ${lecture}`,
  },
  doute: { nad27: "… ou ici, si ces chiffres sont en NAD27", nad83: "ici, s’ils sont en NAD83" },
  ecartIci: `Ici : ${distanceLisible(AMBIGUITE_GEO.ecart)} d’écart, vers l’${AMBIGUITE_GEO.direction}, selon que ces chiffres sont en NAD83 ou en NAD27.`,
  pied: {
    achevee: "Hydrographie\u00a0: © les contributeurs d’OpenStreetMap (ODbL).",
    indefinie: "Graduations en degrés, minutes et secondes — système de référence non précisé.",
    graduee: `Graduations en degrés, minutes et secondes. ${SCR.GEO_NAD83.datumNom}.`,
    vierge: "Feuille vierge : sans coordonnées, ni échelle ni orientation.",
  },
};

// ═════════════════════════════════════════════ PLANCHE II — les systèmes
/** Un cadrage de la planche II : largeur du terrain (m), emprise dans laquelle il doit tenir, nom (« à l’échelle de … »). */
export interface Echelle {
  largeur: number;
  limites: Emprise;
  nom: string;
}
export interface TextesPlanche2 {
  /** Centre de la feuille du port (aussi l’emprise de la planche II dans le tableau d’assemblage). */
  centrePort: PointPlan;
  /** Les trois cadrages, du quai à la région (indice 0 = la plus grande échelle). */
  echelles: Echelle[];
  /** Système dans lequel se lit chaque lettre (A : celui du levé ; B et C : les deux secondes lectures). */
  scrLecture: Record<LectureId, ScrId>;
  /** Repères du Vieux-Port (© OpenStreetMap) portés à l’échelle du quai, pour situer les deux lectures. */
  reperes: (PointPlan & { nom: string; ancre: "start" | "end" })[];
  /** Ligne de base de l’hydronyme à l’échelle du quai (au large, parallèle à la rive). */
  axePort: [number, number][];
  /** Lieux écrits à l’échelle de la ville, puis (en plus des rangs 1 et 2) à celle de la région ; lieux dont l’étiquette va à droite. */
  lieux: { ville: string[]; region: string[]; aDroite: string[] };
  /** Où tombe une lecture quand le point A a été déplacé : dans l’eau, sur terre, hors de la planche (C), hors du plan du port. */
  ou: { eau: string; terre: string; horsC: string; hors: string };
  /** Description de la carte pour les lecteurs d’écran (valeurs déjà formatées). */
  etiquetteCarte: (echelle: string, second: string, E: string, N: string, ecart: string) => string;
  /** Début du libellé accessible de la poignée du point A (valeurs déjà formatées). */
  poignee: (E: string, N: string) => string;
  /** Légendes des points sur la carte, après leur lettre ; pour C, le texte avant et après la distance. */
  nomsPoints: { A: string; B: string; fusion: string; C: { avant: string; apres: string } };
  /** Carton de situation de la lecture C : cadrage (m), méridiens tracés (latitudes, pas), méridiens centraux et faux est des deux projections, étiquettes. */
  carton: {
    centreX: number;
    largeur: number;
    latMin: number;
    latMax: number;
    pasLat: number;
    meridienUtm: number;
    fauxEstUtm: number;
    meridienMtm: number;
    fauxEstMtm: number;
    etiquetteUtm: string;
    etiquetteMtm: string;
  };
  /** Note du pied, selon la seconde lecture : titre et texte (B reçoit les décalages déjà formatés, en mètres). */
  notes: { B: { titre: string; texte: (dE: string, dN: string) => string }; C: { titre: string; texte: string } };
  /** Rubrique de l’explication : à la plus petite échelle, puis selon la seconde lecture. */
  rubriquesCause: { echelle: string; B: string; C: string };
  /** Lien qui remet le point A sur la paire de coordonnées de départ. */
  replacer: string;
}
const UTM = SCR.UTM19_NAD83.projection!, MTM = SCR.MTM7_NAD83.projection!;
export const PLANCHE_2: TextesPlanche2 = {
  centrePort: { x: 332150, y: 5186650 },
  echelles: [
    { largeur: 1350, limites: PORT, nom: "le quai" },
    { largeur: 9000, limites: REGION, nom: "la ville" },
    { largeur: LARGEUR_REGION, limites: REGION, nom: "la région" },
  ],
  scrLecture: Object.fromEntries(LECTURES.map((l) => [l.id, l.scr])) as Record<LectureId, ScrId>,
  reperes: [
    { nom: "Château Frontenac", x: 331773, y: 5186557, ancre: "end" },
    { nom: "Place de Paris", x: 332022, y: 5186747, ancre: "end" },
    { nom: "Place des Canotiers", x: 332099, y: 5186891, ancre: "end" },
  ],
  axePort: [[332420, 5186170], [332470, 5186450], [332560, 5186760], [332690, 5187060]],
  lieux: {
    ville: ["Québec", "Lévis", "Limoilou", "Sillery", "Lauzon", "Beauport"],
    region: ["Beauport", "Sainte-Foy", "Neuville", "Charlesbourg"],
    aDroite: ["Lévis"],
  },
  ou: { eau: "Dans le fleuve.", terre: "Sur la terre ferme.", horsC: "Loin vers l’est, hors de la planche.", hors: "Hors du plan du port." },
  etiquetteCarte: (echelle, second, E, N, ecart) =>
    `Plan à l’échelle de ${echelle}. Carroyage NAD83 au noir, carroyage ${second} en magenta. Les coordonnées ${E} et ${N} désignent deux endroits distants de ${ecart}.`,
  poignee: (E, N) => `Point A, lu en NAD83 : ${E} mètres est, ${N} mètres nord.`,
  nomsPoints: { A: "lu en NAD83", B: "lu en NAD27", fusion: "confondus à cette échelle", C: { avant: "lu en MTM 7 : à", apres: "vers l’est" } },
  carton: {
    centreX: 390000,
    largeur: 250000,
    latMin: 45.9,
    latMax: 47.75,
    pasLat: 0.15,
    meridienUtm: UTM.lon0,
    fauxEstUtm: UTM.E0,
    meridienMtm: MTM.lon0,
    fauxEstMtm: MTM.E0,
    etiquetteUtm: "69°\u00a0O",
    etiquetteMtm: "70°\u00a030′\u00a0O",
  },
  notes: {
    B: {
      titre: "Note de conversion",
      texte: (dE, dN) => `Pour passer du NAD27 au NAD83 sur cette feuille\u00a0: ajouter ${dE}\u00a0m à l’abscisse et ${dN}\u00a0m à l’ordonnée.`,
    },
    C: {
      titre: "Note de projection",
      texte: `UTM\u00a019 compte ses abscisses depuis le méridien 69°\u00a0O (faux est ${nb(UTM.E0)}\u00a0m)\u202f; MTM\u00a07, depuis 70°\u00a030′\u00a0O (faux est ${nb(MTM.E0)}\u00a0m).`,
    },
  },
  rubriquesCause: { echelle: "L’effet de l’échelle", B: "La cause\u00a0: le référentiel géodésique", C: "La cause\u00a0: la projection" },
  replacer: "Replacer le point sur la station",
};

// ═════════════════════════════════════════════ PLANCHE III — les couches
export interface TextesPlanche3 {
  /** Bornes supérieures (m) des huit classes d’altitude des teintes hypsométriques, réglées sur le relief de la région (la dernière : Infinity). */
  paliersHypso: number[];
  /** Numéros des autoroutes dont l’écu est porté à l’échelle régionale (généralisation). */
  ecus: string[];
  /** Étiquettes des cinq stations (valeur du niveau), par identifiant de station. */
  poseStations: Record<string, PoseEtiquette>;
  /** Abréviation d’un nom de lieu pour la carte (nom déjà muni de l’apostrophe typographique). */
  abregerLieu: (nom: string) => string;
  /** Rivières nommées sur la carte, et position de leur nom le long du plus long tracé (fraction ; 0,5 par défaut). */
  rivieres: string[];
  positionNomRiviere: Record<string, number>;
  /** Oronyme posé à la main : texte, point du plan, angle d’écriture (degrés, sens SVG) et pente de la ligne (radians) qu’il occupe. */
  oronyme: PointPlan & { nom: string; angle: number; pente: number };
  /** Lieux de rang 3 conservés quand la carte fait moins de 480 px de large. */
  lieuxPetitFormat: string[];
  /** Description de la carte pour les lecteurs d’écran (liste des couches imprimées, déjà jointe). */
  etiquetteCarte: (couches: string) => string;
  /** Valeur écrite dans l’échantillon de légende de la couche « stations ». */
  echantillonStation: string;
  /** Colophon du pied : la projection, puis (après le système de référence du plan) l’équidistance des courbes ; suivi de l’attribution des données. */
  colophon: { projection: string; equidistance: string };
}
export const PLANCHE_3: TextesPlanche3 = {
  paliersHypso: [10, 50, 100, 150, 250, 400, 550, Infinity],
  ecus: ["20", "40", "73", "175", "138"],
  poseStations: {
    neuville: { dx: 0.9, dy: -0.7, ancre: "start" },
    "saint-nicolas": { dx: 0.9, dy: 1.75, ancre: "start" },
    "vieux-quebec": { dx: -0.75, dy: 1.95, ancre: "end" },
    lauzon: { dx: 0.9, dy: -0.75, ancre: "start" },
    "saint-francois": { dx: -0.9, dy: 1.7, ancre: "end" },
  },
  abregerLieu: (nom) =>
    nom.replace(/-de-l[’']Île-d[’']Orléans$/, "").replace(/^Sainte-/, "Ste-").replace(/^Saint-/, "St-").replace("-de-Desmaures", "").replace("-de-Bellechasse", "").replace("-de-Beaupré", ""),
  rivieres: ["Rivière Chaudière", "Rivière Etchemin", "Rivière Montmorency", "Rivière Boyer"],
  positionNomRiviere: { "Rivière Montmorency": 0.36 },
  oronyme: { nom: "Île d’Orléans", x: 350600, y: 5200300, angle: -34, pente: -0.593 },
  lieuxPetitFormat: ["Beauport", "Sainte-Foy", "Stoneham", "Saint-Henri", "Château-Richer", "Saint-Nicolas"],
  etiquetteCarte: (couches) => `Carte de la région de Québec. Couches imprimées : ${couches}.`,
  echantillonStation: MESURE.valeurTexte,
  colophon: { projection: "Projection : Mercator transverse universelle, fuseau 19N.", equidistance: "Équidistance des courbes : 50\u00a0m." },
};
