/**
 * Textes et réglages du SCÉNARIO D’EXEMPLE, tels que le design « Laboratoire spatial » les
 * affiche : la région de Québec, la station Vieux-Québec, le niveau d’eau de 4,38 m relevé le
 * 14 mai 2024 à 7 h 30, la marée, le quai et le port, les systèmes NAD83, NAD27, UTM 19N, MTM 7.
 *
 * Le design (src/design/) lit ici tout ce qui tient au scénario : libellés et phrases, étiquettes
 * accessibles des cartes, emprises et cadrages, échelles proposées, positions et ancrages
 * d’étiquettes placés à la main. Le vocabulaire de l’instrument (règle, chariot, aiguille, plaque,
 * notice, sonde, râtelier…) reste dans le design : voir README.md, « Libellés propres au design ».
 *
 * Les textes pédagogiques communs (EXPERIENCES, ETAPES, MESURE, NOTIONS_*, COUCHES…) sont dans
 * ./content.ts ; les données géographiques, dans ./donnees.ts.
 *
 * Typographie : apostrophe typographique (’) partout ; les espaces insécables sont écrites en
 * échappement :   (espace insécable),   (espace fine insécable). Les fonctions reçoivent
 * des valeurs déjà mises en forme (nb, dms, distanceLisible de ./content) et ne calculent rien.
 */
import type { Emprise } from "../moteur/geo";
import type { CoucheId, EtapeId, NumExperience } from "./content";
import { ID_STATION_PRINCIPALE } from "./donnees";

/** Côté où s’écrivent le nom et le niveau d’une station, par rapport à son repère : à droite (« debut ») ou à gauche (« fin »). */
export type Ancre = "debut" | "fin";

// ═════════════════════════════════════════════ commun aux trois expériences

/** Noms gravés sous les chiffres romains I, II, III de la bague de navigation (design/index.tsx). */
export const NOMS_CRANS: Record<NumExperience, string> = { 1: "Valeur", 2: "Systèmes", 3: "Couches" };

/** Bouton qui ramène l’aiguille sur la station (expérience 1, montage « plan », et expérience 2). */
export const REVENIR_STATION = "Revenir à la station";

/**
 * Hydronyme gravé sur le plan du port (design/Cartes.tsx, FondPort). Il suit le chenal du fleuve :
 * son abscisse vaut e0 + (N − n0) × pente à l’ordonnée N du milieu de la vue (plan UTM 19N NAD83, m),
 * sans jamais sortir de la feuille ; `rotation` en degrés (sens SVG).
 */
export const HYDRONYME_PORT = {
  nom: "Fleuve Saint-Laurent",
  e0: 332560,
  n0: 5186400,
  pente: 0.19,
  rotation: -79,
};

// ═════════════════════════════════════════════ EXPÉRIENCE 1 — une valeur prend son sens (design/Exp1.tsx)

export const EXP1 = {
  /** Axe des heures de la coupe (h) : la journée de la mesure, 0 à 24 h ; la coupe du quai occupe la zone « avant 0 h ». */
  axeHeures: [-9.1, 24.6] as [number, number],
  /** Axe des niveaux de la coupe (m au-dessus du zéro des cartes) : encadre l’échelle limnimétrique, gravée de 0 à 6 m. */
  axeNiveaux: [-0.7, 6.6] as [number, number],
  /** Heure de la mesure, en heures décimales (7 h 30) : position de départ du chariot des heures. */
  heure: 7.5,
  /** L’heure de la mesure telle que l’écrivent les textes communs (ETAPES, MESURE) : remplacée à l’écran par l’heure réglée. */
  heureEcrite: { insecable: "7 h 30", simple: "7 h 30" },
  /** Emprise (plan UTM 19N NAD83, m) qui contient les cinq stations : plan régional de l’étape 7. */
  empriseStations: { xmin: 299500, xmax: 366500, ymin: 5169500, ymax: 5211500 } satisfies Emprise,
  /** Côté du nom et du niveau de chaque station sur le plan régional (identifiants de donnees/stations.json). */
  ancresStations: { "neuville": "debut", "saint-nicolas": "debut", "vieux-quebec": "fin", "lauzon": "debut", "saint-francois": "fin" } as Record<string, Ancre>,
  /**
   * Plan du quai (étapes 5 et 6) : centre décalé de la station de (dx, dy) mètres ; échelle de
   * `pxParMetre` px par mètre (multipliée par le facteur de gravure --e) ; une aiguille partie à
   * plus de `rappel.dx` ou `rappel.dy` mètres de la station y est ramenée quand on revient au quai.
   */
  quai: { dx: 58, dy: 6, pxParMetre: 1.45, rappel: { dx: 220, dy: 150 } },
  /** Consignes de geste sous le titre, selon le montage : la règle seule, la coupe avec l’heure, le plan. */
  gestes: {
    valeur: "Tirez le chariot de gauche : la valeur suit.",
    heure: "Tirez l’heure : le niveau suit la marée.",
    plan: "Tirez un chariot ou l’aiguille.",
  },
  /** Titres de la règle de gauche du montage « coupe » : après l’unité (étape 1), puis après la grandeur (étape 2) ; `court` : règle courte. */
  regleNiveaux: { titreUnite: "Longueur · mètres", courtUnite: "Mètres", titre: "Niveau d’eau · mètres", court: "Niveau · m" },
  /** Nom (lecteur d’écran) du chariot des niveaux, une fois la grandeur montée. */
  nomNiveau: "Niveau d’eau",
  /** Le niveau réglé avec son unité : plaquette du fil, drapeau sur la feuille, repère de la station. */
  niveauCourt: (valeur: string) => `${valeur} m`,
  /** Le niveau réglé, unité en toutes lettres (aria-valuetext du chariot). */
  niveauLong: (valeur: string) => `${valeur} mètres`,
  /** Valeur annoncée par le chariot des heures (aria-valuetext) : l’heure, et le niveau que la marée donne à cette heure. */
  valeurTexteHeure: (heure: string, niveau: string) => `${heure}, niveau ${niveau} mètres`,
  /** Titres des règles du montage « plan » (hémisphères du territoire : longitude ouest, latitude nord) ; `court` : règle courte. */
  longitude: { titre: "Longitude ouest", court: "Long. O" },
  latitude: { titre: "Latitude nord", court: "Lat. N" },
  /** Petites plaques accrochées aux deux aiguilles, à l’étape 5 (coordonnées sans système). */
  marques: { premier: "si NAD83", second: "si NAD27" },
  /** Où tombe une aiguille à l’échelle du quai. */
  milieu: { eau: "dans le fleuve", terre: "sur la terre ferme" },
  /**
   * Mise en garde de l’étape 5 : les mêmes nombres lus dans les deux référentiels (milieux et écart
   * déjà mis en forme). Rendue en morceaux, comme dans le design d’origine : chaque morceau devient
   * un nœud de texte, ce qui garde la même coupure de ligne au pixel près.
   */
  alerteSysteme: (milieu83: string, ecart: string, milieu27: string) =>
    ["Système ? Lus en NAD83, ces nombres tombent ", milieu83, " ; lus en NAD27, ", ecart, " plus à l’est, ", milieu27, "."],
  /** Titre de la plaque maîtresse (colonne de droite) : ce que la main règle. */
  capReglage: "Réglé · la valeur, telle qu’elle s’écrit",
  /** Noms gravés sur les plaques de lecture, une par étape montée (une ligne, lisibles de loin). */
  nomsPlaques: { unite: "Unité", grandeur: "Grandeur", temps: "Date, heure", lieu: "Lieu", coordonnees: "Coordonnées", scr: "Système", contexte: "Voisinage" } as Partial<Record<EtapeId, string>>,
  /** Étiquette accessible de la feuille, étapes 0 et 1 (la règle seule) ; `graduee` : l’unité est montée. */
  etiquetteRegle: (valeur: string, graduee: boolean) => `Une valeur, ${valeur}, repérée sur une règle${graduee ? " graduée en mètres" : " sans graduation"}.`,
  /** Étiquette accessible de la feuille, étapes 2 à 4 (la coupe du quai) ; `heure` : null avant l’étape 3. */
  etiquetteCoupe: (valeur: string, heure: string | null) =>
    `Coupe d’un quai : l’eau atteint ${valeur} mètres sur l’échelle limnimétrique${heure ? `, à ${heure}` : ""}.`,
  /** Étiquette accessible de la feuille, étapes 5 à 7 (le plan) ; `systeme` : null tant que le système n’est pas monté. */
  etiquettePlan: (quai: boolean, lat: string, lon: string, systeme: string | null, ecart: string) =>
    `Plan ${quai ? "du quai, à Québec" : "de la région de Québec"}. L’aiguille est à ${lat}, ${lon}${systeme ? `, dans le système ${systeme}` : `, système de référence non précisé : deux positions possibles, à ${ecart} l’une de l’autre`}.`,
  /** Devant le nom du repère de la station sur le plan du quai (étapes 5 et 6) ; le nom est MESURE.station. */
  prefixeStation: "Station ",
  /** La coupe du quai (étapes 2 à 4) : notes gravées sur la feuille et repères placés à la main. */
  coupe: {
    zero: "ZÉRO DES CARTES",
    pleineMer: "PLEINE MER · ",
    basseMer: "BASSE MER · ",
    /** Unité qui suit les niveaux de pleine et de basse mer (après une espace insécable). */
    unite: "m",
    courbe: "COURBE D’EXEMPLE",
    /** Heure (h) où s’inscrit la note « courbe d’exemple », posée sur la courbe de marée. */
    heureNoteCourbe: 10.4,
    /** Demi-période de la marée d’exemple (h) : de la pleine mer à la basse mer (voir maree() dans ./content). */
    demiPeriode: 6.21,
    /** Première ligne de la plaque vissée sur le quai ; la seconde est MESURE.station. */
    plaque: "Station",
    /** Niveau (m) où se pose la plaque : à plat si le quai est assez large, sinon couchée le long du parement. */
    niveauPlaque: { large: 1.7, etroite: 2.4 },
  },
};

// ═════════════════════════════════════════════ EXPÉRIENCE 2 — mêmes coordonnées, deux endroits (design/Exp2.tsx)

export const EXP2 = {
  /** Les deux grandes échelles proposées par la bague « Échelle de la table » (la troisième, régionale, est calculée). */
  echelles: [
    { denominateur: 5000, label: "1:5 000", aria: "Échelle 1 : 5 000" },
    { denominateur: 25000, label: "1:25 000", aria: "Échelle 1 : 25 000" },
  ],
  /** Aux grandes échelles, la table se centre à (dx, dy) mètres de l’aiguille : la station et la seconde aiguille restent sur la feuille. */
  decalageCentre: { dx: 20, dy: 110 },
  /** Nom abrégé de la graduation blanche (premier système), gravé quand la règle est courte. */
  courtBlanc: "NAD83",
  /** Les deux systèmes que porte tour à tour la graduation jaune : libellé du cran, nom abrégé gravé sur la règle. */
  jaunes: {
    UTM19_NAD27: { label: "NAD27 / UTM 19N", court: "NAD27" },
    MTM7_NAD83: { label: "NAD83 / MTM 7", court: "MTM 7" },
  },
  /** Station repérée sur la feuille, et côté où s’écrit son nom. */
  station: { id: ID_STATION_PRINCIPALE, ancre: "fin" as Ancre },
  /** Étiquette accessible de la feuille ; `port` : vue à l’échelle du port (1:5 000). */
  etiquette: (port: boolean, e: string, n: string, ecart: string, nomBlanc: string, nomJaune: string) =>
    `Plan ${port ? "du port de Québec" : "de la région de Québec"}. Les coordonnées E ${e}, N ${n} désignent deux positions distantes de ${ecart} selon qu’on les lit en ${nomBlanc} ou en ${nomJaune}.`,
  /** Titre de la plaque maîtresse : ce que la main règle. */
  capReglage: "Réglé · une seule paire de coordonnées",
  /** Note sous la lecture « l’aiguille ronde, lue sur la jaune ». */
  noteReprojeter: "Reprojeter, c’est cela : lire l’autre graduation.",
  /** Notion affichée dans la notice : l’échelle (1:25 000 et régionale), sinon le référentiel (NAD27) ou la projection (MTM 7). */
  notices: { echelle: "l’échelle", referentiel: "le référentiel géodésique", projection: "la projection" },
};

// ═════════════════════════════════════════════ EXPÉRIENCE 3 — une carte, des couches (design/Exp3.tsx)

export const EXP3 = {
  /** Noms gravés sur les lames du râtelier, une par couche. */
  lames: { relief: "Relief", eau: "Hydrographie", routes: "Routes", lieux: "Lieux", stations: "Stations" } satisfies Record<CoucheId, string>,
  /** Titres des lectures de la sonde, une par couche (du dessus vers le fond). */
  lectures: { stations: "Stations", lieux: "Lieux habités", routes: "Réseau routier", eau: "Hydrographie", relief: "Relief" } satisfies Record<CoucheId, string>,
  /** Nature de chaque couche, en italique après le titre de sa lecture (300 m : pas de la grille de donnees/relief.json). */
  natures: { relief: "matriciel · cellules de 300 m", eau: "vectoriel · polygones et lignes", routes: "vectoriel · lignes", lieux: "vectoriel · points", stations: "vectoriel · points" } satisfies Record<CoucheId, string>,
  /** Système des deux règles : titre complet et nom abrégé (règle courte). */
  systeme: { titre: "NAD83 (SCRS) / UTM 19N", court: "NAD83" },
  /** Titre de la plaque maîtresse : ce que la main règle. */
  capReglage: "Réglé · la sonde · UTM 19N, NAD83",
  /** Note de la lecture « Stations » : niveau et distance déjà mis en forme. */
  noteStation: (niveau: string, distance: string) => `niveau ${niveau} m · à ${distance}`,
  /** Côté du niveau des stations sur la plaque 5 (les autres : à droite). */
  ancresStations: { "saint-francois": "fin" } as Record<string, Ancre>,
  /** Étiquette accessible de la feuille ; `montees` : noms des plaques montées (COUCHES[].nom). */
  etiquette: (montees: string[]) => `Carte de la région de Québec en cinq couches superposées. Plaques montées : ${montees.join(", ") || "aucune"}.`,
  /** Notion affichée dans la notice. */
  notice: "la superposition",
};
