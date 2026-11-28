/**
 * Textes du scénario d’exemple, tels que le design « Cabinet de géomatique » les met en scène.
 *
 * Ce fichier rassemble ce qui appartient au SCÉNARIO (la station Vieux-Québec, la valeur 4,38,
 * la table des marées, les questions murales, les verdicts, les objets exposés, les cadrages et
 * les étiquettes placées à la main) et que le design affichait jusque-là en dur. Le vocabulaire du
 * dispositif d’exposition (salle, vitrine, cartel, commandes du pupitre…) reste dans src/design/ :
 * voir README.md, « Libellés propres au design ».
 *
 * Les textes pédagogiques communs (étapes, notions, couches, lectures) sont dans ./content.ts ;
 * ce fichier les complète sans les répéter.
 *
 * Typographie — les chaînes sont reprises exactement comme le design les affichait :
 *   – apostrophe typographique (’), tiret cadratin (—), guillemets « » ;
 *   – « \u00a0 » (espace insécable, U+00A0) là où le design en portait une ;
 *   – ailleurs, une espace ORDINAIRE avant « : », « ; » ou « ? ». Le design n’ajoute l’insécable
 *     que dans les cartels et dans l’annonce de la salle 2 (fonction typo() de src/design/plan.ts).
 *     Remplacer ces espaces par des insécables change le rendu (coupures de ligne).
 * Fragments — quelques phrases sont données en tableau (type Fragments) : le design rend chaque
 * fragment comme un nœud de texte distinct, exactement comme l’original. Le navigateur crène chaque
 * nœud séparément ; fusionner les fragments en une seule chaîne déplace quelques glyphes.
 * Les positions et les cadrages sont en unités du dessin SVG ou en mètres du plan (UTM 19N NAD83).
 */
import { AMBIGUITE_GEO, MESURE, degres, distanceLisible, dms, type Couche, type EtapeId, type LectureId, type NumExperience } from "./content";
import { ID_STATION_PRINCIPALE } from "./donnees";

/** Phrase en morceaux : rendue telle quelle par React, un nœud de texte par morceau (voir l’en-tête). */
export type Fragments = readonly string[];

/** Décalage d’une étiquette par rapport à son point : dx, dy (unités du dessin) et ancrage du texte. */
export type Decalage = [dx: number, dy: number, ancre: "start" | "end"];

/** Un réglage proposé par le sélecteur du récepteur (salle 2) : deux lignes de texte par touche. */
export interface ReglageRecepteur {
  id: LectureId;
  /** Première ligne, en gras : le référentiel géodésique. */
  l1: string;
  /** Deuxième ligne : la projection et son fuseau. */
  l2: string;
}

// ═════════════════════════════════════════════ L’EXPOSITION — commun aux trois salles

/** Nom de la vitrine de chaque salle : sous les médaillons du sol et dans le nom accessible de la salle. */
export const VITRINES: Record<NumExperience, string> = { 1: "Mesures", 2: "Documents", 3: "Représentations" };

/** Le sol : la ligne incrustée est le méridien de la station mise en scène (valeur calculée). */
export const SOL = {
  /** Longitude de la station en degrés, minutes, secondes (« 71° 12′ 07″ O » pour Vieux-Québec). */
  meridien: dms(MESURE.lon, "lon"),
  /** Petite ligne au-dessus de la valeur. */
  libelle: "Méridien de la station",
  /** Nom accessible de la navigation (élément nav). */
  navigation: (meridien: string) => `Parcours de l’exposition, le long du méridien de la station (${meridien})`,
};

// ═════════════════════════════════════════════ SALLE 1 — vitrine « Mesures » : « 4,38 quoi ? »

export const SALLE1 = {
  /** Titre mural : la question posée à la salle (« 4,38 quoi ? »). */
  question: [MESURE.valeurTexte, " quoi\u00a0?"] as Fragments,

  /** Libellé de chaque poussoir du pupitre (repris en minuscules sous la touche « Suivant »). */
  boutons: {
    valeur: "Valeur",
    unite: "Unité",
    grandeur: "Grandeur",
    temps: "Date et heure",
    lieu: "Lieu",
    coordonnees: "Coordonnées",
    scr: "Système de référence",
    contexte: "Voisinage",
  } as Record<EtapeId, string>,

  /** Message affiché à la place de l’annonce quand on appuie sur « Voisinage » trop tôt. */
  voisinageImpossible:
    "Voisinage : impossible pour l’instant. Il faut des coordonnées (5) et un système de référence (6) pour placer la mesure parmi ses voisines.",

  /** La phrase à trous, sous le cartel. Chaque blanc porte le numéro de sa pièce. */
  enonce: {
    /** Pour chaque blanc : le nom lu par les lecteurs d’écran (« [nom : inconnu] ») et sa largeur minimale (ch). */
    trous: {
      grandeur: { nom: "grandeur", large: 6 },
      unite: { nom: "unité", large: 2.6 },
      temps: { nom: "date et heure", large: 7 },
      lieu: { nom: "lieu", large: 7 },
      coordonnees: { nom: "coordonnées", large: 8 },
      scr: { nom: "système de référence", large: 7 },
    },
    /** Mots qui remplissent les blancs « date et heure » et « lieu » (les autres viennent de MESURE). */
    temps: [MESURE.date, " à ", MESURE.heure] as Fragments,
    lieu: ["la station ", MESURE.station] as Fragments,
    /** Liaisons entre les blancs, dans l’ordre de la phrase. */
    apresGrandeur: "\u00a0: ",
    apresUnite: ", le ",
    apresTemps: ", à ",
    apresLieu: ", par ",
    apresCoordonnees: ", dans le système ",
    fin: ".",
  },

  /** Les trois verdicts (OUI / NON) sous la phrase. */
  verdicts: {
    libelle: "Ce que l’on peut faire de la valeur",
    mesurable: "C’est une mesure",
    datee: "On peut la dater",
    cartographiable: "Un SIG peut la cartographier",
  },

  /** Annonce sous la vitrine. */
  annonce: {
    /** Quand la donnée est complète. */
    complete: "Décrite, datée, localisée, rattachée à un système : une donnée à référence spatiale.",
    /** Sinon : la consigne et le compte des pièces posées. */
    consigne: (n: number) => `Appuyez dans l’ordre que vous voulez : chaque bouton pose ou retire une pièce. ${n} sur 7.`,
  },

  /** Nom accessible du groupe des sept poussoirs. */
  poussoirs: "Composantes de la donnée — appuyez dans l’ordre que vous voulez",

  /** Noms des trois objets de la vitrine (étiquettes, en gras). */
  objets: { echelle: "Échelle limnimétrique", carte: "Carte", documents: "Documents" },

  /** Objet A — l’échelle limnimétrique : état dans l’étiquette, description accessible, mots gravés. */
  echelle: {
    etat: {
      complete: `— ${MESURE.valeurTexte} m d’eau au-dessus du zéro des cartes.`,
      uniteSeule: "— graduée en mètres. Des mètres de quoi ?",
      grandeurSeule: `— de l’eau au-dessus du zéro. Mais ${MESURE.valeurTexte} quoi ?`,
      nue: "— une règle nue, un index.",
    },
    aria: (decrit: string) => `Échelle limnimétrique fixée à un quai, index sur ${MESURE.valeurTexte} : ${decrit}.`,
    unite: "graduée en mètres",
    sansUnite: "sans graduation chiffrée",
    grandeur: "de l’eau jusqu’à l’index, au-dessus du zéro des cartes",
    sansGrandeur: "aucune eau dessinée",
    temps: (basseMer: string, pleineMer: string) => `zone de marnage du jour, de ${basseMer} à ${pleineMer} mètres`,
    lieu: `plaque : station ${MESURE.station}`,
    sansLieu: "plaque de station vide",
    gravures: { quai: "quai", zero: "zéro des cartes", niveau: "niveau d’eau", pleineMer: "pleine mer", basseMer: "basse mer", station: "Station" },
  },

  /** Objet B — les documents de la station : table des marées et repère géodésique. */
  documents: {
    /** Étiquette : documents présents, ou emplacements vides. */
    etat: { marees: "marées du jour (valeurs d’exemple)", repere: "repère géodésique", vides: "— emplacements vides." },
    aria: (decrit: string) => `Documents de la station : ${decrit}.`,
    temps: `table des marées du ${MESURE.date}, ${MESURE.heure} : ${MESURE.valeurTexte} mètres`,
    sansTemps: "emplacement vide pour la table des marées",
    repere: (coordonnees: string, systeme: string) => `repère géodésique ; ${coordonnees} ; ${systeme}`,
    coordonnees: `coordonnées ${degres(MESURE.lat, "lat")}, ${degres(MESURE.lon, "lon")}`,
    sansCoordonnees: "coordonnées inconnues",
    systeme: `système ${MESURE.scr.datumNom}`,
    sansSysteme: "système inconnu",
    sansRepere: "emplacement vide pour le repère géodésique",
    /** Lignes de la table des marées (heures décimales, HAE) ; la ligne surlignée est l’heure de la mesure. */
    heures: [6, 7, 7.5, 8, 9],
    heureMesure: 7.5,
    gravures: { tableVide: "date ? heure ?", repereHaut: "REPÈRE", repereBas: "GÉODÉSIQUE", coordonneesVides: "coordonnées ?", systemeVide: "système ?" },
  },

  /** Objet C — la carte : ce qu’un SIG peut dessiner à chaque état. */
  carte: {
    /** État dans l’étiquette, selon ce que la carte peut montrer. */
    etats: {
      vide: "— rien à dessiner.",
      nom: "— un nom, pas encore un point.",
      ambigue: `— deux endroits possibles, à ${distanceLisible(AMBIGUITE_GEO.ecart)} l’un de l’autre.`,
      point: "— un point, sans ambiguïté.",
      voisinage: "— cinq stations : la marée remonte le fleuve.",
    },
    /** Feuille blanche, sans aucune position. */
    vide: { aria: "Feuille blanche : aucune position, rien à dessiner.", texte: "Aucune position\u00a0: rien à dessiner." },
    /** Feuille blanche, avec seulement le nom de la station. */
    nom: { aria: "Feuille blanche : un nom de lieu, mais aucun point à dessiner.", valeur: `«\u00a0${MESURE.station}\u00a0»`, texte: "Un nom. Pas encore un point." },
    /** Carte de la région : description accessible (les stations sont jointes par « ; »). */
    region: (stations: string) => `Carte de la région : ${stations}.`,
    stationRegion: (nom: string, niveau: string) => `${nom}, ${niveau} mètres`,
    /** Vue rapprochée : coordonnées sans système. */
    ambigue: `Vue rapprochée du quai : deux endroits possibles pour la même latitude et la même longitude, à ${distanceLisible(AMBIGUITE_GEO.ecart)} l’un de l’autre selon le système de référence.`,
    /** Plan du port : la mesure placée. */
    point: "Plan du port : la mesure est placée sur le quai, sans ambiguïté.",
    /** Étiquettes des niveaux sur la carte de la région, placées à la main (par identifiant de station). Défaut : [0, −14, "start"]. */
    decalages: {
      neuville: [6, -14, "start"],
      "saint-nicolas": [2, 34, "start"],
      "vieux-quebec": [-16, 30, "end"],
      lauzon: [14, -10, "start"],
      "saint-francois": [-14, 34, "end"],
    } as Record<string, Decalage>,
    /** Station mise en évidence (point noir, chiffre plus grand). */
    stationIci: ID_STATION_PRINCIPALE,
    /** Cadrage du plan du port (m) : centre décalé de la station, largeur. */
    cadrageQuai: { dx: 110, dy: 60, largeur: 1050 },
    /** Largeur de la loupe sur les deux lectures NAD83 / NAD27 (m). */
    largeurLoupe: 210,
  },
};

// ═════════════════════════════════════════════ SALLE 2 — vitrine « Documents » : « Mêmes coordonnées. Même endroit ? »

export const SALLE2 = {
  /** Titre mural. */
  question: "Mêmes coordonnées. Même endroit\u00a0?",

  /** La note où l’on a relevé les coordonnées (colonne de gauche). */
  releve: {
    titre: "Relevé sur la carte",
    aria: (E: string, N: string) => `Coordonnées relevées sur la carte : abscisse ${E}, ordonnée ${N}`,
  },

  /** Cartel affiché avant le vote. */
  cartelDepart: {
    titre: "Une carte, un récepteur, les mêmes chiffres",
    texte:
      "On relève sur la carte les coordonnées de la station. On les saisit dans un récepteur réglé sur un autre système géodésique, le NAD27, puis on le suit. Arrive-t-on à la station ?",
  },
  /** Titre du cartel quand le récepteur est réglé comme la carte (lecture A). */
  cartelMemeSysteme: "Le même système des deux côtés",

  /** Noms des deux objets de la vitrine. */
  objets: { carte: "Carte", recepteur: "Récepteur GNSS" },

  /** Objet A — la feuille de carte. */
  carte: {
    etatAvant: "— A : la station, là où ses coordonnées ont été relevées.",
    etatApres: "— A : le point reporté sur la carte. B : là où mène le récepteur.",
    /** Répétition de la note de marge dans l’étiquette, visible seulement sous 560 px. */
    noteEtroite: " Note de marge : système géodésique NAD83 (SCRS), projection UTM, fuseau 19N.",
    aria: (largeur: string) =>
      `Carte du port, large de ${largeur}, établie en NAD83 (SCRS), projection UTM fuseau 19N. Point A : les coordonnées reportées sur la carte, à la station.`,
    ariaB: (systeme: string, format: string, ecart: string, dehors: boolean) =>
      ` Point B : là où mène le récepteur réglé sur ${systeme}, ${format}, à ${ecart} de A${dehors ? ", hors de la carte" : ""}.`,
    horsCarte: "B est hors de la carte",
    /** Note de marge de la feuille : le système dans lequel la carte est établie. */
    margeSysteme: "Système géodésique : NAD83 (SCRS)",
    margeProjection: "Projection UTM, fuseau 19N",
    /** Cadrage de départ (m) : décalage vers le nord du centre A–B, largeur. */
    cadrageQuai: { dy: 40, largeur: 980 },
  },

  /** Objet B — le récepteur GNSS. */
  recepteur: {
    etat: (systeme: string, format: string) => `— réglé sur ${systeme}, ${format}.`,
    aria: (E: string, N: string, systeme: string, format: string) =>
      `Récepteur GNSS. Aller au point : abscisse ${E}, ordonnée ${N}. Réglage : système ${systeme}, format ${format}.`,
    allerAuPoint: "ALLER AU POINT",
    systeme: "Système",
    marque: "RÉCEPTEUR GNSS",
  },

  /** Les trois réglages du sélecteur, dans l’ordre des touches. */
  reglages: [
    { id: "A", l1: "NAD83", l2: "UTM 19N" },
    { id: "B", l1: "NAD27", l2: "UTM 19N" },
    { id: "C", l1: "NAD83", l2: "MTM 7" },
  ] as ReglageRecepteur[],
  /** Troisième ligne de la touche A. */
  commeLaCarte: "comme la carte",

  /** Bloc résultat sous la vitrine. */
  ecart: "Entre A et B",
  avantVote: "La carte est établie en NAD83. Le récepteur est réglé sur NAD27. Les chiffres, eux, sont les mêmes.",

  /** Verdict, après le vote, selon le réglage et la réponse donnée. */
  verdicts: {
    memeSysteme: "Récepteur réglé comme la carte : il mène à la station. C’est le seul cas où la réponse est OUI.",
    oui: (ecart: string) => `Vous aviez répondu OUI. Eh non : les mêmes chiffres mènent à ${ecart} de la station.`,
    non: (ecart: string) => `Vous aviez répondu NON. Bien vu : les mêmes chiffres mènent à ${ecart} de la station.`,
  },

  /** Annonce sous la vitrine (passée par typo()). */
  annonce: {
    avantVote: "Le récepteur mène-t-il à la station ? Répondez d’abord, à main levée.",
    horsCarte: (ecart: string, largeur: string) =>
      `Même en reculant jusqu’à la région, B reste hors de la carte : il est à ${ecart} de A, et la carte ne couvre que ${largeur}.`,
  },

  /** Pupitre avant le vote : la question et le sens de chaque réponse. */
  vote: { question: "— les mêmes chiffres, le même endroit ?", oui: "même endroit", non: "deux endroits" },

  /** Pupitre après le vote : le sélecteur de réglage et les deux bouts du levier. */
  reglage: { titre: "Réglage du récepteur", sousTitre: "— système et format" },
  levier: { proche: "le quai", loin: "la région" },

  /**
   * Mesure du corps : l’écart traduit en minutes de marche ou de route (src/design/plan.ts).
   * Les vitesses sont en mètres par minute et doivent rester d’accord avec les hypothèses écrites.
   */
  corps: {
    memeEndroit: "au même endroit, au mètre près",
    marcheMParMinute: 80, // 4,8 km/h
    routeMParMinute: 1500, // 90 km/h
    uneMinute: "environ une minute de marche",
    minutesMarche: (n: number) => `environ ${n} minutes de marche`,
    hypotheseMarche: "à pied, à 4,8 km/h",
    minutesRoute: (n: number) => `environ ${n} minutes de route`,
    uneHeure: "près d’une heure de route",
    heuresRoute: (h: string) => `environ ${h} heures de route`,
    hypotheseRoute: "en voiture, à 90 km/h",
  },
};

// ═════════════════════════════════════════════ SALLE 3 — vitrine « Représentations » : « De quoi est faite une carte ? »

export const SALLE3 = {
  /** Titre mural. */
  question: "De quoi est faite une carte\u00a0?",

  /** Géométrie de chaque couche, en toutes lettres (poignées et note du cartel). */
  geometries: { cellules: "cellules", polygones: "polygones et lignes", lignes: "lignes", points: "points" } as Record<Couche["geometrie"], string>,

  /** Nom accessible de la pile en vue éclatée. */
  pileEclatee: "Pile éclatée de cinq plaques",
  /** Nom accessible de la liste des poignées. */
  poignees: "Les cinq plaques, de haut en bas",

  /** Pas de la sonde au clavier (m ; Maj × 10), à l’échelle de la région. */
  pasSonde: 600,

  /**
   * Paliers de l’hypsométrie (m) : bornes des six teintes de TEINTES_RELIEF (src/design/plan.ts).
   * Réglés pour le relief de la région ; toujours cinq bornes croissantes.
   */
  paliersRelief: [10, 75, 150, 300, 450] as [number, number, number, number, number],

  /** Ce que la sonde lit sur chaque plaque. */
  lecture: {
    horsGrille: "hors de la grille",
    altitude: (m: string) => `altitude de ${m} m`,
    eau: (nom: string) => `dans l’eau — ${nom}`,
    planEau: "plan d’eau",
    terre: "sur la terre ferme",
    routePrincipale: "une route principale",
    aucuneRoute: "aucune route",
    /** « nom, à distance » : routes et lieux habités. */
    aDistance: (quoi: string, distance: string) => `${quoi}, à ${distance}`,
    station: (nom: string, niveau: string, distance: string) => `${nom} : ${niveau} m, à ${distance}`,
  },
};
