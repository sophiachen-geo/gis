/**
 * Chapitre 6 — Ce que contient une donnée à référence spatiale.
 *
 * Tout le texte pédagogique du chapitre et les scénarios de ses trois figures. Les valeurs du
 * site (positions, hauteur de l’érable A, SRC, origine MTM 7) viennent de site.ts ; les
 * compléments propres au chapitre (couronnes de B et C, année de construction, qualité,
 * usages) sont FICTIFS et signalés comme tels. Les nombres calculés le sont par les modules
 * purs de figures/ch06 (modele.ts, formats.ts).
 */
import type { Bloc, Chapitre, Terme } from "../../../plateforme/types";
import type { DonneesAnatomie, DonneesFormats, DonneesRepresentations, FicheRepresentation } from "../figures/ch06/types";
import type { Scene } from "../figures/ch06/modele";
import type { Contexte } from "../figures/ch06/formats";
import { octetsInt32 } from "../figures/ch06/formats";
import { versGeographique } from "../figures/ch06/modele";
import { SCR } from "../../../core/geodesy";
import { sommetsRect } from "../../../geometrie/plan";
import { nb } from "../../../plateforme/format";
import { officielle as o } from "./definitions-officielles.ts";
import { ARBRES, ERABLE, ECOLE, BATIMENT_ECOLE, ALLEE, TERRAIN, ORIGINE_MTM7, IDENTIFIANTS } from "./site";

// ───────────────────────────────────────────── le scénario (fictif, sauf les SRC)

const EPSG = 2949;
const NOM_SRC = "NAD83 (SCRS) / MTM fuseau 7";

/** Les trois arbres : positions et hauteurs du site ; couronnes de B et C, DHP, dates de B et C : fictifs. */
const ARBRES_CH06 = [
  { ...ARBRES[0], nom: "Érable A", essence: ERABLE.nomCommun, nomLatin: ERABLE.nomLatin, dhp: ERABLE.diametreHauteurPoitrine, rayon: ERABLE.rayonCouronne, base: 4, phase: 0.6, date: ERABLE.dateMesure, temps: `Date de l’observation : la hauteur de ${ERABLE.hauteur} m est vraie à cette date, pas forcément aujourd’hui.` },
  { ...ARBRES[1], nom: "Érable B", essence: "érable à sucre", nomLatin: "Acer saccharum", dhp: 0.41, rayon: 4, base: 4.5, phase: 2.1, date: "2024-09-17", temps: `Date de l’observation : la hauteur de ${ARBRES[1].hauteur} m est vraie à cette date, pas forcément aujourd’hui.` },
  { ...ARBRES[2], nom: "Chêne C", essence: "chêne rouge", nomLatin: "Quercus rubra", dhp: 0.28, rayon: 3, base: 2, phase: 4, date: "2024-09-18", temps: "Mesuré le lendemain des érables : la date de mesure est propre à chaque entité, alors que la période du levé vaut pour tout le jeu." },
];
const ANNEE_CONSTRUCTION = 1967;
const HAUTEUR_ECOLE = 8;

const SCENE: Scene = {
  arbres: ARBRES_CH06.map((a) => ({ id: a.id, position: a.position, hauteur: a.hauteur, baseCouronne: a.base, rayonCouronne: a.rayon, dhp: a.dhp, phase: a.phase })),
  batiment: { emprise: ECOLE, hauteur: HAUTEUR_ECOLE },
  sol: { altitude: ERABLE.altitudeSol, origine: ERABLE.position, penteX: 0.02, penteY: 0.03 },
  fenetre: { xmin: 34, xmax: 78, ymin: 24, ymax: 72 },
  graine: 6,
};

// ───────────────────────────────────────────── fig. 6.1 — anatomie

const QUALITE: DonneesAnatomie["jeu"]["qualite"] = [
  {
    cle: "position",
    nom: "Exactitude de position",
    portee: "jeu",
    porteeTexte: "jeu entier",
    valeur: 0.5,
    unite: "m",
    sens: "auPlus",
    valeurTexte: "± 0,5 m (95 % des positions)",
    signification: "Une position peut s’écarter d’un demi-mètre de la réalité : assez pour une distance arbre–bâtiment au mètre près, pas pour implanter un ouvrage.",
  },
  {
    cle: "hauteur",
    nom: "Exactitude des hauteurs",
    portee: "arbres",
    porteeTexte: "couche arbres",
    valeur: 1,
    unite: "m",
    sens: "auPlus",
    valeurTexte: "± 1 m (clinomètre)",
    signification: "Une hauteur de 12 m signifie entre 11 et 13 m : une conclusion qui dépend d’un écart de moins d’un mètre est fragile.",
  },
  {
    cle: "actualite",
    nom: "Actualité",
    portee: "jeu",
    porteeTexte: "jeu entier",
    date: "2024-09-18",
    unite: "ans",
    sens: "auPlus",
    valeurTexte: "levé des 17 et 18 septembre 2024",
    signification: "Les arbres grandissent, perdent des branches, sont élagués : leurs hauteurs vieillissent bien plus vite que l’emprise du bâtiment.",
  },
  {
    cle: "completude",
    nom: "Complétude",
    portee: "arbres",
    porteeTexte: "couche arbres",
    valeur: 100,
    unite: "%",
    sens: "auMoins",
    valeurTexte: "3 arbres sur 3 de DHP ≥ 10 cm (contrôle de terrain)",
    signification: "Tous les arbres visés par la spécification sont présents. Les arbustes n’ont jamais été visés : leur absence n’est pas une omission.",
  },
];

export const ANATOMIE: DonneesAnatomie = {
  jeu: {
    fichier: "cour_ecole.gpkg",
    titre: "Inventaire des arbres et des aménagements de la cour",
    epsg: EPSG,
    nomSRC: NOM_SRC,
    origine: ORIGINE_MTM7,
    terrain: TERRAIN,
    metadonnees: [
      { cle: "producteur", libelle: "Producteur", valeur: "Équipe de géomatique du centre de services scolaire (fictive)" },
      { cle: "periode", libelle: "Période du levé", valeur: "17 et 18 septembre 2024" },
      { cle: "src", libelle: "Système de référence", valeur: `${NOM_SRC} · EPSG:${EPSG} ; altitudes CGVD2013`, aussi: "reference" },
      { cle: "methode", libelle: "Méthode", valeur: "Positions au récepteur GNSS avec corrections en temps réel ; hauteurs au clinomètre, à 20 m du tronc" },
      { cle: "genealogie", libelle: "Généalogie", valeur: `Levé de terrain original ; emprise du bâtiment reprise du plan d’implantation de ${ANNEE_CONSTRUCTION}, contrôlée sur place` },
      { cle: "licence", libelle: "Licence", valeur: "CC BY 4.0 (scénario fictif)" },
    ],
    couches: [
      {
        id: "arbres",
        nom: "arbres",
        champs: [
          { nom: "id", composante: "attributs" },
          { nom: "essence", composante: "attributs" },
          { nom: "nom_latin", composante: "attributs" },
          { nom: "hauteur_m", composante: "attributs", num: true, unite: "m" },
          { nom: "dhp_m", composante: "attributs", num: true, unite: "m" },
          { nom: "rayon_couronne_m", composante: "attributs", num: true, unite: "m" },
          { nom: "date_mesure", composante: "temps" },
        ],
      },
      {
        id: "batiments",
        nom: "batiments",
        champs: [
          { nom: "id", composante: "attributs" },
          { nom: "nom", composante: "attributs" },
          { nom: "usage", composante: "attributs" },
          { nom: "etages", composante: "attributs", num: true },
          { nom: "annee_construction", composante: "temps", num: true },
        ],
      },
      {
        id: "allees",
        nom: "allees",
        champs: [
          { nom: "nom", composante: "attributs" },
          { nom: "revetement", composante: "attributs" },
          { nom: "largeur_m", composante: "attributs", num: true, unite: "m" },
        ],
      },
    ],
    entites: [
      ...ARBRES_CH06.map((a, i) => ({
        cle: `arbre-${a.id}`,
        couche: "arbres",
        fid: i + 1,
        nom: a.nom,
        geometrie: { type: "Point" as const, sommets: [a.position] as [typeof a.position] },
        valeurs: { id: a.id, essence: a.essence, nom_latin: a.nomLatin, hauteur_m: a.hauteur, dhp_m: a.dhp, rayon_couronne_m: a.rayon, date_mesure: a.date },
        temps: a.temps,
      })),
      {
        cle: "batiment-B-1",
        couche: "batiments",
        fid: 1,
        nom: BATIMENT_ECOLE.nom,
        geometrie: { type: "Polygon", sommets: sommetsRect(ECOLE) },
        valeurs: { id: BATIMENT_ECOLE.id, nom: BATIMENT_ECOLE.nom, usage: BATIMENT_ECOLE.usage, etages: BATIMENT_ECOLE.etages, annee_construction: ANNEE_CONSTRUCTION },
        temps: "Année de construction : c’est le temps de l’objet (depuis quand il existe), et non celui de l’observation.",
      },
      {
        cle: "allee",
        couche: "allees",
        fid: 1,
        nom: "Allée des Érables",
        geometrie: { type: "LineString", sommets: ALLEE },
        valeurs: { nom: IDENTIFIANTS.allee, revetement: "asphalte", largeur_m: 2.5 },
        temps: "Aucune information temporelle propre à cette entité. Seule la période du levé, dans les métadonnées, la situe dans le temps.",
      },
    ],
    qualite: QUALITE,
    usages: [
      { cle: "inventaire", nom: "Inventaire des arbres de la cour", exigences: { position: 2, hauteur: 2, actualite: 5, completude: 100 } },
      { cle: "tri", nom: "Tri géométrique arbre–bâtiment (chapitre 8)", exigences: { position: 1, hauteur: 1, actualite: 3, completude: 100 } },
      { cle: "cloture", nom: "Implanter une clôture au centimètre près", exigences: { position: 0.05 } },
      { cle: "croissance", nom: "Suivre la croissance annuelle des arbres", exigences: { hauteur: 0.2, actualite: 1 } },
    ],
    usageInitial: "tri",
    dateUsage: "2026-09-15",
  },
  composantes: {
    reference: "Le cadre qui donne un sens aux coordonnées.",
    geometrie: "La forme et la position, en coordonnées.",
    attributs: "Ce que l’on sait de l’entité.",
    temps: "Quand l’observation a été faite, ou depuis quand l’objet existe.",
    metadonnees: "Les données sur le jeu de données.",
    qualite: "Ce que vaut le jeu, et pour quel usage.",
  },
  textes: {
    composantes: "Composantes",
    entites: "Entité",
    jeu: "Jeu de données",
    entite: "Entité",
    resumeJeu: "3 couches · 5 entités · données fictives",
    srcDeclare: "SRC déclaré pour le jeu",
    repereLocal: "Repère local du plan",
    conversion: "x = E − {E} ; y = N − {N}",
    geographiques: "Latitude, longitude NAD83 (SCRS)",
    calcule: "calculé",
    horsEntite: "Métadonnées et qualité ne sont pas des propriétés de cette entité : elles décrivent le jeu entier, en haut et en bas des crochets.",
    table: "Table d’attributs",
    qualite: "Qualité du jeu · valeurs fictives",
    usage: "Usage envisagé",
    dateUsage: "au moment de l’usage",
    suffit: "suffit",
    insuffisant: "ne suffit pas",
    sansExigence: "sans exigence",
    horsPortee: "ne porte pas sur cette entité",
    adequat: "Adéquat pour cet usage",
    nonAdequat: "Pas adéquat pour cet usage",
    origine: "borne B-0",
  },
  selection: "arbre-A",
  champsPresentation: ["essence", "hauteur_m", "dhp_m"],
  resumePresentation: {
    meta: `Producteur, période du levé (17 et 18 septembre 2024), SRC (EPSG:${EPSG}), méthode, licence, généalogie : une seule fois, pour les cinq entités.`,
    qualite: `Position ± ${nb(QUALITE[0].valeur!, 1)} m · hauteurs ± ${nb(QUALITE[1].valeur!)} m · levé de 2024 · 3 arbres sur 3 : la qualité du jeu entier, et ce à quoi il peut servir.`,
    srcJeu: "(déclaré pour le jeu)",
    aucunTemps: "aucune information temporelle",
  },
};

// ───────────────────────────────────────────── fig. 6.2 — représentations

const REPRESENTATIONS: FicheRepresentation[] = [
  {
    id: "point",
    nom: "Point",
    famille: "entite",
    implantation: "vectoriel · point",
    conserve: "L’identité de chaque arbre et la position de son tronc : on peut les compter et leur joindre des attributs.",
    omet: "L’étendue et la forme de la couronne, la variation de hauteur : un point n’a pas d’étendue.",
    usage: "Inventaire, gestion, requêtes attributaires, à toutes les échelles : du plan de la cour (1 : 500) à la carte municipale (1 : 20 000).",
    parametre: null,
    sansParametre: "Sans objet : un point n’a pas de résolution, seulement une exactitude de position.",
    niveaux: [],
    initial: 0,
    unite: "",
  },
  {
    id: "ligne",
    nom: "Ligne",
    famille: "entite",
    implantation: "vectoriel · ligne",
    conserve: "Le tracé au sol du pourtour de chaque couronne (la ligne d’égouttement) et sa longueur.",
    omet: "L’intérieur : une ligne, même fermée, n’a pas d’aire. Ni la hauteur, ni la forme entre deux sommets.",
    usage: "Délimiter une zone de protection des racines pendant des travaux (longueur de clôture) ; plan de chantier, 1 : 200 à 1 : 1 000.",
    parametre: "Sommets par couronne",
    niveaux: [6, 12, 24, 48],
    initial: 24,
    unite: "",
  },
  {
    id: "polygone",
    nom: "Polygone",
    famille: "entite",
    implantation: "vectoriel · zone",
    conserve: "L’étendue et la forme de la couronne projetée au sol, donc son aire.",
    omet: "La hauteur et la structure verticale ; les trouées dans la couronne ; la forme exacte entre deux sommets.",
    usage: "Aire de canopée, recouvrement avec d’autres zones (une cour, une parcelle) ; 1 : 500 à 1 : 5 000.",
    parametre: "Sommets par couronne",
    niveaux: [6, 12, 24, 48],
    initial: 24,
    unite: "",
  },
  {
    id: "maillage",
    nom: "Maillage 3D",
    famille: "entite",
    implantation: "vectoriel · volume",
    conserve: "La forme et le volume de chaque arbre en trois dimensions, y compris sous la couronne (le tronc).",
    omet: "Le détail réel des branches : la forme est schématique, faite de faces planes.",
    usage: "Maquette 3D, simulation d’ombre, jumeau numérique d’un site ; échelle de l’objet.",
    parametre: "Méridiens du maillage",
    niveaux: [6, 10, 16, 24],
    initial: 10,
    unite: "",
  },
  {
    id: "matrice",
    nom: "Matrice",
    famille: "champ",
    implantation: "matriciel · cellule",
    conserve: "Une valeur de hauteur partout, y compris là où il n’y a pas d’arbre (0 m) : c’est un champ continu.",
    omet: "Les limites des arbres : aucune cellule ne sait à quel arbre elle appartient. Tout détail plus petit qu’une cellule.",
    usage: "Carte de canopée, statistiques par zone, croisement avec d’autres grilles ; la taille des cellules fixe l’échelle d’usage.",
    parametre: "Taille des cellules",
    niveaux: [4, 2, 1, 0.5],
    initial: 2,
    unite: "m",
  },
  {
    id: "tin",
    nom: "Surface triangulée",
    famille: "champ",
    implantation: "TIN · triangle",
    conserve: "Une surface continue qui passe exactement par les sommets retenus : serrée là où la surface change, lâche là où elle est plane.",
    omet: "Ce qui est sous la surface (le tronc, le sol sous la couronne) : une seule altitude par position x, y.",
    usage: "Modèles de surface et de terrain, pente, visibilité, volumes ; la densité des sommets s’adapte au relief.",
    parametre: "Sommets du TIN",
    niveaux: [80, 160, 320, 640],
    initial: 320,
    unite: "",
  },
  {
    id: "nuage",
    nom: "Nuage de points",
    famille: "echantillon",
    implantation: "x, y, z · retour",
    conserve: "La structure 3D telle que mesurée : chaque retour a x, y, z, une intensité et une classe.",
    omet: "Toute surface et toute entité : entre deux points, il n’y a rien. Il faut interpoler pour obtenir une grille, segmenter pour obtenir un arbre.",
    usage: "Source pour produire modèles de terrain, de canopée et inventaires 3D ; structure de la végétation.",
    parametre: "Densité",
    niveaux: [0.5, 1, 2, 4],
    initial: 2,
    unite: "impulsions/m²",
  },
];

export const REPRESENTATIONS_DONNEES: DonneesRepresentations = {
  scene: SCENE,
  representations: REPRESENTATIONS,
  familles: { entite: "Entités discrètes", champ: "Champs continus", echantillon: "Échantillon de mesures" },
  gauche: "polygone",
  droite: "matrice",
  seuils: [2, 4, 7, 10],
  seuilCanopee: 2,
  textes: {
    comparer: "Comparer deux représentations",
    panneau: "Panneau",
    representation: "Représentation",
    conserve: "Conserve",
    omet: "Simplifie ou omet",
    usage: "Convient pour",
    mesures: "Calculé sur cette représentation",
    entites: "Entités",
    longueur: "Longueur des lignes d’égouttement",
    aire: "Aire de canopée",
    aireReference: "Aire des couronnes modélisées",
    aireGrille: "Aire des cellules ≥ 2 m",
    ecart: "écart",
    cellules: "Cellules",
    hauteurMax: "Hauteur maximale",
    retours: "Retours",
    classes: { "2": "sol (2)", "5": "végétation haute (5)", "6": "bâtiment (6)" },
    noeuds: "Sommets",
    triangles: "Triangles",
    faces: "Faces",
    volume: "Volume de la couronne A",
    volumeReference: "ellipsoïde modélisé",
    contourReel: "contour modélisé",
    contexte: "école (contexte)",
    legendeHauteur: "Hauteur de la végétation",
    vue3D: "Vue axonométrique, sans exagération verticale",
    vuePlan: "Vue en plan",
  },
};

// ───────────────────────────────────────────── fig. 6.3 — formats

const CONTEXTE: Contexte = {
  origine: ORIGINE_MTM7,
  epsg: EPSG,
  arbres: ARBRES_CH06.map((a) => ({ id: a.id, essence: a.essence, nomLatin: a.nomLatin, hauteur: a.hauteur, dhp: a.dhp, date: a.date, position: a.position })),
  batiment: ECOLE,
  allee: ALLEE,
  adresse: IDENTIFIANTS.adresse,
  lot: IDENTIFIANTS.lotCadastral,
  terrain: TERRAIN,
  altitudeSol: ERABLE.altitudeSol,
  heureGPX: "14:20:00Z",
  createurGPX: "Inventaire de la cour",
  scene: SCENE,
  geotiff: { x0: 44.5, y0: 54.5, taille: 1, nx: 12, ny: 12 },
  densiteLAS: 2,
};

const HEX_2949 = octetsInt32(EPSG).join(" ");
const GEO_A = versGeographique(ORIGINE_MTM7, ERABLE.position);
const MTM7 = SCR.MTM7_NAD83.projection!;

export const FORMATS: DonneesFormats = {
  contexte: CONTEXTE,
  initial: "csv",
  formats: [
    { id: "csv", onglet: "CSV", nom: "CSV · coordonnées", description: "Du texte en colonnes séparées par des virgules [ref:rfc-4180]. Le format ne connaît ni géométrie ni système de référence.", exemple: "csv", lectureNote: "Les nombres x et y sont lus tels quels. Rien, dans le fichier, ne dit qu’ils sont en MTM 7 : il faut le savoir par ailleurs." },
    { id: "csv-adresse", onglet: "CSV", nom: "CSV · adresse", description: "Le même format, la même table, mais la localisation passe par une adresse et un numéro de lot : un référencement indirect.", exemple: "csv-adresse", lectureNote: "Aucune coordonnée : l’adresse et le lot désignent le terrain entier, et l’arbre peut être n’importe où dedans." },
    { id: "geojson", onglet: "GeoJSON", nom: "GeoJSON", description: "Du texte JSON qui décrit des entités : une géométrie et des propriétés [ref:rfc-7946].", exemple: "geojson", lectureNote: "Longitude et latitude, arrondies à six décimales (environ 10 cm), reconverties en MTM 7." },
    { id: "gpkg", onglet: "GeoPackage", nom: "GeoPackage", description: "Une base de données SQLite : des tables d’entités, des grilles, et des tables qui déclarent le contenu et les SRC [ref:ogc-geopackage].", exemple: "gpkg", lectureNote: "Les deux nombres à virgule flottante de la géométrie, décodés octet par octet." },
    { id: "geotiff", onglet: "GeoTIFF", nom: "GeoTIFF", description: "Une image TIFF dont les pixels portent des valeurs, et des étiquettes qui la placent dans un SRC [ref:ogc-geotiff].", exemple: "geotiff", lectureNote: "Le centre de la cellule qui contient le tronc, calculé à partir du point d’ancrage et de la taille des pixels." },
    { id: "las", onglet: "LAS/LAZ", nom: "LAS (LAZ compressé)", description: "Un fichier binaire de points lidar : un en-tête, des enregistrements de longueur variable (dont le SRC), puis les points [ref:asprs-las]. Un fichier LAZ contient exactement la même chose, compressé sans perte.", exemple: "las", lectureNote: "Un nuage ne contient pas d’entité « érable A » : on lit ici le retour de végétation le plus proche du tronc." },
    { id: "gpx", onglet: "GPX", nom: "GPX", description: "Du XML produit par les récepteurs GNSS : points de passage, routes et traces, en latitude et longitude [ref:gpx-11].", exemple: "gpx", lectureNote: "Latitude et longitude à six décimales, reconverties en MTM 7." },
  ],
  annotations: {
    "csv-sep": { composantes: [], titre: "Séparateur", texte: "La virgule sépare les valeurs. Elle oblige à écrire les décimales avec un point et à mettre entre guillemets tout texte qui contient une virgule." },
    "csv-id": { composantes: ["attributs"], titre: "Identifiant", texte: "Distingue les entités. La première ligne, facultative, nomme les colonnes." },
    "csv-attr": { composantes: ["attributs"], titre: "Attributs", texte: "Essence, nom latin, hauteur, DHP : des valeurs propres à chaque arbre." },
    "csv-date": { composantes: ["temps"], titre: "Date de la mesure", texte: "Une information temporelle propre à chaque ligne. Le format n’impose rien : c’est une convention (AAAA-MM-JJ, ISO 8601)." },
    "csv-xy": { composantes: ["geometrie", "reference"], titre: "Coordonnées x, y", texte: "Pour le fichier, ce sont deux colonnes de nombres comme les autres. Leur SRC (EPSG:2949) n’est écrit nulle part : sans métadonnée, impossible de les placer." },
    "csv-adresse": { composantes: ["reference"], titre: "Adresse", texte: "Un identifiant géographique : il localise par l’intermédiaire d’un répertoire d’adresses, et désigne le terrain, pas l’arbre." },
    "csv-lot": { composantes: ["reference"], titre: "Numéro de lot", texte: "Un autre identifiant : le cadastre du Québec relie ce numéro à un polygone, le lot entier." },
    "gj-structure": { composantes: [], titre: "Structure", texte: "Une collection d’entités (FeatureCollection) ; chaque entité (Feature) a une géométrie et des propriétés." },
    "gj-id": { composantes: ["attributs"], titre: "Identifiant", texte: "Membre facultatif qui distingue l’entité." },
    "gj-geom": { composantes: ["geometrie"], titre: "Géométrie", texte: "Le type (Point, LineString, Polygon…) et les coordonnées des sommets." },
    "gj-coord": { composantes: ["geometrie", "reference"], titre: "Longitude, latitude", texte: "Dans cet ordre : longitude d’abord. La RFC 7946 ne prévoit pas de membre « crs » : les coordonnées sont toujours en degrés WGS 84. On écrit ici des coordonnées NAD83 (SCRS) comme approximation de WGS 84 : l’écart, de l’ordre du mètre, est sans conséquence à l’échelle de la cour. Une altitude CGVD2013 n’a pas sa place en troisième position : la RFC y attend une hauteur au-dessus de l’ellipsoïde." },
    "gj-props": { composantes: ["attributs"], titre: "Propriétés", texte: "Les attributs de l’entité, en paires nom–valeur." },
    "gj-date": { composantes: ["temps"], titre: "Date de la mesure", texte: "Une propriété comme une autre : le format ne connaît pas le temps, c’est la convention ISO 8601 qui le rend lisible." },
    "gpkg-srs": { composantes: ["reference", "metadonnees"], titre: "gpkg_spatial_ref_sys", texte: "La table des SRC du fichier : chaque SRC utilisé y est déclaré une fois, avec son code et sa définition." },
    "gpkg-wkt": { composantes: ["reference"], titre: "Définition du SRC", texte: `Le SRC écrit en WKT (well-known text) : référentiel, projection Mercator transverse, méridien central ${nb(MTM7.lon0, 1)}°, facteur d’échelle ${nb(MTM7.k0, 4)}, faux est ${nb(MTM7.E0)} m.` },
    "gpkg-srs-id-col": { composantes: ["reference"], titre: "srs_id", texte: "Le lien vers la table des SRC : chaque table de contenu dit dans quel SRC sont ses géométries." },
    "gpkg-contents": { composantes: ["metadonnees"], titre: "gpkg_contents", texte: "La table des matières du fichier : une ligne par table de données, avec son type, son emprise, son SRC et sa date de mise à jour. Ce sont des métadonnées." },
    "gpkg-table-nom": { composantes: ["metadonnees"], titre: "table_name", texte: "Le nom de chaque table de données que contient le fichier." },
    "gpkg-type": { composantes: ["metadonnees"], titre: "data_type", texte: "« features » pour des entités vectorielles ; « 2d-gridded-coverage » pour une grille de valeurs (extension de GeoPackage). Un seul format, deux modèles de représentation." },
    "gpkg-emprise": { composantes: ["metadonnees", "reference"], titre: "Emprise", texte: "Le rectangle qui contient toutes les données de la table, en coordonnées du SRC déclaré." },
    "gpkg-last-change": { composantes: ["metadonnees", "temps"], titre: "last_change", texte: "La date de mise à jour de la table : une information temporelle du jeu, pas de chaque arbre." },
    "gpkg-fid": { composantes: ["attributs"], titre: "fid", texte: "L’identifiant de l’entité dans sa table." },
    "gpkg-geom": { composantes: ["geometrie"], titre: "geom", texte: "La géométrie, stockée en binaire (BLOB) : on ne la lit pas comme du texte. Son décodage est détaillé plus bas." },
    "gpkg-attr": { composantes: ["attributs"], titre: "Attributs", texte: "Des colonnes ordinaires de la table, une valeur par entité." },
    "gpkg-date": { composantes: ["temps"], titre: "date_mesure", texte: "La date propre à chaque arbre, à comparer avec last_change, qui vaut pour la table." },
    "gpkg-magie": { composantes: [], titre: "47 50", texte: "Les codes ASCII de « G » et « P » : ces octets annoncent une géométrie GeoPackage." },
    "gpkg-drapeaux": { composantes: [], titre: "Version et drapeaux", texte: "Version 0 ; drapeaux 01 : octets écrits de poids faible en premier, pas d’enveloppe." },
    "gpkg-srs-id": { composantes: ["reference"], titre: HEX_2949, texte: `Le nombre ${EPSG} sur quatre octets, octet de poids faible en premier : chaque géométrie rappelle son SRC.` },
    "gpkg-wkb-type": { composantes: ["geometrie"], titre: "WKB : ordre et type", texte: "Début de la géométrie en WKB (well-known binary) : 01 = poids faible en premier ; 01 00 00 00 = type 1, un point." },
    "gpkg-x": { composantes: ["geometrie"], titre: "X (E)", texte: "L’abscisse E en MTM 7, nombre à virgule flottante sur huit octets." },
    "gpkg-y": { composantes: ["geometrie"], titre: "Y (N)", texte: "L’ordonnée N en MTM 7, sur huit octets." },
    "tif-dim": { composantes: ["geometrie"], titre: "Dimensions", texte: "Le nombre de colonnes et de rangées de la grille." },
    "tif-type": { composantes: ["attributs"], titre: "Type des valeurs", texte: "32 bits, SampleFormat 3 : chaque pixel porte un nombre à virgule flottante, une hauteur en mètres, et non une couleur." },
    "tif-echelle": { composantes: ["geometrie", "reference"], titre: "ModelPixelScaleTag", texte: "La taille d’un pixel sur le terrain, en unités du SRC : 1 m sur 1 m. C’est la résolution." },
    "tif-ancrage": { composantes: ["geometrie", "reference"], titre: "ModelTiepointTag", texte: "Le point d’ancrage : le pixel (0, 0, 0) de l’image correspond au point (E, N, 0) du terrain. Avec la taille du pixel, il place toute la grille." },
    "tif-modele": { composantes: ["reference"], titre: "GTModelTypeGeoKey", texte: "1 : un SRC projeté (coordonnées planes)." },
    "tif-pixel": { composantes: ["geometrie"], titre: "GTRasterTypeGeoKey", texte: "1 (PixelIsArea) : chaque pixel est une surface et l’ancrage désigne son coin, pas son centre." },
    "tif-src": { composantes: ["reference"], titre: "ProjectedCSTypeGeoKey", texte: `${EPSG} : le code EPSG de ${NOM_SRC}. La version 1.1 de GeoTIFF nomme cette clé ProjectedCRSGeoKey.` },
    "tif-unite": { composantes: ["reference"], titre: "ProjLinearUnitsGeoKey", texte: "9001 : le mètre, code EPSG de l’unité." },
    "tif-valeurs": { composantes: ["attributs", "geometrie"], titre: "Valeurs des pixels", texte: "La hauteur de la végétation, une valeur par cellule. La position d’une cellule n’est pas écrite : elle se déduit de sa colonne, de sa rangée et du géoréférencement." },
    "las-signature": { composantes: [], titre: "Signature et version", texte: "« LASF », version 1.4 : le lecteur sait comment décoder la suite." },
    "las-date": { composantes: ["metadonnees", "temps"], titre: "Date de création", texte: "Jour de l’année et année de création du fichier : une métadonnée, qui n’est pas forcément la date du vol." },
    "las-format": { composantes: ["metadonnees"], titre: "Format des enregistrements", texte: "Le format 6 fixe les champs de chaque point : x, y, z, intensité, retour, classe, temps GPS…" },
    "las-nombre": { composantes: ["metadonnees"], titre: "Nombre de points", texte: "Le nombre de retours enregistrés dans le fichier." },
    "las-echelle": { composantes: ["geometrie"], titre: "Facteurs d’échelle", texte: "Les coordonnées sont stockées en entiers : x = X × 0,01 + décalage. L’échelle fixe la finesse de l’écriture (1 cm), pas l’exactitude du levé." },
    "las-decalage": { composantes: ["geometrie", "reference"], titre: "Décalages", texte: "Ajoutés aux entiers pour retrouver E et N. Ici, ce sont les coordonnées MTM 7 de la borne B-0." },
    "las-emprise": { composantes: ["metadonnees"], titre: "Emprise", texte: "Les valeurs extrêmes de x, y et z du nuage, en mètres." },
    "las-src": { composantes: ["reference"], titre: "SRC", texte: "Déclaré dans un enregistrement de longueur variable (VLR), en WKT : MTM 7 pour x et y, CGVD2013 pour les altitudes z." },
    "las-xyz": { composantes: ["geometrie"], titre: "X, Y, Z", texte: "Trois entiers. Multipliés par l’échelle et augmentés du décalage, ils donnent E, N et l’altitude." },
    "las-decode": { composantes: ["geometrie", "reference"], titre: "Décodé (calculé)", texte: "Ces colonnes ne sont pas dans le fichier : c’est le lecteur qui les calcule, E = X × 0,01 + décalage. En rouge, comme toute information produite." },
    "las-intensite": { composantes: ["attributs"], titre: "Intensité", texte: "La force du signal renvoyé : souvent plus forte sur un toit que sur un feuillage, qui disperse l’impulsion." },
    "las-retour": { composantes: ["attributs"], titre: "Retour", texte: "Rang du retour et nombre de retours de l’impulsion : une impulsion peut toucher le haut de la couronne, une branche, puis le sol." },
    "las-classe": { composantes: ["attributs"], titre: "Classe", texte: "Codes ASPRS : 2 sol, 5 végétation haute, 6 bâtiment. La classe est attribuée après le vol, par traitement." },
    "gpx-xml": { composantes: [], titre: "Déclaration XML", texte: "Le fichier est du XML encodé en UTF-8." },
    "gpx-racine": { composantes: ["metadonnees"], titre: "Élément gpx", texte: "Version 1.1 du schéma et logiciel créateur : des métadonnées du fichier." },
    "gpx-wpt": { composantes: ["geometrie"], titre: "Point de passage", texte: "Un élément wpt : une entité ponctuelle." },
    "gpx-latlon": { composantes: ["geometrie", "reference"], titre: "lat, lon", texte: "Latitude et longitude en degrés décimaux, WGS 84 par définition du format. Comme pour GeoJSON, les valeurs NAD83 (SCRS) sont une approximation suffisante ici." },
    "gpx-ele": { composantes: ["geometrie", "reference"], titre: "ele", texte: "Une altitude en mètres. Le format ne précise pas la surface de référence : on a recopié l’altitude CGVD2013 du sol au pied de l’arbre, mais un récepteur GNSS aurait pu enregistrer une hauteur au-dessus de l’ellipsoïde, différente de plusieurs dizaines de mètres." },
    "gpx-time": { composantes: ["temps"], titre: "time", texte: "L’instant du relevé, en temps universel (Z). L’heure est fictive." },
    "gpx-nom": { composantes: ["attributs"], titre: "name, desc", texte: "Nom et description : les seuls attributs que prévoit le point de passage, en texte libre." },
  },
  axes: [
    { id: "referencement", titre: "Mode de référencement", valeurs: [
      { id: "indirect", libelle: "Indirect : adresse, lot" },
      { id: "geographiques", libelle: "Direct : latitude, longitude" },
      { id: "projetees", libelle: "Direct : coordonnées MTM 7" },
    ] },
    { id: "modele", titre: "Modèle de représentation", valeurs: [
      { id: "aucune", libelle: "Aucune géométrie (table)" },
      { id: "point", libelle: "Vectoriel : point" },
      { id: "matrice", libelle: "Matriciel : grille" },
      { id: "nuage", libelle: "Nuage de points" },
    ] },
    { id: "format", titre: "Format de stockage", valeurs: [
      { id: "CSV", libelle: "CSV" },
      { id: "GeoJSON", libelle: "GeoJSON" },
      { id: "GeoPackage", libelle: "GeoPackage" },
      { id: "GeoTIFF", libelle: "GeoTIFF" },
      { id: "LAS/LAZ", libelle: "LAS/LAZ" },
      { id: "GPX", libelle: "GPX" },
    ] },
  ],
  exemples: [
    { id: "csv", fichier: "csv", libelle: "arbres.csv", referencement: "projetees", modele: "point", format: "CSV" },
    { id: "csv-adresse", fichier: "csv-adresse", libelle: "arbres_adresse.csv", referencement: "indirect", modele: "aucune", format: "CSV" },
    { id: "geojson", fichier: "geojson", libelle: "arbres.geojson", referencement: "geographiques", modele: "point", format: "GeoJSON" },
    { id: "gpkg", fichier: "gpkg", libelle: "cour_ecole.gpkg · arbres", referencement: "projetees", modele: "point", format: "GeoPackage" },
    { id: "gpkg-mhc", fichier: "gpkg", libelle: "cour_ecole.gpkg · mhc", referencement: "projetees", modele: "matrice", format: "GeoPackage" },
    { id: "geotiff", fichier: "geotiff", libelle: "mhc_1m.tif", referencement: "projetees", modele: "matrice", format: "GeoTIFF" },
    { id: "las", fichier: "las", libelle: "nuage.las", referencement: "projetees", modele: "nuage", format: "LAS/LAZ" },
    { id: "gpx", fichier: "gpx", libelle: "erable_a.gpx", referencement: "geographiques", modele: "point", format: "GPX" },
  ],
  textes: {
    formats: "Format",
    fichier: "Fichier",
    signification: "Ce que cet élément signifie",
    consigne: "Survolez, touchez ou parcourez au clavier un élément du fichier pour lire ce qu’il signifie.",
    meme: "Même érable A",
    stocke: "Lu dans le fichier",
    recalcule: "En MTM 7",
    ecart: "Écart à la position de référence",
    aireDesignee: "Étendue désignée (le lot)",
    incertitude: "Distance maximale arbre – lot",
    axes: "Trois axes indépendants",
    exemple: "Exemple",
    cellule: "Cellule",
    centreCellule: "Centre de la cellule",
    valeur: "Valeur",
    decode: "Décodé",
  },
};

// ───────────────────────────────────────────── le chapitre

const E0 = nb(ORIGINE_MTM7.E), N0 = nb(ORIGINE_MTM7.N);
const tableauRepresentations: Bloc = {
  type: "tableau",
  entetes: ["Représentation", "Nature", "Conserve", "Simplifie ou omet"],
  lignes: REPRESENTATIONS.map((r) => [r.nom, REPRESENTATIONS_DONNEES.familles[r.famille], r.conserve, r.omet]),
  legende: "Sept représentations de la végétation de la cour (fig. 6.2). Le classement entités / champs / échantillon est pédagogique : il décrit l’usage courant de chaque modèle, pas une norme.",
};

export const chapitre: Chapitre = {
  numero: 6,
  id: "anatomie",
  titre: "Ce que contient une donnée à référence spatiale",
  titreCourt: "Ses composantes",
  question: "De quoi une donnée à référence spatiale est-elle faite ?",
  objectifs: [2],
  blocs: [
    {
      type: "texte",
      texte: "Une [[donnee-reference-spatiale|donnée à référence spatiale]] n’est pas une phrase comme « l’érable A mesure 12 m et se trouve dans la cour ». Dans un SIG, l’érable A est une **entité** d’un **jeu de données** : une ligne dans une table, une géométrie dans un système de référence, et un ensemble d’informations qui décrivent le jeu entier. Ouvrons-la pour voir de quoi elle est faite.",
    },
    { type: "note", texte: "Une [[entite-geographique|entité]] est un objet du monde représenté dans un jeu de données : un arbre, un bâtiment, une allée. Un [[jeu-de-donnees|jeu de données]] est un ensemble d’entités produites ensemble, par la même méthode, et décrites par les mêmes métadonnées." },
    { type: "intertitre", texte: "Six composantes" },
    {
      type: "texte",
      texte: "On distingue habituellement six composantes. La liste est pédagogique : elle s’inspire des normes sur les métadonnées [ref:iso-19115-1] et sur la qualité [ref:iso-19157-1], mais aucune norme ne la définit telle quelle.",
    },
    {
      type: "liste",
      items: [
        `**Référence spatiale** — le cadre qui donne un sens aux coordonnées : le [[src]] du jeu (ici ${NOM_SRC}, EPSG:${EPSG}) et, pour les altitudes, la [[reference-verticale]].`,
        "**Géométrie** — la forme et la position de l’entité dans ce cadre : un point, une ligne, un polygone, décrits par les coordonnées de leurs sommets.",
        "**Attributs** — ce que l’on sait de l’entité : essence, hauteur, diamètre d’un arbre ; nom et usage d’un bâtiment.",
        "**Temps** — quand l’observation a été faite, ou depuis quand l’objet existe. Cette composante n’est pas toujours disponible.",
        "**Métadonnées** — les données sur le jeu de données : qui l’a produit, quand, comment, dans quel SRC, sous quelle licence, à partir de quelles sources.",
        "**Qualité** — ce que vaut le jeu : exactitude des positions et des valeurs, actualité, complétude ; et donc les usages auxquels il convient.",
      ],
    },
    {
      type: "figure",
      figure: "ch06-anatomie",
      numero: "6.1",
      titre: "Inspecteur : une entité et son jeu de données",
      legende: "Choisissez une entité sur le plan, dans la liste ou dans la table, puis une composante pour la suivre d’une vue à l’autre (lignes de rappel tiretées). Les crochets enferment le jeu de données entier : métadonnées en haut, qualité en bas. La fiche et la ligne surlignée de la table décrivent une seule entité. En rouge : ce qui est calculé (coordonnées converties, aire, longueur, adéquation à l’usage).",
      nature: "donnees-fictives",
      donnees: ANATOMIE,
    },
    { type: "intertitre", texte: "Métadonnée du jeu ou attribut de l’entité ?" },
    {
      type: "texte",
      texte: "La distinction la plus importante du chapitre est une affaire de **niveau**. Un [[attribut]] décrit **une** entité : chaque arbre a sa hauteur, sa date de mesure. Les [[metadonnees]] décrivent **le jeu entier** : le producteur, la période du levé, le SRC, la méthode et la licence valent pour les cinq entités à la fois. Dans la figure 6.1, changez d’entité : la fiche et la ligne surlignée changent, l’en-tête du jeu ne bouge pas.",
    },
    {
      type: "texte",
      texte: "**Exemple.** Le mois de septembre 2024 apparaît à deux niveaux. Dans la table, *date_mesure* dit quand **cet** arbre a été mesuré : le chêne C l’a été le lendemain des érables. Dans les métadonnées, la période du levé (17 et 18 septembre 2024) dit quand **le jeu** a été produit. **Contre-exemple.** Ajouter une colonne *producteur* répétée sur chaque ligne ne fait pas du producteur un attribut : c’est une métadonnée mal rangée. À l’inverse, si la méthode variait d’un arbre à l’autre (clinomètre pour l’un, télémètre laser pour l’autre), elle deviendrait un attribut de chaque entité.",
    },
    { type: "retenir", texte: "Un attribut se lit sur une ligne de la table ; une métadonnée vaut pour toutes les lignes. Le test : la valeur peut-elle changer d’une entité à l’autre ?" },
    {
      type: "texte",
      texte: `La référence spatiale est à cheval sur les deux niveaux. Le [[src]] est déclaré **une fois**, pour le jeu ; chaque coordonnée enregistrée n’a de sens que par lui. Le jeu de la cour est enregistré dans ${NOM_SRC} (EPSG:${EPSG}), système de coordonnées planes du Québec [ref:mrnf-epsg]. Les figures de la leçon utilisent un repère local plus lisible, d’origine la borne B-0. Ses axes étant parallèles au quadrillage MTM, on passe de l’un à l’autre par une simple translation : x = E − ${E0} m et y = N − ${N0} m.`,
    },
    {
      type: "texte",
      texte: "Le **temps**, enfin, n’est pas toujours là. L’érable A porte la date de sa mesure : sa hauteur de 12 m est vraie **à cette date**. L’école porte son année de construction : c’est le temps de l’objet, et non celui de l’observation. L’allée ne porte aucune information temporelle propre ; seule la période du levé, dans les métadonnées, la situe dans le temps.",
    },
    { type: "note", texte: "On parle de **temps de validité** (depuis quand l’objet existe, jusqu’à quand une valeur est vraie) et de **temps de l’observation** (quand la mesure a été faite). Une base de données peut aussi enregistrer quand une ligne a été saisie ou modifiée." },
    { type: "intertitre", texte: "Qualité et adéquation à l’usage" },
    {
      type: "texte",
      texte: "La [[qualite-donnees|qualité]] ne se résume pas à « bonne » ou « mauvaise ». Elle s’exprime par des éléments mesurables, chacun avec une valeur et une **portée** : ± 0,5 m sur les positions de tout le jeu ([[exactitude-position|exactitude de position]]), ± 1 m sur les hauteurs des arbres, un levé de 2024, trois arbres inventoriés sur trois ([[completude|complétude]]). Ces valeurs ne disent pas si le jeu est bon ; elles disent **pour quoi** il est bon. C’est l’[[adequation-usage|adéquation à l’usage]]. Dans la figure 6.1, choisissez un usage : le même jeu suffit pour un inventaire ou pour le tri géométrique du chapitre 8, pas pour implanter une clôture au centimètre ni pour suivre la croissance d’une année à l’autre.",
    },
    { type: "note", texte: "Les valeurs de qualité de la figure sont **fictives**. Dans un jeu réel, elles proviennent d’une évaluation documentée : comparaison avec des points de contrôle plus exacts, vérification sur le terrain d’un échantillon d’entités." },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch06-niveaux",
        multiple: true,
        question: "Lesquelles de ces informations décrivent le **jeu de données** de la cour, et non une entité ?",
        options: [
          { texte: `Le SRC : ${NOM_SRC} (EPSG:${EPSG}).`, correct: true, retroaction: "Il est déclaré une fois pour le jeu ; chaque coordonnée s’y rapporte." },
          { texte: "La hauteur de l’érable A : 12 m.", correct: false, retroaction: "C’est un attribut : chaque arbre a la sienne, et elle change d’une ligne à l’autre de la table." },
          { texte: "La licence d’utilisation.", correct: true, retroaction: "Elle s’applique au jeu entier : on ne fixe pas une licence arbre par arbre." },
          { texte: "La date de mesure du chêne C.", correct: false, retroaction: "C’est une information temporelle de l’entité : le chêne a été mesuré un autre jour que les érables." },
          { texte: "L’exactitude de position annoncée, ± 0,5 m.", correct: true, retroaction: "Elle décrit le jeu entier. Dans la figure, la qualité forme une composante distincte, mais elle est le plus souvent documentée dans les métadonnées." },
          { texte: "L’année de construction de l’école.", correct: false, retroaction: "C’est un attribut temporel de l’entité École : un autre bâtiment aurait une autre année." },
        ],
        explication: "Le test du niveau : la valeur peut-elle changer d’une ligne de la table à l’autre ? Si oui, c’est un attribut (ou une information temporelle) de l’entité. Si elle vaut pour toutes les lignes, elle décrit le jeu.",
      },
    },
    { type: "intertitre", texte: "Une même réalité, plusieurs représentations" },
    {
      type: "texte",
      texte: "Une géométrie n’est pas l’objet : c’est un **modèle** de l’objet, choisi pour un usage. L’érable A est un point dans l’inventaire ; sa couronne peut être un polygone ; la hauteur de la végétation, une grille de cellules ; sa structure, un nuage de points ou un [[maillage-3d|maillage 3D]]. Le choix dépend de l’échelle, de la résolution et de la question posée.",
    },
    {
      type: "definition",
      terme: "entité discrète, champ continu",
      texte: "Une [[entite-discrete|entité discrète]] a des limites et se compte : un arbre, un bâtiment. Un [[champ-continu|champ continu]] a une valeur en tout point : la hauteur de la végétation, l’altitude du sol. Le [[mode-vectoriel]] décrit surtout des entités, le [[mode-matriciel]] et le [[tin|TIN]] décrivent surtout des champs ; le [[nuage-points|nuage de points]] est un échantillon de mesures dont on tire les uns et les autres.",
      source: "D’après DiBiase, *The Nature of Geographic Information* [ref:dibiase-nature].",
    },
    {
      type: "figure",
      figure: "ch06-representations",
      numero: "6.2",
      titre: "Laboratoire de représentation : la végétation de la cour",
      legende: "Choisissez une représentation dans chaque panneau et faites varier sa résolution. Les deux panneaux modélisent la même réalité : trois couronnes aux positions et hauteurs du site, de formes fictives. Le nuage de points est **simulé** (retours lidar synthétiques, classes sol, végétation, bâtiment). En rouge : les grandeurs calculées sur chaque représentation.",
      nature: "simulation",
      donnees: REPRESENTATIONS_DONNEES,
    },
    {
      type: "texte",
      texte: "**Pourquoi une ligne ?** Le panneau « Ligne » trace la *ligne d’égouttement*, projection au sol du pourtour de la couronne. Pendant des travaux, c’est le long de cette ligne qu’on installe une clôture pour protéger les racines : ce qui compte est son **tracé** et sa **longueur**. Les mêmes sommets enregistrés comme polygone ont un intérieur et une aire ; enregistrés comme ligne, ils n’ont qu’une longueur. Ce n’est pas la liste des coordonnées qui fait le modèle, c’est ce qu’elle permet de calculer. À plus petite échelle (1 : 20 000), c’est une rangée d’arbres entière qu’on représenterait par une ligne.",
    },
    {
      type: "texte",
      texte: "**Ce que la résolution fait perdre.** La grille du laboratoire est un [[modele-hauteur-canopee|modèle de hauteur de la canopée]] ; sa [[resolution-spatiale|résolution]] est la taille de ses cellules. Avec des cellules de 0,5 m, la grille épouse les couronnes. Avec des cellules de 4 m, chaque cellule prend la hauteur maximale de la végétation qu’elle contient : la cime de 12 m est conservée, mais la couronne devient un escalier et son aire est surestimée. Comparez l’aire des cellules à celle des polygones dans les deux panneaux. Aucune résolution n’est « la bonne » : une carte de canopée d’arrondissement se contente de cellules de 1 m ou plus ; le suivi d’un arbre en demande de bien plus fines.",
    },
    tableauRepresentations,
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch06-representation",
        question: "Une municipalité veut connaître la **part de la cour couverte par la canopée** et la suivre d’année en année. Quelle représentation choisir ?",
        options: [
          { texte: "Un point par arbre, avec le rayon de couronne en attribut.", correct: false, retroaction: "On pourrait calculer l’aire d’un disque par arbre, mais une couronne n’est pas un cercle et les couronnes qui se chevauchent seraient comptées deux fois." },
          { texte: "Des polygones de couronne, ou une grille de hauteur de la végétation avec un seuil (par exemple 2 m).", correct: true, retroaction: "Les deux conservent l’aire au sol. Le polygone la donne au contour près ; la grille, à la résolution près, et elle se recalcule simplement à chaque nouveau levé." },
          { texte: "Le nuage de points brut.", correct: false, retroaction: "Il contient l’information, mais pas encore la réponse : il faut d’abord en tirer une grille ou des polygones." },
          { texte: "Un maillage 3D de chaque arbre.", correct: false, retroaction: "Bien trop détaillé pour la question, et coûteux à produire : on demande une aire au sol, pas un volume." },
        ],
        explication: "Le bon modèle est celui qui conserve ce que la question mesure (ici une aire au sol), à la résolution qu’exige la réponse.",
      },
    },
    { type: "intertitre", texte: "Mode de référencement, modèle de représentation, format de stockage" },
    {
      type: "texte",
      texte: "Devant un fichier, trois questions se posent, qu’on confond souvent. **Comment la donnée est-elle rattachée à l’espace ?** C’est le mode de référencement (chapitre 5) : [[referencement-direct|directement]] par des coordonnées, ou [[referencement-indirect|indirectement]] par un identifiant comme une adresse. **Comment l’espace est-il découpé et décrit ?** C’est le [[modele-representation|modèle de représentation]] : vectoriel, matriciel, nuage de points, surface triangulée. **Comment les octets sont-ils rangés ?** C’est le [[format]] : CSV, GeoJSON, GeoPackage, GeoTIFF, LAS, GPX.",
    },
    {
      type: "figure",
      figure: "ch06-formats",
      numero: "6.3",
      titre: "Explorateur de formats : l’érable A dans six formats",
      legende: "Choisissez un format, puis survolez ou touchez un élément du fichier pour lire ce qu’il signifie. La bande « Même érable A » ramène en MTM 7 la position lue dans chaque fichier et la compare à la position de référence. Le schéma du bas place chaque exemple sur les trois axes. Tous les extraits sont générés à partir des mêmes données fictives.",
      nature: "donnees-fictives",
      donnees: FORMATS,
    },
    {
      type: "texte",
      texte: "Les trois axes sont **indépendants**. Le même modèle (un point) s’écrit en CSV, en GeoJSON, en GeoPackage ou en GPX. Le même format CSV porte des coordonnées (référencement direct) ou une adresse (référencement indirect). Le même GeoPackage range des entités vectorielles et une grille de valeurs. Et le format ne garantit rien : un CSV sans métadonnées ne dit pas dans quel SRC sont ses x et ses y, et une adresse ne localise pas l’arbre, seulement le terrain.",
    },
    { type: "note", texte: "La RFC 7946 impose à GeoJSON des longitudes et latitudes WGS 84 [ref:rfc-7946]. Les coordonnées NAD83 (SCRS) de l’érable y sont écrites telles quelles : l’écart entre les deux référentiels, de l’ordre du mètre au Québec, est sans conséquence à l’échelle de la cour. Il ne le serait pas pour un levé de précision." },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch06-axes",
        mise: `Le fichier *erable_a.gpx* contient l’élément <wpt lat="${GEO_A.lat.toFixed(6)}" lon="${GEO_A.lon.toFixed(6)}">.`,
        question: "Comment situer ce fichier sur les trois axes ?",
        options: [
          { texte: "Référencement direct par coordonnées géographiques ; modèle vectoriel (point) ; format GPX.", correct: true, retroaction: "La latitude et la longitude localisent directement un point de passage, entité ponctuelle, écrit en XML selon le schéma GPX." },
          { texte: "Référencement indirect, parce que le point porte un nom (« Érable A »).", correct: false, retroaction: "Le nom est un attribut. Ce sont la latitude et la longitude qui localisent le point." },
          { texte: "Modèle matriciel, parce que la position vient d’un récepteur GNSS.", correct: false, retroaction: "L’instrument ne détermine pas le modèle : un point de passage est une entité ponctuelle, donc vectorielle." },
          { texte: "Le format GPX et le modèle vectoriel sont une seule et même chose.", correct: false, retroaction: "GPX ne porte que des points et des lignes (routes, traces), mais d’autres formats, comme GeoPackage, portent plusieurs modèles : les deux axes restent distincts." },
        ],
        explication: "Pour chaque fichier, posez les trois questions séparément : comment il localise, comment il découpe l’espace, comment il range les octets.",
      },
    },
    {
      type: "plusLoin",
      titre: "Les métadonnées selon ISO 19115-1",
      blocs: [
        {
          type: "texte",
          texte: "La norme ISO 19115-1 [ref:iso-19115-1] organise les métadonnées d’une ressource géographique en grandes sections : identification (titre, résumé, responsables, mots-clés), étendue spatiale et temporelle, système de référence, [[genealogie]] (sources et traitements), qualité, distribution et contraintes d’utilisation, dont la licence. La fiche de la figure 6.1 n’en reprend que quelques éléments.",
        },
        {
          type: "texte",
          texte: "La norme prévoit aussi des **niveaux** : des métadonnées peuvent décrire une série de jeux, un jeu, un type d’entité, une entité, voire un attribut. Une méthode de mesure propre à un arbre peut donc être documentée à son niveau. La règle du chapitre reste valable : on documente une information au niveau où elle varie.",
        },
      ],
    },
    {
      type: "plusLoin",
      titre: "Les éléments de qualité selon ISO 19157-1",
      blocs: [
        {
          type: "texte",
          texte: "La norme ISO 19157-1 [ref:iso-19157-1] décrit la qualité par des éléments regroupés en catégories : complétude (excédents, omissions), cohérence logique, exactitude de position, exactitude thématique (classes et valeurs des attributs), qualité temporelle et utilisabilité. Chaque élément porte sur une **portée** (le jeu, une couche, certaines entités) et s’exprime par une **mesure** (par exemple l’écart quadratique moyen des positions) obtenue par une **méthode** d’évaluation.",
        },
        {
          type: "texte",
          texte: "Dans la figure 6.1, « exactitude des hauteurs » relève de l’exactitude thématique (valeur quantitative d’un attribut) et « actualité » de la qualité temporelle ; ces libellés sont pédagogiques. L’[[adequation-usage|adéquation à l’usage]] n’est pas une mesure de la donnée : c’est un jugement qui confronte les mesures de qualité aux exigences d’un usage.",
        },
      ],
    },
    {
      type: "plusLoin",
      titre: "Sous le capot des formats",
      blocs: [
        {
          type: "texte",
          texte: "**GeoTIFF.** Trois étiquettes suffisent à géoréférencer une grille orientée nord en haut : la taille du pixel (ModelPixelScale), un point d’ancrage qui associe le pixel (0, 0) à des coordonnées (ModelTiepoint), et le SRC dans le répertoire des clés [ref:ogc-geotiff]. GTRasterTypeGeoKey dit si l’ancrage désigne le coin du pixel (PixelIsArea) ou son centre (PixelIsPoint) : confondre les deux décale toute la grille d’un demi-pixel.",
        },
        {
          type: "texte",
          texte: "**LAS et LAZ.** Les coordonnées sont des entiers : x = X × échelle + décalage [ref:asprs-las]. Avec une échelle de 0,01, une position est écrite au centimètre ; ce n’est pas l’exactitude du levé, seulement la finesse de l’écriture. Un fichier LAZ contient les mêmes enregistrements, compressés sans perte.",
        },
        {
          type: "texte",
          texte: `**GeoPackage.** Chaque géométrie commence par un en-tête : 47 50 (les codes de « G » et « P »), la version, des drapeaux, puis le srs_id (${HEX_2949}, soit ${EPSG} écrit octet de poids faible en premier), avant la géométrie elle-même en WKB [ref:ogc-geopackage]. Le SRC est donc déclaré dans la table des SRC, rappelé par la table des contenus et répété dans chaque géométrie.`,
        },
      ],
    },
  ],
  resume: [
    "Une donnée à référence spatiale se décompose en six composantes : référence spatiale, géométrie, attributs, temps, métadonnées et qualité.",
    "Géométrie, attributs et temps décrivent chaque **entité** ; métadonnées et qualité décrivent le **jeu de données** entier. Le SRC est déclaré pour le jeu ; chaque coordonnée s’y rapporte.",
    "La qualité s’exprime par des éléments mesurables (exactitude, actualité, complétude), chacun avec sa portée ; l’adéquation à l’usage dépend de la question posée.",
    "Un même phénomène se représente par des entités discrètes (point, ligne, polygone, maillage), par des champs (grille, surface triangulée) ou par un échantillon (nuage de points). Chaque modèle conserve certaines propriétés et en omet d’autres, selon l’échelle et la résolution.",
    "Mode de référencement, modèle de représentation et format de stockage sont trois axes indépendants.",
  ],
  presentation: [
    {
      id: "anatomie",
      chapitre: 6,
      titre: "Anatomie de l’érable A",
      texte: "Quatre composantes décrivent l’entité ; deux décrivent le jeu de données entier.",
      figure: { id: "ch06-anatomie", donnees: ANATOMIE },
      revelations: 1,
      duree: 30,
      notes:
        `Montrer l’érable A sur le plan : un point, rien de plus. Lire la fiche de haut en bas : référence spatiale (le SRC du jeu, EPSG:${EPSG}), géométrie (un point, deux coordonnées), attributs (essence, hauteur), temps (la date de la mesure). Demander à la classe : « Qui a mesuré cet arbre, et avec quelle exactitude ? » La fiche ne le dit pas. Révéler : les crochets du jeu de données, métadonnées en haut, qualité en bas. Insister : elles valent pour toutes les entités du jeu, pas pour cet arbre seulement.`,
    },
  ],
};

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [
  { id: "entite-geographique", officielles: [o("entite-geographique"), o("entite")], terme: "entité géographique", anglais: "feature", chapitre: 6, voir: ["jeu-de-donnees", "attribut"], definition: "Objet du monde représenté dans un jeu de données (un arbre, un bâtiment, une allée), avec sa géométrie et ses attributs. Une entité correspond à une ligne de la table d’attributs." },
  { id: "jeu-de-donnees", officielles: [o("jeu-donnees")], terme: "jeu de données", anglais: "dataset", chapitre: 6, source: "iso-19115-1", voir: ["metadonnees", "entite-geographique"], definition: "Ensemble identifiable de données produites ensemble, selon une même méthode, et décrites par les mêmes métadonnées. Un fichier peut contenir un ou plusieurs jeux ; un jeu peut compter plusieurs couches." },
  { id: "modele-representation", terme: "modèle de représentation", anglais: "data model (spatial representation)", chapitre: 6, voir: ["mode-vectoriel", "mode-matriciel", "format"], definition: "Manière de découper et de décrire l’espace dans des données : vectoriel (points, lignes, polygones), matriciel (grille de cellules), nuage de points, surface triangulée, maillage. Indépendant du format de stockage et du mode de référencement." },
  { id: "maillage-3d", terme: "maillage 3D", anglais: "3D mesh", chapitre: 6, voir: ["tin"], definition: "Surface fermée ou ouverte formée de faces planes (triangles, quadrilatères) reliant des sommets en trois dimensions ; elle peut décrire la forme et le volume d’un objet, y compris ses parties cachées vues de dessus." },
  { id: "resolution-spatiale", terme: "résolution spatiale", anglais: "spatial resolution", chapitre: 6, voir: ["mode-matriciel"], definition: "Taille du plus petit élément distinguable dans une représentation : la taille des cellules d’une grille, la densité des points d’un nuage. Elle fixe les détails conservés et l’échelle d’usage." },
  { id: "modele-hauteur-canopee", terme: "modèle de hauteur de la canopée (MHC)", anglais: "canopy height model (CHM)", chapitre: 6, voir: ["mode-matriciel", "nuage-points"], definition: "Grille dont chaque cellule porte la hauteur de la végétation au-dessus du sol, souvent tirée d’un nuage de points lidar (surface des premiers retours moins le terrain)." },
  { id: "genealogie", terme: "généalogie", anglais: "lineage", chapitre: 6, source: "iso-19115-1", voir: ["metadonnees"], definition: "Partie des métadonnées qui décrit les sources d’un jeu de données et les traitements qu’il a subis, de l’acquisition à la diffusion." },
  { id: "exactitude-position", officielles: [o("precision-position"), o("exactitude")], terme: "exactitude de position", anglais: "positional accuracy", chapitre: 6, source: "iso-19157-1", voir: ["qualite-donnees"], definition: "Proximité entre les positions enregistrées et les positions réelles (ou acceptées comme vraies), souvent exprimée par un écart quadratique moyen ou par un écart non dépassé dans 95 % des cas." },
  { id: "completude", terme: "complétude", anglais: "completeness", chapitre: 6, source: "iso-19157-1", voir: ["qualite-donnees"], definition: "Présence ou absence d’entités, d’attributs ou de relations par rapport à ce que la spécification du jeu prévoit : omissions (il en manque) et excédents (il y en a de trop)." },
];
