/**
 * Contenu pédagogique commun aux huit prototypes (français, terminologie
 * géomatique en usage au Québec). Chaque prototype met en scène CE contenu à
 * sa manière ; aucun ne le réécrit.
 *
 * Les niveaux d’eau sont des VALEURS D’EXEMPLE (plausibles, non mesurées).
 * Tout ce qui est position, distance ou transformation est calculé.
 */
import { SCR, type ScrId, type EN, type LonLat, lire, versPlan, distance, azimut, pointCardinal, nad27VersNad83 } from "../moteur/geodesy.ts";
import { region, relief, stations, stationVQ, dansEauPort, type Station } from "../moteur/geo.ts";

// ───────────────────────────────────────────── formats (typographie française)
const FINE = " "; // espace fine insécable
const INSEC = " ";

/** 4.38 → « 4,38 » ; séparateur de milliers = espace fine insécable. */
export function nb(n: number, decimales = 0): string {
  const s = Math.abs(n).toFixed(decimales);
  const [ent, dec] = s.split(".");
  const groupe = ent.replace(/\B(?=(\d{3})+(?!\d))/g, FINE);
  return (n < 0 ? "−" : "") + groupe + (dec ? "," + dec : "");
}
/** 332018 → « 332 018 m » */
export const metres = (n: number, decimales = 0) => nb(n, decimales) + INSEC + "m";
/** Distance lisible : « 224 m », « 80,8 km ». */
export const distanceLisible = (m: number) => (m < 1000 ? metres(Math.round(m)) : nb(m / 1000, m < 100000 ? 1 : 0) + INSEC + "km");
/** 46.81117 → « 46,81117° N » */
export function degres(v: number, axe: "lat" | "lon", decimales = 5): string {
  const h = axe === "lat" ? (v >= 0 ? "N" : "S") : v >= 0 ? "E" : "O";
  return nb(Math.abs(v), decimales) + "°" + INSEC + h;
}
/** 46.81117 → « 46° 48′ 40″ N » */
export function dms(v: number, axe: "lat" | "lon", decimalesSec = 0): string {
  const h = axe === "lat" ? (v >= 0 ? "N" : "S") : v >= 0 ? "E" : "O";
  const a = Math.abs(v);
  let d = Math.floor(a);
  let m = Math.floor((a - d) * 60);
  let s = ((a - d) * 60 - m) * 60;
  const f = 10 ** decimalesSec;
  s = Math.round(s * f) / f;
  if (s >= 60) { s = 0; m += 1; }
  if (m >= 60) { m = 0; d += 1; }
  return `${d}°${INSEC}${String(m).padStart(2, "0")}′${INSEC}${nb(s, decimalesSec).padStart(decimalesSec ? 3 + decimalesSec : 2, "0")}″${INSEC}${h}`;
}

// ───────────────────────────────────────────── le module
export const MODULE = {
  titre: "Les données à référence spatiale",
  sousTitre: "et leur exploitation dans un système d’information géographique (SIG)",
  public: "Géomatique, niveau collégial",
  avertissement: "Niveaux d’eau : valeurs d’exemple à des fins pédagogiques. Positions, distances et transformations : calculées (grille NTv2 de RNCan).",
};

export type NumExperience = 1 | 2 | 3;
export const EXPERIENCES: Record<NumExperience, { titre: string; accroche: string; idee: string }> = {
  1: {
    titre: "Une valeur prend son sens",
    accroche: "4,38 — de quoi parle-t-on ?",
    idee: "Une valeur ne devient une donnée à référence spatiale qu’une fois décrite, datée, localisée et rattachée à un système de référence.",
  },
  2: {
    titre: "Mêmes coordonnées, deux endroits",
    accroche: "Les mêmes chiffres peuvent désigner deux positions.",
    idee: "Des coordonnées ne sont pas une position : elles sont une position dans un système de référence.",
  },
  3: {
    titre: "Une carte, des couches",
    accroche: "Dans un SIG, chaque thème est une couche indépendante.",
    idee: "Parce qu’elles partagent un même système de référence, des couches de natures différentes se superposent et s’interrogent ensemble.",
  },
};

// ═════════════════════════════════════════════ EXPÉRIENCE 1 — la valeur
export const VALEUR = 4.38;
export const MESURE = {
  valeur: VALEUR,
  valeurTexte: nb(VALEUR, 2),
  unite: "m",
  uniteNom: "mètre",
  grandeur: "niveau d’eau",
  grandeurPrecision: "hauteur de l’eau au-dessus du zéro des cartes",
  dateISO: "2024-05-14T07:30:00-04:00",
  date: "14 mai 2024",
  heure: "7 h 30",
  fuseau: "HAE",
  station: stationVQ.nom,
  cours: "fleuve Saint-Laurent",
  lat: stationVQ.lat,
  lon: stationVQ.lon,
  scr: SCR.GEO_NAD83,
  /** Phrase complète, une fois toutes les composantes réunies. */
  phrase: `Niveau d’eau de ${nb(VALEUR, 2)}${INSEC}m, le 14 mai 2024 à 7${INSEC}h${INSEC}30, à la station Vieux-Québec (${degres(stationVQ.lat, "lat")}, ${degres(stationVQ.lon, "lon")} ; NAD83 SCRS).`,
};

export type EtapeId = "valeur" | "unite" | "grandeur" | "temps" | "lieu" | "coordonnees" | "scr" | "contexte";
export type Composante = "aucune" | "descriptive" | "temporelle" | "spatiale";

export interface Etape {
  id: EtapeId;
  /** La question à laquelle cette étape répond. */
  question: string;
  /** Ce qu’on ajoute, en deux ou trois mots. */
  ajout: string;
  /** Le fragment ajouté, tel qu’il s’écrit. */
  fragment: string;
  /** La notion de géomatique en jeu. */
  concept: string;
  composante: Composante;
  /** Une ou deux phrases d’explication. */
  explication: string;
  /** La valeur telle qu’on peut l’écrire à ce stade. */
  lecture: string;
}

const V = MESURE.valeurTexte;
export const ETAPES: Etape[] = [
  {
    id: "valeur",
    question: "Que vaut ce nombre ?",
    ajout: "Une valeur",
    fragment: V,
    concept: "Valeur brute",
    composante: "aucune",
    explication: "Un nombre seul. Une note ? Un prix ? Une distance ? Rien ne permet de le dire.",
    lecture: V,
  },
  {
    id: "unite",
    question: "Combien de quoi ?",
    ajout: "L’unité",
    fragment: "m",
    concept: "Unité de mesure",
    composante: "descriptive",
    explication: "Avec le mètre, le nombre devient une longueur. Reste à savoir laquelle.",
    lecture: `${V}${INSEC}m`,
  },
  {
    id: "grandeur",
    question: "Qu’est-ce qui est mesuré ?",
    ajout: "La grandeur",
    fragment: "niveau d’eau",
    concept: "Attribut (composante descriptive)",
    composante: "descriptive",
    explication: "C’est une hauteur d’eau, lue au-dessus du zéro des cartes. La valeur décrit maintenant un phénomène.",
    lecture: `Niveau d’eau : ${V}${INSEC}m`,
  },
  {
    id: "temps",
    question: "Quand ?",
    ajout: "La date et l’heure",
    fragment: `14 mai 2024, 7${INSEC}h${INSEC}30`,
    concept: "Composante temporelle",
    composante: "temporelle",
    explication: "À Québec, le fleuve monte et descend deux fois par jour. Sans date ni heure, la mesure ne se compare à aucune autre.",
    lecture: `Niveau d’eau : ${V}${INSEC}m, le 14 mai 2024 à 7${INSEC}h${INSEC}30`,
  },
  {
    id: "lieu",
    question: "Où ?",
    ajout: "Un nom de lieu",
    fragment: "station Vieux-Québec",
    concept: "Référence spatiale indirecte",
    composante: "spatiale",
    explication: "Un toponyme situe la mesure pour qui connaît l’endroit. Un logiciel, lui, ne sait pas encore où la dessiner.",
    lecture: `Niveau d’eau : ${V}${INSEC}m, le 14 mai 2024 à 7${INSEC}h${INSEC}30, station Vieux-Québec`,
  },
  {
    id: "coordonnees",
    question: "Où, exactement ?",
    ajout: "Des coordonnées",
    fragment: `${degres(stationVQ.lat, "lat")}, ${degres(stationVQ.lon, "lon")}`,
    concept: "Référence spatiale directe — géométrie : un point",
    composante: "spatiale",
    explication: "Une latitude et une longitude fixent la position. La mesure possède maintenant une géométrie : un point.",
    lecture: `Niveau d’eau : ${V}${INSEC}m, le 14 mai 2024 à 7${INSEC}h${INSEC}30, station Vieux-Québec (${degres(stationVQ.lat, "lat")}, ${degres(stationVQ.lon, "lon")})`,
  },
  {
    id: "scr",
    question: "Par rapport à quoi ?",
    ajout: "Le système de référence",
    fragment: "NAD83 (SCRS) · EPSG:4617",
    concept: "Système de référence spatiale",
    composante: "spatiale",
    explication: "Des coordonnées n’ont de sens que dans le système qui les définit. Les mêmes chiffres, lus dans un autre système, désignent un autre endroit.",
    lecture: MESURE.phrase,
  },
  {
    id: "contexte",
    question: "Et autour ?",
    ajout: "Le voisinage",
    fragment: `${stations.length} stations le long du fleuve`,
    concept: "Donnée à référence spatiale",
    composante: "spatiale",
    explication: "Placée parmi ses voisines, la valeur raconte la marée qui remonte le fleuve. Elle peut désormais être superposée à d’autres couches, interrogée, analysée.",
    lecture: MESURE.phrase,
  },
];

/**
 * Ce qu’on peut faire de la valeur selon les composantes présentes (utile aux
 * prototypes qui laissent ajouter les composantes dans le désordre).
 */
export function capacites(presentes: ReadonlySet<EtapeId>) {
  const a = (id: EtapeId) => presentes.has(id);
  return {
    /** C’est une mesure (il y a une unité). */
    mesurable: a("unite"),
    /** On sait ce qui est mesuré. */
    interpretable: a("unite") && a("grandeur"),
    /** On peut la comparer dans le temps. */
    datee: a("temps"),
    /** Un humain peut la situer. */
    situable: a("lieu") || (a("coordonnees") && a("scr")),
    /** Un SIG peut la dessiner sans ambiguïté : coordonnées ET système de référence. */
    cartographiable: a("coordonnees") && a("scr"),
    /** Coordonnées sans système : position ambiguë. */
    ambigue: a("coordonnees") && !a("scr"),
    /** Donnée à référence spatiale complète. */
    complete: a("unite") && a("grandeur") && a("temps") && a("coordonnees") && a("scr"),
  };
}

/**
 * Expérience 1, étape « coordonnées » sans étape « système » : la MÊME latitude et la même
 * longitude, lues en NAD83 ou en NAD27, désignent deux points distants de 36 m seulement.
 * (Les 224 m de l’expérience 2 concernent des coordonnées PROJETÉES : l’ordonnée UTM est une
 * longueur d’arc de méridien, et les deux ellipsoïdes n’ont pas la même taille.)
 */
export const AMBIGUITE_GEO = (() => {
  const a = { lon: stationVQ.lon, lat: stationVQ.lat };
  const b = nad27VersNad83(a);
  const pa = versPlan(a), pb = versPlan(b);
  const az = azimut(a, b);
  return {
    /** Lecture en NAD83 : la station. */
    nad83: { ...a, x: pa.E, y: pa.N },
    /** Lecture en NAD27, exprimée dans le repère commun. */
    nad27: { ...b, x: pb.E, y: pb.N },
    ecart: distance(a, b),
    dE: pb.E - pa.E,
    dN: pb.N - pa.N,
    direction: pointCardinal(az),
  };
})();

/** Courbe de marée D’EXEMPLE à Vieux-Québec (onde semi-diurne simplifiée), h en heures (HAE). Passe par 4,38 m à 7 h 30. */
export function maree(h: number): number {
  const moyenne = 2.55, periode = 12.42, pleineMer = 8.15;
  const amplitude = (VALEUR - moyenne) / Math.cos((2 * Math.PI * (7.5 - pleineMer)) / periode);
  return moyenne + amplitude * Math.cos((2 * Math.PI * (h - pleineMer)) / periode);
}
export const MAREE = { pleineMer: maree(8.15), basseMer: maree(8.15 + 6.21), heurePleineMer: 8.15, zero: "zéro des cartes" };

/** Autres sens possibles de « 4,38 » : ce que la valeur pourrait être tant que rien ne la précise. */
export const AUTRES_SENS: { texte: string; elimineA: EtapeId }[] = [
  { texte: "4,38 $ — le prix d’un café", elimineA: "unite" },
  { texte: "4,38 — une moyenne sur 5", elimineA: "unite" },
  { texte: "4,38 % — un taux d’intérêt", elimineA: "unite" },
  { texte: "4,38 km — un trajet à vélo", elimineA: "unite" },
  { texte: "4,38 m — la hauteur d’une girafe", elimineA: "grandeur" },
  { texte: "4,38 m — la largeur d’une rue", elimineA: "grandeur" },
  { texte: "4,38 m d’eau — hier à marée basse ?", elimineA: "temps" },
  { texte: "4,38 m d’eau — à Neuville ? à Lauzon ?", elimineA: "lieu" },
];

// ═════════════════════════════════════════════ EXPÉRIENCE 2 — les systèmes
/** La paire de coordonnées de la démonstration : la station, en UTM 19N NAD83, au mètre. */
export const COORD: EN = (() => {
  const p = versPlan({ lon: stationVQ.lon, lat: stationVQ.lat });
  return { E: Math.round(p.E), N: Math.round(p.N) };
})();

export type LectureId = "A" | "B" | "C";
export interface LectureDef {
  id: LectureId;
  scr: ScrId;
  /** Ce qui distingue cette lecture de la lecture A. */
  titre: string;
  cause: "référence" | "référentiel" | "projection";
  /** Où tombent les coordonnées de la démonstration (COORD) dans ce système. */
  ou: string;
}
export const LECTURES: LectureDef[] = [
  { id: "A", scr: "UTM19_NAD83", titre: "Le système dans lequel la station a été levée", cause: "référence", ou: "Sur le quai, au pied du cap Diamant : c’est la station." },
  { id: "B", scr: "UTM19_NAD27", titre: "Même projection, autre référentiel géodésique", cause: "référentiel", ou: "Sur la terre ferme, près de la place de Paris. Un marégraphe à sec." },
  { id: "C", scr: "MTM7_NAD83", titre: "Même référentiel, autre projection", cause: "projection", ou: "Dans les collines des Appalaches, loin du fleuve." },
];

export interface Lecture extends LectureDef {
  coord: EN;
  /** Position physique (NAD83 géographique). */
  position: LonLat;
  /** Position dans le plan de dessin (UTM 19N NAD83). */
  x: number;
  y: number;
  /** Distance à la lecture A (m). */
  ecart: number;
  /** Azimut depuis la lecture A (°) et sa traduction. */
  azimut: number;
  direction: string;
  /** Décalage dans le plan par rapport à A (m). */
  dE: number;
  dN: number;
  /** « eau » ou « terre » à l’échelle du port ; null hors de l’emprise détaillée. */
  milieu: "eau" | "terre" | null;
}

/** Interprète la même paire de coordonnées dans les trois systèmes. */
export function lectures(coord: EN = COORD): Record<LectureId, Lecture> {
  const base = lire(coord, "UTM19_NAD83");
  const out = {} as Record<LectureId, Lecture>;
  for (const def of LECTURES) {
    const position = lire(coord, def.scr);
    const p = versPlan(position);
    const horsPort = p.E < 331000 || p.E > 333200 || p.N < 5185800 || p.N > 5187500;
    const az = azimut(base, position);
    out[def.id] = {
      ...def,
      coord,
      position,
      x: p.E,
      y: p.N,
      ecart: def.id === "A" ? 0 : distance(base, position),
      azimut: az,
      direction: pointCardinal(az),
      dE: p.E - coord.E,
      dN: p.N - coord.N,
      milieu: horsPort ? null : dansEauPort(p.E, p.N) ? "eau" : "terre",
    };
  }
  return out;
}

export const NOTIONS_SCR = {
  referentiel:
    "Un référentiel géodésique (datum) fixe la taille, la forme et la position de l’ellipsoïde sur lequel on mesure latitudes et longitudes. NAD27 et NAD83 n’ont ni le même ellipsoïde ni la même origine.",
  projection:
    "Une projection fixe la manière de mettre l’ellipsoïde à plat : méridien central, faux est, facteur d’échelle. UTM et MTM sont deux Mercator transverses réglées différemment.",
  lecon: "Des coordonnées sans système de référence sont une donnée incomplète.",
  sig: "Dans un SIG : définir (assigner) un système ne change pas les chiffres mais change l’endroit ; reprojeter change les chiffres mais conserve l’endroit.",
  echelle: "À petite échelle, 224 m tiennent dans l’épaisseur d’un trait. À l’échelle d’un quai, c’est la différence entre le fleuve et la terre ferme.",
};

// ═════════════════════════════════════════════ EXPÉRIENCE 3 — les couches
export type CoucheId = "relief" | "eau" | "routes" | "lieux" | "stations";
export interface Champ {
  nom: string;
  type: "texte" | "entier" | "réel" | "date";
  exemple: string;
}
export interface Couche {
  id: CoucheId;
  nom: string;
  modele: "matriciel" | "vectoriel";
  geometrie: "cellules" | "polygones" | "lignes" | "points";
  /** Ce que la couche représente. */
  description: string;
  /** Nombre d’entités (ou de cellules). */
  nb: number;
  unite: string;
  champs: Champ[];
  source: string;
}

/** De bas en haut dans l’ordre d’affichage par défaut. */
export const COUCHES: Couche[] = [
  {
    id: "relief",
    nom: "Relief",
    modele: "matriciel",
    geometrie: "cellules",
    description: `Modèle numérique de terrain : une grille de ${relief.nx} × ${relief.ny} cellules de ${relief.pas} m. Chaque cellule porte une altitude.`,
    nb: relief.nx * relief.ny,
    unite: "cellules",
    champs: [{ nom: "altitude", type: "réel", exemple: "98 m" }],
    source: "Tuiles Terrarium (RNCan, SRTM)",
  },
  {
    id: "eau",
    nom: "Hydrographie",
    modele: "vectoriel",
    geometrie: "polygones",
    description: "Le fleuve et les lacs sont des polygones ; les rivières, des lignes.",
    nb: region.eau.length + region.rivieres.filter((r) => r.nom).length,
    unite: "entités",
    champs: [
      { nom: "nom", type: "texte", exemple: "Fleuve Saint-Laurent" },
      { nom: "type", type: "texte", exemple: "fleuve" },
      { nom: "superficie_km2", type: "réel", exemple: "…" },
    ],
    source: "OpenStreetMap",
  },
  {
    id: "routes",
    nom: "Réseau routier",
    modele: "vectoriel",
    geometrie: "lignes",
    description: "Autoroutes et routes principales : des lignes qui portent un numéro et une classe.",
    nb: region.routes.filter((r) => r.classe !== "secondaire").length,
    unite: "entités",
    champs: [
      { nom: "nom", type: "texte", exemple: "Autoroute Félix-Leclerc" },
      { nom: "numero", type: "texte", exemple: "40" },
      { nom: "classe", type: "texte", exemple: "autoroute" },
      { nom: "longueur_km", type: "réel", exemple: "…" },
    ],
    source: "OpenStreetMap",
  },
  {
    id: "lieux",
    nom: "Lieux habités",
    modele: "vectoriel",
    geometrie: "points",
    description: "Villes, arrondissements et villages : des points qui portent un nom.",
    nb: region.lieux.filter((l) => l.rang <= 3).length,
    unite: "entités",
    champs: [
      { nom: "nom", type: "texte", exemple: "Lévis" },
      { nom: "genre", type: "texte", exemple: "ville" },
      { nom: "population", type: "entier", exemple: "143 414" },
    ],
    source: "OpenStreetMap",
  },
  {
    id: "stations",
    nom: "Stations de niveau d’eau",
    modele: "vectoriel",
    geometrie: "points",
    description: "Les mesures de l’expérience 1 : des points qui portent une valeur, une date et une heure.",
    nb: stations.length,
    unite: "entités",
    champs: [
      { nom: "station", type: "texte", exemple: "Vieux-Québec" },
      { nom: "niveau_m", type: "réel", exemple: "4,38" },
      { nom: "date_heure", type: "date", exemple: "2024-05-14 07:30" },
      { nom: "rive", type: "texte", exemple: "nord" },
    ],
    source: "Valeurs d’exemple",
  },
];
export const COUCHE = Object.fromEntries(COUCHES.map((c) => [c.id, c])) as Record<CoucheId, Couche>;

export const GENRE_LIEU: Record<string, string> = { state_capital: "capitale", city: "ville", town: "municipalité", village: "village", suburb: "arrondissement ou quartier" };

/** Ligne de la table d’attributs d’une station. */
export const ligneStation = (s: Station) => ({ station: s.nom, niveau_m: nb(s.niveau, 2), date_heure: "2024-05-14 07:30", rive: s.rive });

export const NOTIONS_COUCHES = {
  vectoriel: "Mode vectoriel : des points, des lignes et des polygones décrits par leurs sommets, chacun relié à une ligne d’une table d’attributs.",
  matriciel: "Mode matriciel : une grille régulière de cellules ; chaque cellule porte une seule valeur.",
  superposition: "Les couches se superposent parce qu’elles partagent le même système de référence. C’est ce qui permet de les interroger ensemble.",
};
