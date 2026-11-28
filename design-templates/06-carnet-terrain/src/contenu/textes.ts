/**
 * Textes et valeurs du SCÉNARIO D’EXEMPLE, tels que le design « Carnet de terrain » les met en
 * page : noms de lieux, remarques au crayon rouge, en-têtes et valeurs de la ligne de relevé,
 * champs du fichier stations.csv, têtes d’échelle des croquis, positions placées à la main.
 *
 * Tout ce qui est ici appartient au module « Les données à référence spatiale » (région de
 * Québec, station Vieux-Québec, niveau d’eau de 4,38 m, NAD83 / NAD27 / MTM 7). Pour un autre
 * scénario, on réécrit ce fichier avec content.ts et donnees/ ; le design (src/design/) n’a pas
 * à changer tant que la forme des exportations est respectée.
 *
 * Le vocabulaire propre à l’appareil du carnet (« STATION · DATE · LECTURE · REMARQUES »,
 * « CROQUIS », « Noter la suite », « Gommer », « calque », « croquis » / « numérisé »…) reste
 * dans le design : voir README.md, « Libellés propres au design ».
 *
 * Typographie : apostrophe typographique (’) partout. Dans l’écriture au crayon, espace
 * insécable (INSEC, U+00A0) devant « : » et espace fine insécable (FINE, U+202F) devant « ? » ;
 * elles sont écrites en échappement pour rester visibles à la relecture. Les chaînes sans
 * INSEC ni FINE ont des espaces ordinaires : c’est voulu (frappe, imprimé, libellés courts) et
 * c’est ce que le design affiche aujourd’hui.
 *
 * Unités : les positions géographiques sont en mètres dans le plan (UTM 19N NAD83, voir
 * moteur/geo.ts) ; les décalages d’étiquettes sont en unités du viewBox d’une page (500 × 667).
 *
 * Morceaux : une légende de croquis (texte SVG) faite d’un texte fixe et de valeurs est donnée
 * en tableau de morceaux (type Morceaux). Le design rend chaque morceau comme un nœud de texte
 * distinct, exactement comme à l’origine : Chrome met en forme le texte SVG nœud par nœud, et
 * fusionner les morceaux en une seule chaîne déplace quelques pixels.
 */
import { AMBIGUITE_GEO, MESURE, degres, distanceLisible, nb, type CoucheId, type LectureId, type NumExperience } from "./content";
import { stations, stationVQ } from "../moteur/geo";

const INSEC = " "; // espace insécable
const FINE = " "; // espace fine insécable

/** Ancrage SVG d’une étiquette. */
export type Ancre = "start" | "middle" | "end";
/** Décalage d’une étiquette par rapport à son point (unités de page) et son ancrage. */
export type DecalageEtiquette = [dx: number, dy: number, ancre: Ancre];
/** Un point du plan (E, N), en mètres. */
export type PointPlan = [E: number, N: number];
/** Légende SVG en morceaux : chaque élément devient un nœud de texte (voir l’en-tête). */
export type Morceaux = (string | number)[];

// ═════════════════════════════════════════════ commun aux trois doubles pages

/** Onglets d’index sur la tranche du livre : chiffre romain et titre court de chaque double page. */
export const ONGLETS: { n: NumExperience; chiffre: string; court: string }[] = [
  { n: 1, chiffre: "I", court: "La valeur" },
  { n: 2, chiffre: "II", court: "Les systèmes" },
  { n: 3, chiffre: "III", court: "Les couches" },
];

/** Nom du cours d’eau, écrit à la main sur les croquis des trois doubles pages. */
export const NOM_FLEUVE = "fleuve Saint-Laurent";

/** Nom de station abrégé pour les légendes et la table d’attributs : « Saint-François (île d’Orléans) » → « St-François (Î.O.) ». */
export const nomCourt = (nom: string) => nom.replace(/ \(île d.Orléans\)/, " (Î.O.)").replace("Saint-", "St-");

// ═════════════════════════════════════════════ EXPÉRIENCE I — la valeur (folios 1 et 2)

// ───────────── page de droite : trois croquis successifs

/** Tête imprimée de la page de droite : l’échelle du croquis qui domine (étapes 1 à 3, 4 à 6, 7). */
export const TETES_1 = {
  echelle: "CROQUIS · 4 CARREAUX = 1 m",
  port: "CROQUIS · 1 CARREAU = 25 m",
  fleuve: "CROQUIS · 1 CARREAU = 2 km",
};

/** Heure de la lecture en heures décimales (7 h 30) : le point posé sur la courbe de marée. */
export const HEURE_LECTURE = 7.5;

/** Croquis 1 — l’échelle limnimétrique et la courbe de marée (étapes 1 à 3). */
export const ECHELLE_1 = {
  /** Unité écrite au-dessus des graduations de l’échelle. */
  unite: "(m)",
  /** La lecture, écrite au bout de la flèche (étape 1) puis le long de la cote (étape 2). */
  lecture: [MESURE.valeurTexte, " m"] as Morceaux,
  /** Niveau de référence des hauteurs d’eau, sous le trait tireté. */
  zero: "zéro des cartes",
  /** Étiquette de la surface de l’eau (crayon bleu). */
  niveau: "niveau d’eau",
  /** Graduations de l’axe du temps, aux abscisses 0, 12 et 24 h. */
  heures: ["0 h", "12 h", "24 h"],
  /** Titre de la courbe de marée. */
  titreMaree: [MESURE.date, " — marée à Québec"] as Morceaux,
};

/** Croquis 2 — le port, autour de la station (étapes 4 à 6). */
export const PORT_1 = {
  /** Centre du cadre : décalage (m) depuis la station. */
  centre: { dx: 105, dy: 70 },
  /** Largeur du cadre (m) : 850 m sur 34 carreaux, soit 25 m par carreau. */
  largeur: 850,
  /** Nom du lieu, en haut à gauche (décalage depuis le coin supérieur gauche du cadre). */
  lieu: { texte: "Vieux-Québec", x: 40, y: 30 },
  /** Nom du fleuve, le long de la rive (retrait depuis le coin inférieur droit ; rotation en degrés). */
  fleuve: { texte: NOM_FLEUVE, droite: 104, bas: 24, angle: -62 },
  /** Étape 4, au crayon rouge : un toponyme ne situe pas le point. */
  parIci: `station${INSEC}: par ici${FINE}?`,
  /** Étape 5, au crayon rouge : la même latitude et la même longitude, lues en NAD27. */
  ouIci: `ou ici${FINE}?`,
  /** Étape 5, au crayon rouge, au-dessus de la case de référence. */
  quelSysteme: `NAD83 ou NAD27${FINE}? selon quel système${FINE}?`,
  /** Étape 6 : la case de référence, encadrée au crayon. */
  reference: "Réf. : NAD83 (SCRS) · EPSG:4617",
};

/** Croquis 3 — le fleuve et ses stations (étape 7). */
export const FLEUVE_1 = {
  /** Généralisation : un bras plus étroit que `gorge` (m) est coupé (deux passes). */
  gorge: 620,
  /** Généralisation : les îles de moins de `aireIleMin` (m²) sont omises. */
  aireIleMin: 2.5e6,
  /** Flèche du flot (la marée remonte) : d’aval, au nord-est, vers l’amont, au sud-ouest. */
  flot: { de: [352500, 5197000] as PointPlan, vers: [341500, 5190300] as PointPlan },
  /** Légende sous le cadre, avant la liste des niveaux. */
  legende: ["Le fleuve à ", MESURE.heure, ` — niveaux en m, d’aval en amont${INSEC}:`] as Morceaux,
  /** Dernière ligne de la liste, au crayon bleu. */
  maree: "↙ la marée remonte",
};

/** Croquis 3 : décalage de l’étiquette de niveau de chaque station (par identifiant de donnees/stations.json). */
export const ETIQ_FLEUVE_1: Record<string, DecalageEtiquette> = {
  neuville: [2, -12, "start"],
  "saint-nicolas": [10, 20, "middle"],
  "vieux-quebec": [-11, -9, "end"],
  lauzon: [12, 17, "start"],
  "saint-francois": [-12, 4, "end"],
};

/** Légendes à la main sous les croquis reportés en petit au pied de la page. */
export const REPORTS_1: { echelle: Morceaux; port: Morceaux } = {
  echelle: [MESURE.valeurTexte, " m au-dessus du zéro, à ", MESURE.heure],
  port: [MESURE.station, " · NAD83 (SCRS)"],
};

// ───────────── page de gauche : la ligne de relevé

/** Une case du relevé : un en-tête (ligne du haut) et une valeur (ligne du bas). */
export interface CaseReleve {
  cle: string;
  /** Bande de deux lignes de réglure : 0, 1 ou 2. */
  bande: number;
  /** Première des deux colonnes imprimées occupées : 1, 3 ou 5. */
  col: number;
  entete: string;
  valeur: string;
  /** Étape à laquelle l’en-tête, puis la valeur, sont notés (0 = déjà écrit). */
  eEntete: number;
  eValeur: number;
}
/** Les neuf cases de la ligne de relevé ; seule la lecture est écrite au départ. */
export const CASES_RELEVE: CaseReleve[] = [
  { cle: "lecture", bande: 0, col: 1, entete: "Niveau d’eau", valeur: MESURE.valeurTexte, eEntete: 2, eValeur: 0 },
  { cle: "unite", bande: 0, col: 3, entete: "Unité", valeur: MESURE.unite, eEntete: 1, eValeur: 1 },
  { cle: "zero", bande: 0, col: 5, entete: "Mesuré depuis", valeur: "zéro des cartes", eEntete: 2, eValeur: 2 },
  { cle: "date", bande: 1, col: 1, entete: "Date", valeur: MESURE.date, eEntete: 3, eValeur: 3 },
  { cle: "heure", bande: 1, col: 3, entete: "Heure", valeur: `${MESURE.heure} ${MESURE.fuseau}`, eEntete: 3, eValeur: 3 },
  { cle: "station", bande: 1, col: 5, entete: "Station", valeur: MESURE.station, eEntete: 4, eValeur: 4 },
  { cle: "lat", bande: 2, col: 1, entete: "Latitude", valeur: degres(MESURE.lat, "lat"), eEntete: 5, eValeur: 5 },
  { cle: "lon", bande: 2, col: 3, entete: "Longitude", valeur: degres(MESURE.lon, "lon"), eEntete: 5, eValeur: 5 },
  { cle: "scr", bande: 2, col: 5, entete: "Syst. de référence", valeur: "NAD83 (SCRS)", eEntete: 6, eValeur: 6 },
];

/**
 * La transcription : ce qui est noté au crayon est saisi au clavier. La frappe n’est pas une
 * copie : le point remplace la virgule, la date et l’heure fusionnent en ISO 8601, le signe
 * remplace « O », l’unité passe dans le nom du champ — et une case restée vide devient NULL.
 */
export const SAISI = {
  niveau: MESURE.valeur.toFixed(2),
  date: MESURE.dateISO.replace(/:00(?=[+-])/, ""),
  lat: MESURE.lat.toFixed(5),
  lon: MESURE.lon.toFixed(5),
  scr: `EPSG:${MESURE.scr.epsg}`,
};
/** Rang de la station mise en scène dans le fichier (ordre de donnees/stations.json). */
const RANG_FICHIER = stations.findIndex((s) => s.id === stationVQ.id) + 1;

/** Le bordereau de saisie : en-tête, étiquette accessible et état de l’enregistrement. */
export const SAISIE_1 = {
  tete: "SAISIE → stations.csv",
  etiquette: "Transcription : la ligne du carnet, saisie dans le fichier stations.csv",
  complet: "enregistrement complet",
  /** Nombre de champs encore NULL (sur les six de l’enregistrement). */
  nuls: (k: number) => `${k} champ${k > 1 ? "s" : ""} NULL sur 6`,
};

/** L’enregistrement à l’étape n : deux colonnes de trois champs ; `null` = case restée vide. */
export function enregistrement(n: number): { nom: string; valeur: string | null }[][] {
  return [
    [
      { nom: "station", valeur: n >= 4 ? MESURE.station : null },
      { nom: "date_heure", valeur: n >= 3 ? SAISI.date : null },
      { nom: n >= 2 ? "niveau_m" : n === 1 ? "?_m" : "?", valeur: SAISI.niveau },
    ],
    [
      { nom: "lat", valeur: n >= 5 ? SAISI.lat : null },
      { nom: "lon", valeur: n >= 5 ? SAISI.lon : null },
      { nom: "scr", valeur: n >= 6 ? SAISI.scr : null },
    ],
  ];
}

/** Ce que la frappe a changé à l’étape n (0 à 7), sous le bordereau. */
export const noteSaisie = (n: number): string =>
  [
    `${MESURE.valeurTexte} → ${SAISI.niveau} : point décimal ; champ sans nom`,
    `« ${MESURE.unite} » → ?_m : l’unité passe dans le nom du champ`,
    `« Niveau d’eau » → niveau_m : ni espace ni accent`,
    `${MESURE.date}, ${MESURE.heure} ${MESURE.fuseau} → ISO 8601, décalage UTC compris`,
    `un nom de lieu ne suffit pas : lat, lon et scr restent NULL`,
    `${degres(MESURE.lon, "lon")} → ${SAISI.lon} ; scr NULL : position à ${distanceLisible(AMBIGUITE_GEO.ecart)} près`,
    `NAD83 (SCRS) → ${SAISI.scr} : l’enregistrement est complet`,
    `ligne ${RANG_FICHIER} sur ${stations.length} du fichier : prête pour l’analyse`,
  ][n];

/** Conclusion au crayon rouge, après « RELEVÉ COMPLET ». */
export const CONCLUSION_1 = "une donnée à référence spatiale.";

// ═════════════════════════════════════════════ EXPÉRIENCE II — les systèmes (folios 3 et 4)

// ───────────── page de droite : le croquis du Vieux-Port

/** Tête imprimée de la page de droite. */
export const TETE_2 = "CROQUIS · 1 CARREAU = 25 m";

/** Cadre du croquis : centre (décalage en m depuis la station), largeur (m), seuil des bâtiments dessinés (m²). */
export const CADRE_2 = {
  centre: { dx: 60, dy: 150 },
  /** 1 000 m sur 40 carreaux : 25 m par carreau. */
  largeur: 1000,
  aireBatimentMin: 420,
};

/** Un repère nommé du croquis : position dans le plan et décalage de son étiquette. */
export interface Repere {
  nom: string;
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  ancre?: Ancre;
}
/** Repères nommés du croquis du Vieux-Port (positions : OpenStreetMap). */
export const REPERES_2: Repere[] = [
  { nom: "Château Frontenac", x: 331773, y: 5186557, dy: -8, ancre: "middle" },
  { nom: "pl. de Paris", x: 332022, y: 5186747, dx: -12, dy: -3, ancre: "end" },
  { nom: "traverse", x: 331988, y: 5186644, dx: -12, dy: 4, ancre: "end" },
  { nom: "pl. des Canotiers", x: 332099, y: 5186891, dx: -10, ancre: "end" },
  { nom: "Garde côtière", x: 331944, y: 5186480, dx: -6, dy: 4, ancre: "end" },
];

/** Lettrage du croquis du Vieux-Port. */
export const CROQUIS_2 = {
  /** Nom du fleuve, le long de la rive (retrait depuis le coin inférieur droit du cadre ; rotation en degrés). */
  fleuve: { texte: NOM_FLEUVE, droite: 62, bas: 22, angle: -76 },
  /** Nom du relief, en bas à gauche (décalage depuis le bord gauche, retrait depuis le bas du cadre). */
  cap: { texte: "cap Diamant", x: 16, bas: 58 },
  /** Titre, à droite de l’échelle graphique. */
  titre: "Vieux-Port de Québec — croquis",
  /** Échelle graphique : deux intervalles de `pas` mètres. */
  echelle: { pas: 100, etiquettes: [0, 100, 200], unite: " m" },
  /** Étiquette accessible du croquis. */
  etiquette: (ecart: string) => `Croquis du Vieux-Port de Québec. Les mêmes coordonnées, lues en NAD83 et en NAD27, tombent à ${ecart} l’une de l’autre.`,
  /** Lecture n° 3 (MTM 7) : elle sort du croquis. */
  horsCroquis: (ecart: string): Morceaux => ["3 : à ", ecart, " →"],
};

// ───────────── page de gauche : le tableau des lectures

/** Le tableau : mêmes chiffres, plusieurs systèmes. */
export const TABLE_2 = {
  etiquette: "Relevé : les mêmes coordonnées lues dans plusieurs systèmes",
  /** En-têtes de colonnes (la colonne « n° » est celle du carnet). */
  entetes: { E: "E (m)", N: "N (m)", scr: "Système de référence", ecart: "Écart", tombe: "Tombe" },
  /** Système écrit sur chaque ligne au crayon (lectures A, B, C de content.ts). */
  scr: { A: "UTM 19N · NAD83", B: "UTM 19N · NAD27", C: "MTM 7 · NAD83" } as Record<LectureId, string>,
  /** Ligne « 1 bis », le résultat du calcul : le système désigné par son code. */
  scrCalcul: (epsg: number) => `EPSG:${epsg} · NAD27`,
  /** Colonne « Tombe » : où tombe la croix à l’échelle du port. */
  milieu: { eau: "eau", terre: "terre" },
  horsPage: "hors page",
  memeLieu: "= n° 1",
};

/** Notes sous le tableau, une par ligne, quand la croix n° 1 a été déplacée. */
export const NOTES_2 = {
  milieu: { eau: "dans le fleuve", terre: "sur la terre ferme", hors: "hors du croquis" },
  deplacee: (milieu: string) => `Croix déplacée : ${milieu}.`,
  ailleurs: (ecart: string, direction: string, milieu: string) => `À ${ecart} de là, vers le ${direction} : ${milieu}.`,
  /** Ligne « 1 bis » : le calcul (grille NTv2), écarts en mètres. */
  calcul: (dE: number, dN: number) => `Calculé (grille NTv2)${INSEC}: même lieu que le n°${INSEC}1, autres chiffres — ${nb(dE)} m en E, ${nb(dN)} m en N.`,
};

/** Tampon de la notion en jeu, selon le dernier bouton actionné. */
export const TAMPONS_2 = {
  referentiel: "Référentiel géodésique (datum)",
  projection: "Projection cartographique",
  sig: "Reprojeter n’est pas assigner",
};

/** Boutons propres au scénario (« Replacer » est un libellé du design). */
export const BOUTONS_2 = {
  mtm: "Lire en MTM 7",
  convertir: "Convertir en NAD27",
  /** Étiquette accessible du bouton « Replacer ». */
  replacer: "Replacer la croix n° 1 sur la station",
};

// ═════════════════════════════════════════════ EXPÉRIENCE III — les couches (folios 5 et 6)

// ───────────── page de droite : feuille de base et calques

/** Croix de calage : quatre intersections du quadrillage UTM 19N (NAD83), de coordonnées connues. N : nord, puis sud. */
export const CROIX_CALAGE = { E: [300000, 364000], N: [5210000, 5170000] };
/** Mention imprimée sous la feuille de base : les coordonnées des croix. */
export const LEGENDE_CROIX: Morceaux = ["CROIX : E ", nb(CROIX_CALAGE.E[0]), " / ", nb(CROIX_CALAGE.E[1]), " · N ", nb(CROIX_CALAGE.N[1]), " / ", nb(CROIX_CALAGE.N[0]), " · UTM 19N NAD83"];

/** Ruban de chaque calque : nom écrit dessus, position (abscisse de page) et inclinaison (degrés). */
export const RUBANS: Record<CoucheId, { nom: string; x: number; angle: number }> = {
  relief: { nom: "relief", x: 52, angle: -2.2 },
  eau: { nom: "hydrographie", x: 143, angle: 1.4 },
  routes: { nom: "routes", x: 240, angle: -1 },
  lieux: { nom: "lieux habités", x: 334, angle: 2 },
  stations: { nom: "stations", x: 432, angle: -1.6 },
};

/** Calque des stations : décalage de l’étiquette de niveau de chaque station. */
export const ETIQ_STATIONS_3: Record<string, DecalageEtiquette> = {
  neuville: [0, -10, "middle"],
  "saint-nicolas": [3, 20, "middle"],
  "vieux-quebec": [-9, -7, "end"],
  lauzon: [10, 14, "start"],
  "saint-francois": [-10, 3, "end"],
};

/** Calque des routes : numéros écrits sur le tracé (valeurs du champ `ref` des routes). */
export const NUMEROS_ROUTES = ["20", "40", "73"];

/** Calque du relief : courbes dessinées (équidistance, m), courbes cotées, et bornes des cinq classes d’altitude de la grille numérisée. */
export const RELIEF_3 = {
  equidistance: 100,
  cotees: [200, 400],
  /** Bornes supérieures (m) des classes 0 à 4 ; au-delà, classe 5. */
  classes: [8, 100, 200, 350, 500],
};

/** Calque de l’hydrographie : nom du fleuve, position (plan) et rotation (degrés). */
export const FLEUVE_3 = { texte: NOM_FLEUVE, E: 346500, N: 5193300, angle: -27 };

/** Détail matriciel, au pied de la page : légende (taille de cellule en m). */
export const detailMatrice = (pas: number): Morceaux => ["Calque 1 de près : une altitude (m) par cellule de ", pas, " m"];

/** Loupe sur la croix de calage : état calé, ou décalage du calque des stations. */
export const LOUPE_3 = {
  cale: "calques calés : écart 0 m",
  decale: (ecart: string) => `stations décalées de ${ecart}`,
};

/** Échelle graphique de la feuille de base : deux intervalles de `pas` mètres. */
export const ECHELLE_3 = { pas: 10000, etiquettes: [0, 10, 20], unite: " km" };

/** Sources, imprimées au pied de la page de droite. */
export const SOURCES_3 = "FOND : © LES CONTRIBUTEURS D’OPENSTREETMAP · RELIEF : RNCAN, SRTM · NIVEAUX : EXEMPLE";

/** Étiquette accessible d’un triangle de station (niveau déjà formaté). */
export const etiquetteStation = (nom: string, niveau: string) => `Station ${nom} : niveau ${niveau} m`;

// ───────────── page de gauche : inventaire, attributs, calage

/** Nom d’un calque dans l’inventaire, quand il diffère de `Couche.nom` (content.ts). */
export const NOMS_INVENTAIRE: Partial<Record<CoucheId, string>> = { stations: "Stations" };

/** Systèmes dans lesquels le calque des stations peut avoir été dessiné (lectures A, B, C). */
export const NOMS_CALAGE: Record<Extract<LectureId, "A" | "B" | "C">, string> = { A: "NAD83 — calé", B: "NAD27", C: "MTM 7" };
/** Consigne imprimée au-dessus des boutons radio du calage. */
export const CONSIGNE_CALAGE_3 = "Calque des stations dessiné en :";

/** Tampon de la notion en jeu. */
export const TAMPONS_3 = {
  superposition: "Superposition : un même système",
  croquis: "Croquis — à numériser",
  mode: (modele: string, geometrie: string) => `Mode ${modele} — ${geometrie}`,
};
/** Remarque au crayon rouge tant que le calque choisi n’est qu’un croquis. */
export const REMARQUE_CROQUIS_3 = "Un croquis n’est pas encore une donnée. Numériser, c’est relever chaque sommet du tracé et le rattacher aux croix de calage, dont les coordonnées sont connues.";

/** Table d’attributs de la station touchée : en-têtes (noms de champs) et invite. */
export const ATTRIBUTS_3 = {
  etiquette: "Attributs de la station touchée",
  champs: { station: "station", niveau: "niveau_m", date: "date_heure", rive: "rive" },
  invite: "(touchez un triangle sur le calque des stations)",
};
