/**
 * Textes et réglages du scénario de l’essai « la ligne d’eau » (région de Québec).
 *
 * Tout ce que le design dit au lecteur et tout ce qu’il pose à la main sur ce territoire vit ici :
 * les phrases à la deuxième personne de chaque pas, les définitions en marge propres au scénario,
 * la formulation des derniers pas (« à vous »), les noms de lieux, les étiquettes et les flèches
 * placées en coordonnées du plan, les largeurs de caméra. Le design (src/design/) n’en garde que
 * la mise en scène : quand, où à l’écran, de quelle taille, de quelle encre.
 *
 * Conventions
 *   – Coordonnées : plan de dessin commun, UTM 19N NAD83, en mètres (E vers l’est, N vers le nord).
 *   – Typographie : apostrophe typographique (’) ; les espaces insécables sont écrites en clair,
 *     \u00a0 (espace insécable) et \u202f (espace fine insécable). Ailleurs, une espace ordinaire
 *     devant « : ? ! ; » est voulue : les phrases du récit et des notes passent par typo()
 *     (src/design/pieces.tsx), qui pose les insécables à l’affichage ; les étiquettes de la scène,
 *     non.
 *   – Phrases en morceaux : quand une phrase encadre une valeur calculée par le design (ou que le
 *     modèle d’origine la rend en plusieurs nœuds de texte, autour d’une espace insécable), elle est
 *     donnée en morceaux (le texte entre les valeurs, dans l’ordre) et le commentaire montre la
 *     phrase entière, les valeurs entre accolades. Chaque morceau est rendu comme un nœud de texte
 *     distinct : ne pas les fusionner, le rendu en dépend au pixel près (crénage, positions).
 *   – Le nombre de pas de chaque chapitre est celui des tableaux `pas` ci-dessous, mais la
 *     chorégraphie de chaque scène (seuils de t) est écrite pas par pas dans le design : changer le
 *     nombre de pas demande de réécrire la scène correspondante.
 */
import { COUCHE, GENRE_LIEU, LECTURES, MESURE, NOTIONS_COUCHES, NOTIONS_SCR, distanceLisible, lectures, nb, type Composante, type CoucheId } from "./content";
import { relief, type Lieu, type Station } from "../moteur/geo";
import { SCR } from "../moteur/geodesy";

// ───────────────────────────────────────────── types

/** Une phrase en morceaux (voir l’en-tête) : le texte qui précède, sépare et suit les valeurs insérées par le design. */
export type Morceaux2 = [string, string];
export type Morceaux3 = [string, string, string];

/** Une position dans le plan de dessin (UTM 19N NAD83, m). */
export interface PointPlan {
  E: number;
  N: number;
}

/** Une étiquette posée à la main sur la carte. `rotation` en degrés, au sens de SVG (négatif = antihoraire). */
export interface Etiquette extends PointPlan {
  texte: string;
  rotation?: number;
}

/** Largeur de terrain visible (m) selon le format de la scène (portrait : rapport largeur / hauteur < 0,95). */
export interface Largeurs {
  paysage: number;
  portrait: number;
}

/** Une emprise rectangulaire du plan (m). */
export interface Fenetre {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

/**
 * Les textes d’un pas du récit. `dit` : la phrase adressée au lecteur ; `notion` : le terme de la
 * discipline ; `texte` : son explication. En paysage, notion et explication vivent dans la scène
 * (notes en marge) ; en portrait, sous la phrase.
 */
export interface PasTexte {
  dit: string;
  notion?: string;
  texte?: string;
}

/** Un pas du chapitre I : la phrase, et l’étape du contenu commun (ETAPES) dont il porte la notion. */
export interface PasEtape {
  dit: string;
  /** Indice dans ETAPES (src/contenu/content.ts). */
  etape: number;
}

/** Où écrire la valeur d’une station à petite échelle, par rapport à son point. */
export interface PlaceValeur {
  pos: "haut" | "bas" | "cote";
  a: "start" | "end";
}

// ───────────────────────────────────────────── outils de rédaction

/** Une définition de glossaire : la phrase du contenu commun, sans son sujet (« fixe la taille… »). */
const sansSujet = (phrase: string, sujet: string) => phrase.replace(sujet, "").replace(/^\s+/, "");
const majuscule = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

/** L’île d’Orléans, nommée aux chapitres I et II au même endroit. */
const ILE: Etiquette = { texte: "île d’Orléans", E: 349000, N: 5197800, rotation: -33 };

// ───────────────────────────────────────────── commun

/** Libellé de chaque composante d’une donnée (infobulles et clé des soulignés du chapitre I). */
export const LIBELLE_COMPOSANTE: Record<Composante, string> = { aucune: "valeur", descriptive: "descriptive", temporelle: "temporelle", spatiale: "spatiale" };

/** Textes hors chapitres. */
export const ESSAI = {
  /** Pied de page, à la suite de l’attribution des données (le design les sépare d’une espace). */
  pied: "Courbe de marée : onde semi-diurne simplifiée, à titre d’exemple.",
};

/** Réglages liés au territoire, communs à plusieurs chapitres. */
export const TERRITOIRE = {
  /** Vue d’ensemble de la région (chapitres I et II) : le point du plan qui sert de centre et la largeur de terrain visible. */
  vueRegion: { centre: { E: 332000, N: 5190400 } as PointPlan, largeur: { paysage: 72000, portrait: 77000 } as Largeurs },
  /** Le détail portuaire (bâti, rues, quais) est plein sous `plein` mètres de terrain visible, absent au-delà de `nul`. */
  detailPort: { plein: 1750, nul: 3700 },
  /** Où écrire la valeur de chaque station (par identifiant) à l’échelle de la région : côté terre, hors du fleuve. */
  placeValeurs: {
    neuville: { pos: "haut", a: "start" },
    "saint-nicolas": { pos: "bas", a: "start" },
    "vieux-quebec": { pos: "cote", a: "end" },
    lauzon: { pos: "bas", a: "start" },
    "saint-francois": { pos: "bas", a: "end" },
  } as Partial<Record<string, PlaceValeur>>,
};

// ═════════════════════════════════════════════ CHAPITRE I — une valeur prend son sens

const PAS_I: PasEtape[] = [
  // 0 · le nombre seul
  { dit: "Voici un nombre.", etape: 0 },
  // 1 · l’unité
  { dit: "Donnez-lui une unité.", etape: 1 },
  // 2 · l’eau monte jusqu’au nombre
  { dit: "Regardez ce qu’il mesure : l’eau monte jusqu’à lui.", etape: 2 },
  // 3 · la marée se déroule
  { dit: "Mais l’eau ne tient pas en place. Notez la date et l’heure.", etape: 3 },
  // 4 · la caméra s’élève : le plan
  { dit: "Prenez de la hauteur. Où êtes-vous ?", etape: 4 },
  // 5 · deux coordonnées
  { dit: "Soyez précis : deux coordonnées.", etape: 5 },
  // 6 · le doute (la même latitude et la même longitude lues en NAD27)
  { dit: "Deux coordonnées… dans quel système ?", etape: 6 },
  // 7 · le système nommé (sa notion et sa note viennent du système de référence, voir Chapitre1.tsx)
  { dit: "Nommez-le : NAD83 (SCRS). Le doute tombe.", etape: 6 },
  // 8 · la région et ses stations
  { dit: "Reculez encore. Votre valeur a des voisines.", etape: 7 },
];

/** Chapitre I : le nombre, la coupe du quai, la marée, le plan, la région. */
export const CHAPITRE_I = {
  /** Les pas du récit, dans l’ordre (le pas final, la phrase complète, s’y ajoute : voir `fin`). */
  pas: PAS_I,
  /** La coupe : quai, échelle de marée, courbe de la marée d’exemple. */
  coupe: {
    /** Heure de la mesure (heures décimales) : la marée se déroule de minuit à cette heure. Doit concorder avec MESURE.heure. */
    heureMesure: 7.5,
    /** Demi-période de l’onde d’exemple (h) : la basse mer précède la pleine mer d’autant (voir maree() dans content.ts). */
    demiPeriode: 6.21,
    /** Heures graduées sur l’axe du temps (paysage, puis portrait). */
    heures: [0, 2, 4, 6],
    heuresEtroit: [0, 2, 4],
    /** Étiquette du quai (paysage). */
    quai: "le quai",
    /** Définition du zéro des cartes, à la suite de son nom (paysage, au pas 2). */
    zero: "— le niveau d’où l’on compte les hauteurs d’eau, sur les cartes marines",
    /** Étiquette de la basse mer sur la courbe : « basse mer, {hauteur} m à {heure} ». */
    basseMer: ["basse mer, ", " m à "] as Morceaux2,
  },
  /** Le plan du port, puis le rapprochement du doute (pas 4 à 7). */
  plan: {
    /** Largeur de terrain visible autour de la station : le port, puis le rapprochement qui montre les 36 m. */
    port: { paysage: 1600, portrait: 900 } as Largeurs,
    pres: { paysage: 560, portrait: 300 } as Largeurs,
    /** Nom de quartier posé près de la station. */
    quartier: { texte: "Vieux-Québec", E: 331600, N: 5186690 } as Etiquette,
    /** Nom du fleuve, dans le sens du courant (en portrait ; en paysage il longe le bord droit de la scène). */
    fleuve: { texte: "fleuve Saint-Laurent", E: 332560, N: 5186930, rotation: -72 } as Etiquette,
    /** Le doute : les deux lectures possibles des mêmes coordonnées géographiques. « … ou ici, {écart} plus à l’est ? » */
    ouIci: ["… ou ici, ", " plus à l’est ?"] as Morceaux2,
    ici: "ici ?",
  },
  /** La région et les stations voisines (pas 8). */
  voisines: {
    /** Flèche de la marée qui remonte le fleuve : départ, point de contrôle (courbe quadratique), arrivée. */
    fleche: [
      { E: 357500, N: 5196900 },
      { E: 350000, N: 5190500 },
      { E: 341200, N: 5189700 },
    ] as [PointPlan, PointPlan, PointPlan],
    maree: { texte: "la marée remonte le fleuve", E: 349300, N: 5191050, rotation: -27 } as Etiquette,
    ile: ILE,
  },
  /** Le pas final : la donnée en une phrase, dont chaque fragment ramène au pas qui l’a apporté. */
  fin: {
    titre: "En une phrase.",
    /** Les mots qui lient les fragments (les fragments eux-mêmes viennent de MESURE et d’ETAPES). */
    phrase: { grandeur: "Niveau d’eau", de: " de", le: "le", a: " à ", aLa: ", à la" },
    /**
     * La clé des trois soulignés : « {avant}descriptive, temporelle, spatiale{apres} ». Les trois mots
     * soulignés sont les libellés de LIBELLE_COMPOSANTE ; `apres` commence par le point qui clôt l’énumération.
     */
    cle: {
      avant: ["Trois soulignés pour les trois composantes d’une donnée à référence spatiale", "\u00a0", ": "] as Morceaux3,
      apres: ". Activez un fragment pour revenir au pas qui l’a apporté.",
    },
    /** Infobulle d’un fragment : la question à laquelle il répond et sa composante. */
    infobulle: (question: string, composante: string) => `${question} — composante ${composante}`,
  },
};

// ═════════════════════════════════════════════ CHAPITRE II — mêmes coordonnées, deux endroits

const REF = lectures();
const DECALAGE = `Ici : ${nb(Math.abs(REF.B.dE))} m vers l’est, ${nb(Math.abs(REF.B.dN))} m vers le nord.`;
const DEF_SIG = majuscule(sansSujet(NOTIONS_SCR.sig, "Dans un SIG\u00a0:"));

const PAS_II: PasTexte[] = [
  // 0 · deux nombres (le design ajoute « : » et la paire de coordonnées)
  { dit: "Voici deux nombres", texte: "Sur la carte de la région, ils désignent un seul point : la station." },
  // 1 · le zoom
  { dit: "Approchez.", notion: "Échelle", texte: NOTIONS_SCR.echelle },
  // 2 · l’écart
  {
    dit: `${distanceLisible(REF.B.ecart)} les séparent.`,
    texte: `Les mêmes chiffres, lus dans deux systèmes, ne tombent pas au même endroit. Bouée verte, NAD83 : ${LECTURES[0].ou} Bouée rouge, NAD27 : ${LECTURES[1].ou}`,
  },
  // 3 · le référentiel
  { dit: "Pourquoi ?", notion: "Référentiel géodésique (datum)", texte: `${NOTIONS_SCR.referentiel} ${DECALAGE}` },
  // 4 · la projection (la troisième lecture, hors de la carte)
  { dit: "Et si vous vous trompiez de projection ?", notion: "Projection cartographique", texte: NOTIONS_SCR.projection },
  // 5 · la leçon
  { dit: NOTIONS_SCR.lecon, notion: "Dans un SIG", texte: DEF_SIG },
];

/** Chapitre II : le zoom continu de la région au quai, les deux bouées, la bouée à déplacer. */
export const CHAPITRE_II = {
  /** Les pas du récit, dans l’ordre (le pas final, « à vous », s’y ajoute : voir `fin`). */
  pas: PAS_II,
  /** Définitions des notes en marge (paysage) : le terme est le titre de la note, la phrase perd son sujet. */
  notes: {
    referentiel: sansSujet(NOTIONS_SCR.referentiel, "Un référentiel géodésique (datum)"),
    projection: sansSujet(NOTIONS_SCR.projection, "Une projection"),
    sig: DEF_SIG,
  },
  /** Le décalage NAD27 → NAD83 des coordonnées de la démonstration, décomposé. */
  decalage: DECALAGE,
  /** Caméras : largeur de terrain visible au plus près des bouées, puis au retour au port. */
  cameras: {
    pres: { paysage: 1000, portrait: 640 } as Largeurs,
    port: { paysage: 1400, portrait: 760 } as Largeurs,
  },
  /** Seuils (m de terrain visible) : les noms régionaux apparaissent entre ces deux largeurs ; la carte entière, au-delà de la seconde paire. */
  seuils: { habillage: [9000, 30000] as [number, number], horsCarte: [75000, 100000] as [number, number] },
  /** La bouée déplaçable reste dans le port : marges (m) depuis les bords, vers l’est (texte posé sur le fleuve) et depuis le haut. */
  bouee: { bord: 40, est: 110, haut: 300 },
  /** Où tombe une lecture, à l’échelle du port (relevé et description de la bouée). `largeurQuai` : en deçà (m) de la rive, côté terre, on est « sur le quai ». */
  milieux: { horsPort: "hors du port", eau: "dans l’eau", quai: "sur le quai", terre: "sur la terre ferme", largeurQuai: 12 },
  /** Noms posés sur la carte. */
  lieux: {
    levis: { texte: "Lévis", E: 338200, N: 5184500 } as Etiquette,
    ile: ILE,
    /** En portrait seulement (en paysage, le nom longe le bord droit de la scène). */
    fleuve: { texte: "fleuve Saint-Laurent", E: 332345, N: 5186560, rotation: -72 } as Etiquette,
  },
  /** Étiquettes de la scène. */
  scene: {
    /** Au coin sud-est de la région, quand la carte entière tient à l’écran. */
    bordCarte: "bord de la carte",
    /** Les deux premières lignes de l’étiquette de la troisième lecture (la troisième est LECTURES[2].ou). */
    loin: ["les mêmes coordonnées,", `lues en ${SCR.MTM7_NAD83.court.replace(" · ", ", ")}`] as [string, string],
    /** Sous les chiffres de chaque bouée : « lues en {référentiel} ». */
    luesEn: "lues en ",
  },
  /** Ce que lisent les technologies d’assistance. */
  aria: {
    carte: (paire: string) => `Carte : les coordonnées ${paire} lues dans deux systèmes de référence.`,
    roleBouee: "bouée déplaçable",
    bouee: "Bouée verte : déplacer les coordonnées (flèches du clavier)",
    valeurBouee: (paire: string, nad83: string, ecart: string, nad27: string) => `${paire} ; lues en NAD83 : ${nad83} ; lues en NAD27 : ${ecart} plus loin, ${nad27}`,
  },
  /** Le pas final : le lecteur déplace la bouée verte. */
  fin: {
    titre: "À vous. Déplacez la bouée verte.",
    consigne: "Au doigt, à la souris ou avec les flèches du clavier (Maj pour aller dix fois plus vite). La bouée rouge porte toujours les mêmes chiffres.",
    /** Le relevé : intitulés (dt) et lectures (dd). */
    releve: {
      coordonnees: "Coordonnées",
      nad83: "Lues en NAD83 (SCRS)",
      /** « bouée verte, {milieu} » */
      verte: "bouée verte, ",
      nad27: "Lues en NAD27",
      /** « bouée rouge, {écart} plus au {direction}, {milieu} » */
      rouge: ["bouée rouge, ", " plus au ", ", "] as Morceaux3,
      mtm: "Lues en MTM fuseau 7",
      /** « à {écart} vers l’{direction}, hors de la carte » */
      loin: ["à ", " vers l’", ", hors de la carte"] as Morceaux3,
    },
    /** La conclusion (paysage seulement), en trois nœuds de texte : l’espace insécable devant le deux-points est le deuxième. */
    morale: ["Où que vous alliez, l’écart vous suit", "\u00a0", ": c’est une erreur systématique, pas une imprécision."] as Morceaux3,
    /** Bouton qui ramène la bouée à la station. */
    retour: "Revenir à la station",
  },
};

// ═════════════════════════════════════════════ CHAPITRE III — une carte, des couches

const DEF_MATRICIEL = majuscule(sansSujet(NOTIONS_COUCHES.matriciel, "Mode matriciel\u00a0:"));
const DEF_VECTORIEL = majuscule(sansSujet(NOTIONS_COUCHES.vectoriel, "Mode vectoriel\u00a0:"));

const PAS_III: PasTexte[] = [
  // 0 · la feuille vide et son quadrillage
  { dit: "Videz la carte. Il reste une feuille, et un système de référence.", notion: SCR.UTM19_NAD83.nom, texte: "Un quadrillage de 10 km : tout ce qui viendra se poser ici sera exprimé dans ce même système." },
  // 1 · le relief (matriciel)
  { dit: "Posez d’abord le relief.", notion: `${COUCHE.relief.nom} — mode ${COUCHE.relief.modele}`, texte: `${COUCHE.relief.description} ${NOTIONS_COUCHES.matriciel}` },
  // 2 · l’hydrographie (vectoriel)
  { dit: "Puis l’eau.", notion: `${COUCHE.eau.nom} — mode ${COUCHE.eau.modele}`, texte: `${COUCHE.eau.description} ${NOTIONS_COUCHES.vectoriel}` },
  // 3 · les routes
  { dit: "Les routes.", notion: `${COUCHE.routes.nom} — des ${COUCHE.routes.geometrie}`, texte: COUCHE.routes.description },
  // 4 · les lieux
  { dit: "Les lieux.", notion: `${COUCHE.lieux.nom} — des ${COUCHE.lieux.geometrie}`, texte: COUCHE.lieux.description },
  // 5 · les stations
  { dit: "Et vos cinq stations.", notion: `${COUCHE.stations.nom} — des ${COUCHE.stations.geometrie}`, texte: COUCHE.stations.description },
];

/** Chapitre III : la feuille, ses cinq couches, la phrase dont les mots retirent les couches, la sonde. */
export const CHAPITRE_III = {
  /** Les pas du récit, dans l’ordre (le pas final, « à vous », s’y ajoute : voir `fin`). Notions et explications servent aussi de notes en marge. */
  pas: PAS_III,
  /** Notes en marge qui diffèrent de l’explication du pas. */
  notes: {
    /** Pas 1 : la cellule désignée, grossie (côté en m) et son altitude (m). */
    relief: (cote: number, altitude: number) =>
      `${DEF_MATRICIEL} Celle-ci, grossie à ${nb(cote / 1000, 1)} km de côté pour être vue, porte ${nb(Math.round(altitude))} m. La grille d’origine compte ${relief.nx} × ${relief.ny} cellules de ${relief.pas} m.`,
    /** Pas 2 : quelques sommets du contour du fleuve sont marqués. */
    eau: `${DEF_VECTORIEL} ${COUCHE.eau.description} Voici quelques sommets de la rive.`,
  },
  /** La feuille : son quadrillage et sa marge. */
  feuille: {
    /** Pas du quadrillage (m). Le titre ci-dessous le répète en toutes lettres. */
    pasQuadrillage: 10000,
    titre: `${SCR.UTM19_NAD83.nom} — quadrillage de 10 km`,
    titreCourt: SCR.UTM19_NAD83.court,
    aria: "Carte de la région de Québec, en cinq couches",
  },
  /** Ce que chaque note désigne sur la feuille. */
  cibles: {
    /** Pas 0 : une intersection du quadrillage. */
    quadrillage: { E: 300000, N: 5200000 } as PointPlan,
    /** Pas 1 : la cellule (grille grossie huit fois) qui contient ce point. */
    cellule: { E: 309000, N: 5199000 } as PointPlan,
    /** Pas 2 : les sommets du fleuve compris dans la fenêtre ; la note vise celui qui est le plus près de `pres`. */
    rive: { fenetre: { xmin: 300500, xmax: 309500, ymin: 5172500, ymax: 5179000 } as Fenetre, pres: { E: 304600, N: 5176200 } as PointPlan },
    /** Pas 3 : le sommet de la route `ref` le plus près de `pres` (`defaut` si la route est absente). */
    route: { ref: "40", pres: { E: 306500, N: 5181500 } as PointPlan, defaut: { E: 306000, N: 5181000 } as PointPlan },
    /** Pas 4 : un lieu habité, par son nom. */
    lieu: "Stoneham",
    /** Pas 5 : une station, par son identifiant. */
    station: "neuville",
  },
  /** Lieux habités étiquetés sur la feuille, et ceux dont le nom se place à gauche du point. */
  lieux: {
    nommes: ["Québec", "Lévis", "Beauport", "Sainte-Foy", "Château-Richer", "Saint-Henri", "Beaumont", "Saint-Jean-Chrysostome", "Sainte-Anne-de-Beaupré", "Stoneham"],
    aGauche: ["Sainte-Foy", "Québec", "Beauport", "Sainte-Anne-de-Beaupré"],
  },
  /** Places de valeurs propres à l’échelle de la feuille (sinon : TERRITOIRE.placeValeurs). Ici, la station et le point « Québec » se touchent : la valeur passe sous le point. */
  placeValeurs: { "vieux-quebec": { pos: "bas", a: "end" } } as Partial<Record<string, PlaceValeur>>,
  /** La sonde : ce que disent, ensemble, les couches visibles en un point. */
  sonde: {
    altitude: (h: number, pas: number) => `altitude ${nb(Math.max(0, Math.round(h)))} m (cellule de ${pas} m)`,
    eau: (nom: string | null) => `dans l’eau${nom ? ` — ${nom}` : ""}`,
    terre: "sur la terre ferme",
    route: (distance: string, nom: string, ref: string) => `à ${distance} — ${nom}${ref ? ` (${ref})` : ""}`,
    separateur: " ; ",
    aucune: "aucune couche à interroger.",
  },
  /** La légende de l’entité survolée ou atteinte au clavier. Les noms arrivent déjà passés par typo(). */
  legende: {
    lieu: (l: Lieu) => `${GENRE_LIEU[l.genre]}${l.population ? ` — ${nb(l.population)} habitants (OpenStreetMap)` : ""}`,
    titreStation: (nom: string) => `Station ${nom}`,
    station: (s: Station) => `niveau d’eau ${nb(s.niveau, 2)} m, le ${MESURE.date} à ${MESURE.heure} — rive ${s.rive === "île" ? "de l’île" : s.rive}`,
    ariaStation: (nom: string, niveau: number) => `Station ${nom}, ${nb(niveau, 2)} mètres`,
    pointeur: "position du pointeur",
  },
  /** Le pas final : la phrase dont chaque mot retire ou remet sa couche. */
  fin: {
    titre: "Cinq couches, une seule carte. À vous.",
    phrase: "Cette carte superpose",
    /** Avant le dernier mot de la liste (les autres sont séparés par une virgule). */
    et: " et ",
    article: { relief: "le ", eau: "l’", routes: "le ", lieux: "les ", stations: "les " } as Record<CoucheId, string>,
    nom: { relief: "relief", eau: "hydrographie", routes: "réseau routier", lieux: "lieux habités", stations: "stations de niveau d’eau" } as Record<CoucheId, string>,
    /** Mode d’emploi (paysage seulement), en trois nœuds de texte : l’espace insécable devant le deux-points est le deuxième. */
    aide: ["Activez un mot pour retirer sa couche, puis la remettre", "\u00a0", ": les autres ne bougent pas. Survolez la feuille, ou parcourez les lieux et les stations au clavier."] as Morceaux3,
    /** Devant la lecture de la sonde : « Ici : {lecture} ». */
    ici: ["Ici", "\u00a0", ": "] as Morceaux3,
  },
};
