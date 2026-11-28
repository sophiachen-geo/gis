/**
 * Textes et réglages du SCÉNARIO d’exemple, tels que le design les affiche.
 *
 * Le design (src/design/) ne garde que le vocabulaire de l’appareil de dessin : noms des vues,
 * champs du cartouche, « ligne de rappel », « fil à plomb », « fond non levé »… (liste complète
 * dans le README, « Libellés propres au design »). Tout ce qui appartient au récit d’exemple —
 * Québec et Lévis, la station du Vieux-Québec, l’heure du relevé et la marée, NAD27 / NAD83,
 * UTM 19 / MTM 7, les titres des feuilles, les positions placées à la main — est ici, groupé
 * par feuille (feuille AT-01 = expérience 1, etc.).
 *
 * Les autres textes du scénario (MODULE, EXPERIENCES, ETAPES, LECTURES, NOTIONS_SCR,
 * NOTIONS_COUCHES, COUCHES) sont dans content.ts.
 *
 * Typographie : les caractères sont ceux que le design affiche, à l’identique. INSEC (U+00A0)
 * sépare un nombre de son unité ; ailleurs, l’espace est ordinaire. Apostrophes typographiques (’),
 * primes (′), signe moins (−). Les fonctions reçoivent des nombres DÉJÀ formatés par le design
 * (nb(), distanceLisible(), dms(), metres() de content.ts). Les paires { long, court } : `court`
 * est employé quand la place manque (format compact ou dessin serré).
 */
import type { NumExperience } from "./content";

/** Espace insécable (U+00A0). */
const INSEC = "\u00a0";

/**
 * Texte composé, rendu segment par segment : le design en fait autant de nœuds de texte, comme
 * dans l’original. Ne pas fusionner les segments : Chromium ne crène pas d’un nœud à l’autre,
 * et le rendu (au pixel près) dépend de ces frontières.
 */
export type Segments = string[];

// ═════════════════════════════════════════════ cartouche (les trois feuilles) — index.tsx

/** Titre du jeu de dessins : case « Jeu de dessins » du cartouche et nom accessible de la région. */
export const JEU_DE_DESSINS = "Anatomie du territoire";

/** Par feuille (une par expérience) : titre du dessin (case « Dessin », le h1) et numéro de feuille. */
export const FEUILLES: Record<NumExperience, { dessin: string; numero: string }> = {
  1: { dessin: "Coupe A–A′", numero: "AT-01" },
  2: { dessin: "Coupe terrestre et plan", numero: "AT-02" },
  3: { dessin: "Axonométrie éclatée", numero: "AT-03" },
};

// ═════════════════════════════════════════════ feuille AT-01 — la valeur (Exp1.tsx)

/**
 * Heure du relevé (heures décimales, heure avancée de l’Est) : position de départ de la règle
 * des heures, et heure de l’axonométrie des stations. maree() (content.ts) doit y valoir VALEUR.
 */
export const HEURE_RELEVE = 7.5;

/**
 * Détail du quai : coupe de principe au droit de la station, en mètres au-dessus du zéro des
 * cartes. SCHÉMATIQUE (le quai et le fond ne sont pas relevés) ; seuls les niveaux d’eau sont à
 * l’échelle. L’échelle limnimétrique du design est dessinée de 0 à 7 m : garder `couronnement`
 * au-dessus de 7 et `zMax` au-dessus de la pleine mer.
 */
export const DETAIL_QUAI: {
  /** Bas du cadre du détail (m). */
  zMin: number;
  /** Haut du cadre du détail (m). */
  zMax: number;
  /** Altitude du dessus du quai (m). */
  couronnement: number;
  /** Épaisseur du mur de quai (m, à l’horizontale). */
  mur: number;
  /** Pied du mur (m). */
  base: number;
  /** Fond devant le quai, schématique : [distance au mur (m), altitude (m)], du mur vers le large. */
  fond: [number, number][];
} = {
  zMin: -4.6,
  zMax: 9.3,
  couronnement: 7.2,
  mur: 1.4,
  base: -4.3,
  fond: [[0, -3.2], [2.5, -3.45], [7, -4.1], [14, -4.6], [24, -5.0], [80, -5.6]],
};

/** Trait de coupe A–A′ (ouest–est, ordonnée N constante, mobile vers le nord et le sud) et coupe du territoire. */
export const TRAIT_AA = {
  /** Longueur du trait (m), grand format. */
  longueur: 9000,
  /** Longueur du trait (m), format compact. */
  longueurCompact: 5200,
  /** Abscisse de la station le long du trait, en fraction de sa longueur (grand format). */
  station: 0.27,
  /** Idem, format compact. */
  stationCompact: 0.42,
  /** Altitude du haut de la coupe (m) : au-dessus du point le plus haut que le trait rencontre. */
  zHaut: 120,
  /** Graduations des altitudes en marge de la coupe (m) ; la dernière porte l’unité. */
  graduationsZ: [0, 50, 100],
  /** Course maximale du trait de part et d’autre de la station (m). */
  course: 700,
};

/** Amorces de latitude (bord gauche) et de longitude (bord haut) du plan, en degrés décimaux. */
export const GRADUATIONS_PLAN = {
  lat: { min: 46.79, max: 46.83, pas: 0.005 },
  lon: { min: -71.3, max: -71.1, pas: 0.02, pasCompact: 0.02 },
};

/**
 * Toponymes écrits sur le plan : rive nord en haut, rive sud en bas. `x` : abscisse en fraction
 * de la largeur du plan (grand format) ; `xCompact` : idem en format compact (la rive sud s’y
 * aligne à droite).
 */
export const TOPONYMES_PLAN = {
  nord: { nom: "Québec", x: 0.12, xCompact: 0.05 },
  sud: { nom: "Lévis", x: 0.8, xCompact: 0.95 },
};

/** Noms courts des stations, sous les mâts de l’axonométrie (clé : Station.id de donnees/stations.json). */
export const NOMS_COURTS_STATIONS: Record<string, string> = {
  "neuville": "Neuville",
  "saint-nicolas": "Saint-Nicolas",
  "vieux-quebec": "Vieux-Québec",
  "lauzon": "Lauzon",
  "saint-francois": "Saint-François",
};

/**
 * Placement des étiquettes de l’axonométrie des stations, réglé à la main pour éviter les
 * chevauchements (clés : Station.id). La station principale (stationVQ) est toujours écrite à
 * gauche de son mât ; les autres sont centrées, sauf celles de `aDroite`.
 */
export const ETIQUETTES_AXO = {
  /** Étiquettes écrites à droite du mât. */
  aDroite: ["lauzon"],
  /** Noms descendus d’un cran sous le pied du mât. */
  descendues: ["saint-nicolas", "lauzon"],
};

/** Textes de la feuille AT-01. */
export const TEXTES_EXP1 = {
  /** Cadres réservés aux vues à venir ; les numéros renvoient à ETAPES (le design fait entrer le plan et la coupe à l’étape 5, l’axonométrie à l’étape 8). */
  reserve: {
    plan: "Plan · à l’étape 5",
    coupe: "Coupe A–A′ du territoire · à l’étape 5",
    axonometrie: "Axonométrie · à l’étape 8",
  },
  /** Étiquette de la station sur le plan. */
  station: { long: "Station Vieux-Québec", court: "Station" },
  /** Note 7 posée sur le plan : la référence horizontale (première ligne en capitales). */
  referenceHorizontale: ["Référence horizontale", "NAD83 (SCRS) · EPSG:4617"],
  /** Note 7 posée dans le détail : la référence verticale. */
  referenceVerticale: {
    long: ["Référence verticale", "hauteurs comptées depuis", "le zéro des cartes"],
    court: ["Réf. verticale", "zéro des cartes"],
  },
  /** Trait d’axe du détail : le zéro vertical (écrit en capitales). */
  zero: "Zéro des cartes",
  /** Sous-titre du plan. */
  planSous: {
    long: "Québec – Lévis · courbes de niveau de 50 m · le trait A–A′ se déplace : glissez-le, ou ↑ ↓",
    court: "Québec – Lévis · courbes de 50 m · trait A–A′ mobile",
  },
  /** Sous-titre de la coupe A–A′ ; `hauteurs` est l’annonce d’exagération calculée par le design (« hauteurs × 10 »). */
  coupeSous: {
    long: (hauteurs: string) => `sol : modèle numérique de terrain, mailles de 300 m, altitudes depuis le niveau moyen des mers · ${hauteurs}`,
    court: (hauteurs: string) => `sol : modèle de terrain · ${hauteurs}`,
  },
  /** Lieux nommés aux points hauts de part et d’autre de la traversée principale. */
  pointsHauts: { ouest: "Québec", est: "Lévis" },
  /** Étiquette d’un point haut sur la coupe (« Québec · point haut 98 m ») ; `z` déjà formaté. */
  pointHaut: (lieu: string, z: string): Segments => [`${lieu} · point haut `, z, INSEC, "m"],
  /** Étiquette de la traversée principale sur la coupe (« fleuve · 1,2 km ») ; `largeur` déjà formatée. */
  traversee: (largeur: string): Segments => ["fleuve · ", largeur],
  /** Fin du texte lu par le curseur du trait A–A′ ; `largeur` déjà formatée. */
  largeurTraversee: (largeur: string) => `Fleuve large de ${largeur}.`,
  /** Titre et sous-titres du détail du quai. */
  detail: {
    titre: "Détail : le quai",
    sous: {
      long: "coupe de principe au droit de la station · quai et fond non relevés · niveaux d’eau à l’échelle",
      court: "schématique · niveaux d’eau à l’échelle",
    },
  },
  /** Niveaux de marée tracés dans le détail. */
  pleineMer: { long: "pleine mer", court: "PM" },
  basseMer: { long: "basse mer", court: "BM" },
  /** Sous-titre de l’axonométrie des stations ; `heure` déjà formatée (« 7 h 30 »). */
  axoSous: {
    long: (heure: string) => `cinq stations, ${heure} · hauteurs d’eau exagérées`,
    court: "hauteurs d’eau exagérées",
  },
  /** Lecture affichée quand l’heure s’écarte de HEURE_RELEVE ; arguments déjà formatés. */
  lectureHeure: (heure: string, niveau: string) => `À ${heure}, le niveau serait de ${niveau}${INSEC}m. La valeur dépend de l’heure.`,
  /** Règle des heures : libellé et texte lu par les lecteurs d’écran. */
  regleHeure: {
    libelle: "Heure du relevé",
    valeurLue: (heure: string, niveau: string) => `${heure}, niveau ${niveau} mètres`,
  },
  /** Bouton principal, une fois la dernière étape atteinte. */
  derniereEtape: "Donnée complète",
};

// ═════════════════════════════════════════════ feuille AT-02 — les systèmes (Exp2.tsx)

/**
 * Translation moyenne NAD27 → WGS 84 pour l’est du Canada (NIMA TR 8350.2), en mètres [dX, dY, dZ] :
 * décalage du centre de l’ellipsoïde de Clarke 1866 dans la coupe méridienne (avant exagération).
 */
export const TRANSLATION_NAD27: [number, number, number] = [-22, 160, 190];

/** Textes de la feuille AT-02. */
export const TEXTES_EXP2 = {
  /** Tableau posé sur le dessin, mode B : les deux ellipsoïdes (point noir = récent, point blanc = ancien). */
  ellipsoides: {
    titre: "Deux ellipsoïdes de référence",
    colonnes: ["Ellipsoïde", "Demi-grand axe a", "1 / f"],
    recent: "GRS 80 · NAD83",
    ancien: "Clarke 1866 · NAD27",
  },
  /** Renvois 1 à 3 sous le tableau ; arguments déjà formatés. */
  renvois: {
    forme: (ecartA: string, ecartCentres: string): Segments => ["Ni la même forme, ni le même centre : ", ecartA, INSEC, "m d’écart sur a, centres distants d’environ ", ecartCentres, INSEC, "m."],
    arc: "L’ordonnée N est une longueur d’arc de méridien, comptée depuis l’équateur de chaque ellipsoïde.",
    latitudes: (ecartArc: string, lat83: string, lat27: string): Segments => [
      "Le même arc ne s’arrête pas au même endroit : ", ecartArc, INSEC, "m plus au nord sur Clarke 1866. Même N, deux latitudes : ", lat83, " et ", lat27, ".",
    ],
  },
  /** Tableau posé sur le dessin, mode C : les deux projections. */
  projections: {
    titre: "Deux Mercator transverses",
    colonnes: ["Projection", "Méridien central", "Faux est"],
    recente: "UTM fuseau 19",
    autre: "MTM fuseau 7",
  },
  /** Nom de l’eau, en bas à droite du plan du port. */
  eau: "Fleuve Saint-Laurent",
  /** Sous-titre du plan du port. */
  planSous: {
    long: "Vieux-Port de Québec, à l’échelle · les mêmes coordonnées, lues dans deux systèmes",
    court: "Vieux-Port de Québec, à l’échelle",
  },
  /** Noms des deux ellipsoïdes, près des deux points de la coupe méridienne. */
  points: { recent: "GRS 80", ancien: "Clarke 1866" },
  /** Annotations de la coupe méridienne exagérée (une ligne par entrée), côté station puis côté opposé. */
  annotations: {
    ici: ["ici, les deux surfaces", "se suivent : NAD27 est", "ajusté à l’Amérique du Nord"],
    oppose: ["à l’opposé du globe,", "elles s’écartent"],
  },
  /** Coupe méridienne : titre et annonce de l’échelle ; `k` (facteur d’exagération) déjà formaté. */
  coupeMeridienne: {
    titre: "Coupe méridienne",
    aEchelle: {
      long: "à l’échelle (× 1) : les deux tracés se confondent dans l’épaisseur du trait",
      court: "à l’échelle : les deux tracés se confondent",
    },
    exageree: {
      long: (k: string) => `figure schématique · écarts de forme et de centre exagérés × ${k}`,
      court: (k: string) => `schématique · écarts exagérés × ${k}`,
    },
  },
  /** Plaques : la même paire de coordonnées, lue dans chaque système. */
  plaques: {
    aNad83: "A · lue en NAD83",
    bNad27: "B · lue en NAD27",
    aUtm: "A · lue en UTM 19",
    cMtm: "C · lue en MTM 7",
  },
  /** Composantes du décalage A → B, sous la grande cote ; arguments déjà formatés. */
  composantes: (dN: string, dE: string): Segments => ["+ ", dN, INSEC, "m nord · + ", dE, INSEC, "m est"],
  /** Coupe le long du parallèle (mode C). */
  parallele: {
    titre: "Coupe le long du parallèle",
    sous: "de la station aux deux méridiens centraux · vraie grandeur",
    /** Méridiens centraux tracés en rouge. */
    meridienMtm: "Méridien central · MTM 7",
    meridienUtm: "Méridien central · UTM 19",
    /** Cotes ; arguments déjà formatés par nb(). */
    entreMeridiens: (km: string) => `${km}${INSEC}km entre les deux méridiens`,
    abscisseUtm: {
      long: (E: string, E0: string, d: string) => `UTM 19 : ${E} − ${E0} = ${d}${INSEC}m, donc à l’ouest de 69° O`,
      court: (E0: string, d: string) => `E − ${E0} = ${d}${INSEC}m`,
    },
    abscisseMtm: {
      long: (E: string, E0: string, d: string) => `MTM 7 : ${E} − ${E0} = + ${d}${INSEC}m, donc à l’est de 70° 30′ O`,
      court: (d: string) => `+ ${d}${INSEC}m`,
    },
    /** Flèche vers C, hors de la feuille ; `ecart` déjà formaté. */
    horsFeuille: (ecart: string): Segments => ["C est à ", ecart, " vers l’est, hors de la feuille"],
  },
  /** Nom accessible du dessin ; arguments déjà formatés. */
  ariaDessin: (E: string, N: string, ecart: string) => `Les coordonnées E ${E}, N ${N} lues dans deux systèmes : écart de ${ecart}.`,
  /** Tête de la colonne des notes. */
  rang: "Une seule paire de coordonnées",
  /** Choix du second système de lecture (groupe de deux boutons radio). */
  choix: {
    groupe: "Second système de lecture",
    B: { titre: "Lue en NAD27", precision: "même projection, autre référentiel" },
    C: { titre: "Lue en MTM 7", precision: "même référentiel, autre projection" },
  },
  /** Où tombe la lecture quand le point A a été déplacé (sinon : LECTURES[n].ou, content.ts). */
  ouDeplace: {
    eau: "Ici, la lecture NAD27 tombe dans l’eau.",
    terre: "Ici, la lecture NAD27 tombe sur la terre ferme.",
    projection: "Le décalage reste le même : il suit le point.",
  },
  /** Note de source, mode B ; `ecart` déjà formaté (écart à latitude et longitude égales, en mètres). */
  source: (ecart: string): Segments => [
    "À latitude et longitude égales, l’écart serait de ", ecart, INSEC, "m. Transformation", INSEC, ": grille NTv2 (RNCan). Décalage des centres", INSEC, ": valeur moyenne pour l’est du Canada (NIMA TR 8350.2).",
  ],
  /** Explication, mode C. */
  abscisse: "Une abscisse se compte à partir du méridien central de SA projection, auquel on attribue un faux est. Changer de projection, c’est changer d’origine : les mêmes chiffres partent d’ailleurs.",
};

// ═════════════════════════════════════════════ feuille AT-03 — les couches (Exp3.tsx, coupes.ts)

/**
 * Classes du relief, communes à l’axonométrie, à la coupe B–B′ et à la clef des teintes :
 * exactement CINQ seuils (six classes), car le design associe une teinte à chaque classe
 * (encre pour les bas, carton nu, gouache pour les hauts). À régler sur le relief de la région.
 */
export const CLASSES_RELIEF = {
  /** Seuils entre classes (m). */
  seuils: [10, 50, 100, 200, 350],
  /** Libellés des six classes (nom accessible de la clef). */
  libelles: ["moins de 10", "10 – 50", "50 – 100", "100 – 200", "200 – 350", "350 et plus"],
  /** Borne basse écrite sous chaque case de la clef. */
  bornesBasses: ["0", "10", "50", "100", "200", "350"],
  /** Une altitude représentative de chaque classe (m), pour teinter les cases de la clef. */
  representants: [5, 30, 75, 150, 275, 400],
};

/** Coupe B–B′ éclatée (ouest–est, toute la largeur de la région). */
export const COUPE_BB = {
  /** Altitude du haut de la bande du relief (m) : au-dessus du point le plus haut de la région. */
  zHaut: 760,
  /** Demi-largeur du couloir de projection des lieux et des stations sur la coupe (m). */
  couloir: 2000,
};

/** Textes de la feuille AT-03. */
export const TEXTES_EXP3 = {
  /** Sous-titre de la coupe B–B′ ; `exag` (facteur des hauteurs) et `couloirKm` déjà formatés. La longueur doit être celle de REGION. */
  coupeSous: {
    long: (exag: string | number, couloirKm: string) => `72 km d’ouest en est · relief : hauteurs × ${exag} · points à moins de ${couloirKm} km`,
    court: (exag: string | number) => `72 km d’ouest en est · relief × ${exag}`,
  },
  /** Sous-titre de l’axonométrie éclatée. */
  axoSous: {
    long: "plan tourné de 30°, hauteurs réduites · un même carroyage pour les cinq couches",
    court: "région de Québec · plan tourné de 30°",
  },
};
