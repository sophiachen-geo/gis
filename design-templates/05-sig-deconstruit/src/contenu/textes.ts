/**
 * Textes et valeurs du SCÉNARIO D’EXEMPLE que le design affiche : la région de Québec, la station
 * Vieux-Québec, un niveau d’eau de 4,38 m, ses clés d’enregistrement, ses systèmes de référence,
 * ses fichiers, et les quelques positions placées à la main sur les cartes.
 *
 * Le design (src/design/) ne garde que la grammaire d’un SIG — liste des couches, table d’attributs,
 * canevas, chaîne de rendu, barre d’état, légende D/T/G/S, assigner / reprojeter — et les messages
 * d’état qui valent pour n’importe quelles données. Tout ce qui nomme le cas d’étude vient d’ici,
 * de content.ts (étapes, mesure, couches, notions) ou des données (donnees.ts).
 *
 * Ce fichier et content.ts doivent concorder : mêmes clés, mêmes systèmes, même valeur.
 * Typographie : apostrophe typographique (’) ; espace insécable (U+00A0) entre un nombre et son unité.
 */
import { MESURE, degres, type CoucheId, type EtapeId, type NumExperience } from "./content";
import type { DatumId } from "../moteur/geodesy";

/** Nature de l’information, telle que le design la code en couleur (même union que `Nature`, src/design/fil.tsx). */
export type NatureInfo = "D" | "T" | "G" | "S";

/** Espace insécable entre un nombre et son unité. */
const NB = " ";

// ═════════════════════════════════════════════ commun aux trois fichiers

/** Le SCR du projet : celui du canevas, dans lequel toute couche est dessinée (barre d’état, étage 4.3). */
export const PROJET = {
  epsg: 2960,
  nom: "NAD83 (SCRS) / UTM 19N",
  /** Méridien central de la projection (étage 4.2 du fichier III). */
  meridien: "69° O",
  /** Nom court, après le code EPSG dans la barre d’état et l’étage 4.3 du fichier I. */
  zone: "UTM 19N",
};

/** Le SCR dans lequel l’entité du fichier I est stockée — et la couche « stations » du fichier III : des degrés. */
export const SCR_MESURE = { epsg: 4617, nom: "NAD83 (SCRS)" };

/** Nom de fichier de chaque expérience : en-tête, source de la couche, titre du .prj. */
export const NOM_FICHIER: Record<NumExperience, string> = { 1: "mesure.geojson", 2: "systeme.prj", 3: "carte.qgz" };

/** Le contenu du projet : trois fichiers réels d’un SIG, et ce que chacun contient (navigation de l’en-tête). */
export const FICHIERS: { n: NumExperience; rang: string; nom: string; role: string }[] = [
  { n: 1, rang: "I", nom: NOM_FICHIER[1], role: "une entité" },
  { n: 2, rang: "II", nom: NOM_FICHIER[2], role: "son système" },
  { n: 3, rang: "III", nom: NOM_FICHIER[3], role: "cinq couches" },
];

/** Nom de la variable de chaque énoncé (« mesure = … ») ; c’est aussi le nom de la couche des fichiers I et II. */
export const NOM_ENONCE: Record<NumExperience, string> = { 1: "mesure", 2: "position", 3: "carte" };

/** Ce qu’est une entité ponctuelle de l’exemple (en-tête de la chaîne de rendu : « station · un point »). */
export const TYPE_ENTITE = { station: "station", lieu: "lieu habité" };

/** Étiquettes placées à la main sur les cartes régionales (fichiers I et III) : identifiants de station. */
export const ETIQUETTES_STATIONS = {
  /** Étiquette au-dessus du point plutôt qu’au-dessous (évite un chevauchement). */
  auDessus: ["lauzon"],
  /** Étiquette à gauche du point (fichier III), en plus des points proches du bord droit. */
  aGauche: ["vieux-quebec"],
};

// ═════════════════════════════════════════════ fichier I — mesure.geojson

/** Clé de l’enregistrement (source GeoJSON) qui porte chaque étape ; pour « contexte », les entités voisines. */
export const CLES_I: Record<EtapeId, string> = { valeur: "valeur", unite: "unite", grandeur: "grandeur", temps: "date", lieu: "station", coordonnees: "geometry", scr: "crs", contexte: "4 voisines" };

/** Champs de la table d’attributs : étape, nom de colonne et type, dans l’ordre des colonnes. */
export const CHAMPS_I: { id: EtapeId; nom: string; type: string }[] = [
  { id: "valeur", nom: "valeur", type: "réel" },
  { id: "unite", nom: "unite", type: "texte" },
  { id: "grandeur", nom: "grandeur", type: "texte" },
  { id: "temps", nom: "date", type: "date" },
  { id: "lieu", nom: "station", type: "texte" },
  { id: "coordonnees", nom: "geom", type: "point" },
];

/** Valeurs de l’entité telles qu’elles s’écrivent dans la source, la table et l’étiquette du point. */
export const ENTITE_I = {
  /** La valeur dans la source JSON (point décimal, sans unité). */
  valeurSource: "4.38",
  unite: "m",
  grandeur: "niveau d’eau",
  /** Date et heure dans la table d’attributs (les cinq stations : même instant). */
  dateTable: "2024-05-14 07:30",
  /** Heure dans l’étiquette du point, sur le canevas. */
  heure: "07:30",
};

/** La ligne « + N entités voisines » de la source (étape « contexte »). */
export const VOISINAGE_I = "+ 4 entités voisines";

/**
 * La valeur telle qu’elle s’écrit avec les clés présentes, quand elles ne suivent pas l’ordre des
 * étapes (dans l’ordre, le design reprend ETAPES[n].lecture de content.ts).
 */
export function lectureLibreI(c: ReadonlySet<EtapeId>): string {
  const V = MESURE.valeurTexte;
  let s = c.has("unite") ? `${V}${NB}m` : V;
  if (c.has("grandeur")) s = `Niveau d’eau : ${s}`;
  if (c.has("temps")) s += `, le ${MESURE.date} à ${MESURE.heure.replace(/ /g, NB)}`;
  if (c.has("lieu")) s += `, station ${MESURE.station}`;
  if (c.has("coordonnees")) s += ` (${degres(MESURE.lat, "lat")}, ${degres(MESURE.lon, "lon")}${c.has("scr") ? " ; NAD83 SCRS" : " ; système inconnu"})`;
  else if (c.has("scr")) s += ` [NAD83 SCRS, sans coordonnées]`;
  return s;
}

/** Coordonnées sans SCR : les deux lectures possibles des mêmes degrés (voir AMBIGUITE_GEO dans content.ts). */
export const AMBIGU_I = {
  /** Les deux référentiels candidats : celui du levé, puis l’autre (étage 4.3 en attente). */
  datums: ["NAD83", "NAD27"],
  /** Étage 4.2 bloqué : les deux systèmes possibles. */
  candidats: ["NAD83 · GRS 80 ?", "NAD27 · Clarke 1866 ?"],
  /** Étage 4.2 bloqué, pour les lecteurs d’écran. */
  ditBloque: "Aucun système déclaré : les mêmes degrés peuvent se lire en NAD83 ou en NAD27.",
  /** Sur le canevas, au-dessus des deux carrés. */
  etiquettes: ["si NAD83", "si NAD27"],
  /** Sur le canevas, après la distance calculée : où tombe la seconde lecture. */
  sens: "plus à l’est",
};

/** Étage 4.2 qui passe, pour les lecteurs d’écran. */
export const DIT_SCR_I = "Les degrés se lisent sur l’ellipsoïde GRS 80 du NAD83.";

/** Canevas vide quand l’entité n’a qu’un nom de lieu. */
export const VIDE_LIEU_I = "« Vieux-Québec » est un nom, pas une position : il faudrait le géocoder.";

/** Étiquettes d’accessibilité du canevas, selon ce qu’il montre. */
export const ARIA_CARTE_I = {
  region: "Les cinq stations le long du fleuve Saint-Laurent",
  port: "La station Vieux-Québec, au bord du fleuve",
};

/** Cadrages du canevas, placés à la main autour de la station (m, plan du projet). */
export const CADRAGES_I = {
  /** Coordonnées sans SCR : centré entre les deux lectures, décalé de (dx, dy), large de `largeur`. */
  ambigu: { dx: 20, dy: 10, largeur: 230 },
  /** Station seule : centre décalé vers le nord-est, pour laisser la place à l’étiquette. */
  port: { dx: 150, dy: 120, largeur: 1250 },
};

// ═════════════════════════════════════════════ fichier II — systeme.prj

/** Les systèmes projetés entre lesquels on assigne et reprojette (sous-ensemble de ScrId). */
export type Projete = "UTM19_NAD83" | "UTM19_NAD27" | "MTM7_NAD83";

/** Boutons « assigner » et « reprojeter », dans l’ordre. */
export const CIBLES_II: Projete[] = ["UTM19_NAD83", "UTM19_NAD27", "MTM7_NAD83"];

/** Étiquette courte de chaque système : boutons, journal, liste des couches, chaîne de rendu. */
export const COURT_II: Record<Projete, string> = { UTM19_NAD83: "NAD83/UTM19", UTM19_NAD27: "NAD27/UTM19", MTM7_NAD83: "NAD83/MTM7" };

/** Le système du levé : celui dans lequel la paire COORD a été mesurée. */
export const ORIGINE_II: Projete = "UTM19_NAD83";

/** Le système qui illustre « même référentiel, autre projection » (la note NOTIONS_SCR.projection s’affiche). */
export const AUTRE_PROJECTION_II: Projete = "MTM7_NAD83";

/** Noms WKT des référentiels, pour le .prj abrégé. */
export const WKT_DATUM: Record<DatumId, { geogcs: string; datum: string; spheroid: string }> = {
  NAD83: { geogcs: "NAD83(CSRS)", datum: "NAD83_Canadian_Spatial_Reference_System", spheroid: "GRS 1980" },
  NAD27: { geogcs: "NAD27", datum: "North_American_Datum_1927", spheroid: "Clarke 1866" },
};

/** Nom WKT de la projection de chaque système, après celui du référentiel (« NAD27 / UTM zone 19N »). */
export const WKT_PROJECTION_II: Record<Projete, string> = { UTM19_NAD83: "UTM zone 19N", UTM19_NAD27: "UTM zone 19N", MTM7_NAD83: "MTM zone 7" };

/** Phrases du fichier II qui nomment le point de référence (la station) et le terrain. */
export const TEXTES_II = {
  /** Le point de référence : étiquette sur le canevas et dans la légende. */
  reference: "station",
  /** Fin de l’énoncé quand l’écart est nul. */
  surReference: "sur la station.",
  /** Fin de l’énoncé : distance (déjà formatée) et milieu (ou null hors du port). */
  aDistance: (d: string, milieu: string | null) => `à ${d} de la station${milieu ? `, ${milieu}` : ""}.`,
  /** Où tombe le point, à l’échelle du port. */
  milieu: { eau: "dans le fleuve", terre: "sur la terre ferme" },
  /** Message de la barre d’état après une reprojection. */
  verdictReprojeter: (d: string) => `reprojeter : autres chiffres, même endroit → écart à la station : ${d}`,
  /** Sous le journal. */
  noteJournal: "en gras : ce que l’opération a changé · écart : distance à la station",
  /** Sous-titre du canevas : point au port, ou parti au loin. */
  canevasPort: "le port de Québec",
  canevasLoin: "vue régionale : le point a quitté le port",
  /** Étiquette du plan d’eau, sur le canevas du port. */
  etiquetteEau: "fleuve Saint-Laurent",
  /** Étiquette d’accessibilité du canevas. */
  ariaCarte: (n: number, d: string) => `Carte : la station et l’état n° ${n}, à ${d} de la station`,
  /** Étage 4.2 d’un système NAD27 : ce qui s’ajoute à l’ellipsoïde pour revenir au NAD83. */
  grilleNad27: "grille NTv2",
};

/** Cadrages du canevas (m) : largeur minimale de la vue régionale et de la vue du port. */
export const CADRAGES_II = { largeurMinLoin: 70000, largeurMinPort: 620 };

// ═════════════════════════════════════════════ fichier III — carte.qgz

/** Nom court de chaque couche : liste des couches, énoncé, table, sonde. */
export const COURT_III: Record<CoucheId, string> = { relief: "relief", eau: "hydrographie", routes: "routes", lieux: "lieux", stations: "stations" };

/** Le SCR (EPSG) dans lequel chaque couche est stockée. Les stations viennent du fichier I : longitude, latitude. */
export const SCR_COUCHE_III: Record<CoucheId, number> = { relief: PROJET.epsg, eau: PROJET.epsg, routes: PROJET.epsg, lieux: PROJET.epsg, stations: SCR_MESURE.epsg };

/** Genre OpenStreetMap d’un lieu habité → libellé dans la table (abrégé pour tenir dans la colonne). */
export const GENRE_III: Record<string, string> = { state_capital: "capitale", city: "ville", town: "municipalité", village: "village", suburb: "arr. / quartier" };

/** Type d’un plan d’eau dans la table, d’après son rang et son nom (le premier polygone est le fleuve). */
export const typeEau = (nom: string | null, i: number) => (i === 0 ? "fleuve" : nom?.startsWith("Lac") ? "lac" : nom?.startsWith("Rivière") ? "rivière" : "plan d’eau");

/** Type affiché pour les rivières dans la table de l’hydrographie (des lignes parmi des polygones). */
export const TYPE_RIVIERE_III = "rivière · ligne";

/** Champs de chaque table d’attributs : nom, nature de l’information, numérique (aligné à droite). Mêmes noms que COUCHES[].champs. */
export const CHAMPS_III: Record<Exclude<CoucheId, "relief">, { nom: string; n: NatureInfo; num?: boolean }[]> = {
  stations: [{ nom: "station", n: "G" }, { nom: "niveau_m", n: "D", num: true }, { nom: "date_heure", n: "T" }, { nom: "rive", n: "D" }],
  lieux: [{ nom: "nom", n: "D" }, { nom: "genre", n: "D" }, { nom: "population", n: "D", num: true }],
  routes: [{ nom: "nom", n: "D" }, { nom: "numero", n: "D" }, { nom: "classe", n: "D" }, { nom: "longueur_km", n: "D", num: true }],
  eau: [{ nom: "nom", n: "D" }, { nom: "type", n: "D" }, { nom: "superficie_km2", n: "D", num: true }],
};

/** Champ que porte l’étiquette de chaque couche ponctuelle (étage 4.5 de la chaîne). */
export const ETIQUETTE_III = { stations: "niveau_m", lieux: "nom" };

/** Ce que vaut une cellule du raster (légende de l’extrait de matrice). */
export const VALEUR_RASTER_III = "altitude (m)";

/** Altitude (m) qui reçoit le gris le plus foncé de l’image du MNT. */
export const ALTITUDE_MAX_III = 760;

/** Radiographie du relief : la grille agrégée ×16 (texte fixe : 16 × 300 m ; à réécrire si le pas change). */
export const RX_RELIEF_III = "agrégé ×16 : cellules de 4,8 km";

/** État de départ : couche ouverte, rang de l’entité épinglée dans cette couche, position de la sonde (le cap Diamant, m). */
export const INITIAL_III: { couche: CoucheId; rang: number; sonde: { E: number; N: number } } = { couche: "stations", rang: 2, sonde: { E: 331700, N: 5186300 } };

/** Étiquette d’accessibilité du canevas. */
export const ARIA_CARTE_III = "Carte de la région de Québec. Flèches : déplacer la sonde (Maj : dix cellules).";
