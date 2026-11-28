/**
 * Le diaporama : la présentation de 6 minutes, en 12 diapositives simples et imagées.
 * Chaque diapo désigne un gabarit (src/modules/drs/diaporama/) et lui passe ses textes.
 * Pour modifier un texte de la présentation, c’est ici.
 *
 * Code des couleurs, partout : noir = données · bleu = référence spatiale (« où ») ·
 * rouge = information produite par l’analyse ou l’interprétation.
 */
import type { Diapo } from "../../../plateforme/types";
import type { DonneesEnsembles } from "../diaporama/Ensembles";
import { ERABLE, ARBRES, ECOLE, IDENTIFIANTS, enGeographique, enMTM7 } from "./site.ts";
import { nb } from "../../../plateforme/format.ts";

const GEO_A = enGeographique(ERABLE.position);
const MTM_A = enMTM7(ERABLE.position);
const dms = (v: number, n = 4) => nb(Math.abs(v), n);
/** « 46,7925° N · 71,2656° O » */
export const COORD_A = `${dms(GEO_A.lat)}° N · ${dms(GEO_A.lon)}° O`;
const COORD_A_COURT = `${dms(GEO_A.lat, 2)}° N · ${dms(GEO_A.lon, 2)}° O`;
const MTM_A_TEXTE = `E ${nb(MTM_A.E, 0)} m · N ${nb(MTM_A.N, 0)} m`;

const ENSEMBLES: DonneesEnsembles = {
  sur: "Le schéma à retenir",
  titre: "De la donnée à l’information",
  chapeaux: [
    "Les **données** : tout ce qu’on enregistre — des nombres, des mots, des dates.",
    "Certaines disent **où** : ce sont les **données à référence spatiale**.",
    "Leur **référence spatiale** les rattache à un lieu : des **coordonnées** ou un **identifiant**.",
    "Un **SIG** les relie par le lieu et les analyse : il en tire de l’**information**.",
    "Enregistrée, l’information redevient une donnée : le cycle recommence.",
  ],
  etiquettes: {
    donnees: "Données",
    drs: "Données à référence spatiale",
    reference: "référence spatiale",
    coordonnees: "coordonnées",
    identifiants: "identifiants",
    sig: "SIG",
    information: "Information",
    exemple: "« L’érable A peut atteindre l’école. »",
    boucle: "redevient une donnée",
  },
  pastilles: [
    { id: "valeur", texte: "12" },
    { id: "nom", texte: "érable à sucre" },
    { id: "date", texte: "17 sept. 2024" },
    { id: "coord", texte: COORD_A_COURT },
    { id: "adresse", texte: IDENTIFIANTS.adresse.split(",").slice(0, 2).join(",") },
    { id: "lot", texte: `lot ${IDENTIFIANTS.lotCadastral}` },
  ],
};

const A = ARBRES[0];
const DISTANCE_A_ECOLE = A.position.y - ECOLE.ymax;

/** Typographie française : espaces insécables avant « : » et dans « », espaces fines avant ; ? !, entre les chiffres et devant les unités. */
function typo<T>(v: T): T {
  if (typeof v === "string")
    return v
      .replace(/ :/g, "\u00a0:")
      .replace(/ ([?!;])/g, "\u202f$1")
      .replace(/« /g, "«\u00a0")
      .replace(/ »/g, "\u00a0»")
      .replace(/(\d) (\d{3})(?!\d)/g, "$1\u202f$2")
      .replace(/(\d) (\d{3})(?!\d)/g, "$1\u202f$2")
      .replace(/(\d) (m|km|°|%)(?![\p{L}])/gu, "$1\u00a0$2") as T;
  if (Array.isArray(v)) return v.map(typo) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typo(x)])) as T;
  return v;
}

const BRUT: Diapo[] = [
  {
    id: "titre",
    titre: "Les données à référence spatiale",
    gabarit: "titre",
    theme: "sombre",
    revelations: 0,
    duree: 15,
    donnees: {
      sur: "Géomatique · collégial · 6 minutes",
      titre: "Les données à référence spatiale",
      sousTitre: "et leur exploitation dans un SIG",
      objectifsTitre: "Dans six minutes, vous saurez",
      objectifs: ["reconnaître une donnée à référence spatiale ;", "dire « où » de deux façons ;", "expliquer comment un SIG en tire de l’information."],
      photo: "quebec-aerien",
    },
    notes:
      "Accueillir. Trois idées en six minutes. Montrer la photo : les arbres, les rues, les bâtiments que l’on voit peuvent tous devenir des données à référence spatiale.",
  },
  {
    id: "schema",
    titre: "Le schéma : données, référence spatiale, information",
    gabarit: "ensembles",
    theme: "papier",
    revelations: 4,
    duree: 60,
    donnees: ENSEMBLES,
    notes:
      "Le schéma du cours, à construire en cinq clics. 1) Le grand ensemble : les données. 2) Les pastilles se trient : celles qui disent où forment les données à référence spatiale — un sous-ensemble. 3) Ce qui les rend spatiales : des coordonnées ou un identifiant. 4) Le SIG les relie et produit de l’information (en rouge : ce n’est plus une donnée, c’est une conclusion). 5) Si on enregistre cette conclusion, elle redevient une donnée.",
  },
  {
    id: "douze",
    titre: "Que veut dire « 12 » ?",
    gabarit: "douze",
    revelations: 4,
    duree: 30,
    donnees: {
      sur: "Une donnée",
      titre: "Que veut dire « 12 » ?",
      valeur: "12",
      unite: " m",
      lignes: [
        { texte: "hauteur d’un **érable à sucre**", genre: "quoi" },
        { texte: `mesurée le **${ERABLE.dateMesureTexte}**`, genre: "quand" },
        { texte: COORD_A, genre: "ou" },
      ],
      legendes: [
        "Un nombre seul ne dit rien.",
        "Avec une unité, c’est une mesure.",
        "On sait **quoi**.",
        "On sait **quand**.",
        "On sait **où** : c’est une **donnée à référence spatiale**.",
      ],
      photo: "erable",
      carte: { x: 327091, y: 5184600, largeur: 2400, etiquette: "érable A" },
    },
    notes:
      "Écrire 12 au tableau : personne ne peut rien en faire. On ajoute une unité, un objet, une date… et enfin une position. C’est la position qui en fait une donnée à référence spatiale — on peut la placer sur la carte.",
  },
  {
    id: "deux-facons",
    titre: "Dire « où » : deux façons",
    gabarit: "deux-facons",
    revelations: 2,
    duree: 35,
    donnees: {
      sur: "La référence spatiale",
      titre: "Dire « où » : deux façons",
      cartes: [
        {
          photo: "gnss",
          nom: "Des coordonnées",
          texte: "Des nombres mesurés dans un système de référence.",
          exemples: [COORD_A, `${MTM_A_TEXTE} (MTM 7)`],
          icone: "epingle",
        },
        {
          photo: "plaque",
          nom: "Un identifiant",
          texte: "Un nom ou un code qui désigne un lieu connu.",
          exemples: [IDENTIFIANTS.adresse.split(",").slice(0, 2).join(","), `code postal ${IDENTIFIANTS.codePostal}`, `lot ${IDENTIFIANTS.lotCadastral}`],
          icone: "etiquette",
        },
      ],
      conclusion: "Dans les deux cas, la donnée est **rattachée à un lieu**.",
    },
    notes:
      "Les coordonnées : on mesure (GPS, arpentage) dans un système de référence. Les identifiants : on nomme (adresse, code postal, numéro de lot, nom de rue). Les deux rattachent la donnée à un lieu ; un SIG sait passer de l’un à l’autre (géocodage).",
  },
  {
    id: "systeme",
    titre: "Mêmes chiffres, autre lieu",
    gabarit: "systeme",
    revelations: 2,
    duree: 30,
    donnees: {
      sur: "Attention",
      titre: "Mêmes chiffres, autre lieu",
      coordonnees: "E 331 500 · N 5 187 200",
      lectures: [
        { nom: "lus en NAD83 (SCRS)", texte: "Le point est ici." },
        { nom: "lus en NAD27", texte: "Les mêmes chiffres désignent un point **224 m** plus loin… dans l’eau du port." },
      ],
      morale: "Des coordonnées ne veulent rien dire sans leur **système de référence**.",
    },
    notes:
      "Mêmes nombres, UTM fuseau 19N, Vieux-Port de Québec. Lus dans NAD83 (SCRS), le point est ici ; lus dans NAD27, ancien référentiel encore présent dans de vieilles cartes, ils désignent un point à 224 m. Calcul réel (grille NTv2 de RNCan). Règle : toujours noter le système de référence avec les coordonnées.",
  },
  {
    id: "fiche",
    titre: "Ce que contient une donnée à référence spatiale",
    gabarit: "fiche",
    revelations: 4,
    duree: 30,
    donnees: {
      sur: "Une donnée à référence spatiale",
      titre: "Où, quoi, quand",
      photo: "erable",
      lignes: [
        { cle: "Où", valeur: `un point · ${COORD_A}`, genre: "ou" },
        { cle: "Quoi", valeur: `érable à sucre · hauteur ${nb(ERABLE.hauteur, 0)} m`, genre: "quoi" },
        { cle: "Quand", valeur: ERABLE.dateMesureTexte, genre: "quand" },
        { cle: "Métadonnées", valeur: "qui a mesuré, comment (GPS ± 3 m, clinomètre), dans quel système (NAD83 (SCRS))", genre: "meta" },
      ],
    },
    notes:
      "Trois questions suffisent : où (la géométrie, ici un point), quoi (les attributs), quand (la date). Et la fiche de la fiche : les métadonnées, qui disent d’où vient la donnée et ce qu’elle vaut.",
  },
  {
    id: "representations",
    titre: "Représenter le territoire",
    gabarit: "representations",
    theme: "sombre",
    revelations: 2,
    duree: 35,
    donnees: {
      sur: "Représenter",
      titre: "Représenter le territoire",
      vecteur: { nom: "Vecteur", texte: "des formes : points, lignes, polygones" },
      matriciel: { nom: "Matriciel et nuage de points", texte: "une grille de cellules, ou des millions de points" },
      tuiles: [
        { id: "point", photo: "borne", nom: "Point", exemple: "une borne d’incendie", groupe: "vecteur" },
        { id: "ligne", photo: "route", nom: "Ligne", exemple: "une route", groupe: "vecteur" },
        { id: "polygone", photo: "frontenac", nom: "Polygone", exemple: "un bâtiment", groupe: "vecteur" },
        { id: "raster", nom: "Raster", exemple: "une image satellite", groupe: "matriciel" },
        { id: "nuage", photo: "lidar", nom: "Nuage de points", exemple: "un relevé lidar", groupe: "matriciel" },
      ],
    },
    notes:
      "Un même territoire, plusieurs façons de l’enregistrer. Vecteur : un point pour la borne, une ligne pour la route, un polygone pour le bâtiment. Matriciel : une grille de cellules, comme l’image satellite (10 m par cellule ici). Le lidar donne un nuage de points.",
  },
  {
    id: "couches",
    titre: "Un SIG superpose des couches",
    gabarit: "couches",
    theme: "sombre",
    revelations: 1,
    duree: 30,
    donnees: {
      sur: "Le SIG",
      titre: "Un SIG superpose des couches",
      texte: "Chaque couche est un jeu de données à référence spatiale. Le même lieu les relie.",
      couches: [
        { id: "lieux", nom: "Lieux", genre: "points" },
        { id: "routes", nom: "Routes", genre: "lignes" },
        { id: "eau", nom: "Eau", genre: "polygones" },
        { id: "relief", nom: "Relief", genre: "raster" },
        { id: "image", nom: "Image satellite", genre: "raster" },
      ],
      lieu: { x: 327091, y: 5184600, nom: "L’érable A" },
      lecture: "Au même point, chaque couche répond :",
    },
    notes:
      "Cinq couches de la région de Québec, toutes dans le même système (UTM fuseau 19N, NAD83 (SCRS)). Parce qu’elles partagent le même espace, on peut les superposer — et interroger toutes les couches au même point : c’est ce que fait un SIG.",
  },
  {
    id: "snow",
    titre: "Londres, 1854",
    gabarit: "snow",
    theme: "papier",
    revelations: 2,
    duree: 25,
    donnees: {
      sur: "La première analyse spatiale célèbre",
      titre: "Londres, 1854 : une carte contre le choléra",
      etapes: [
        "John Snow place chaque décès sur un plan : des **données à référence spatiale**.",
        "Les décès se regroupent autour d’**une pompe à eau**.",
        "**Information** : la pompe de Broad Street est en cause. On retire sa poignée.",
      ],
    },
    notes:
      "Le SIG avant l’ordinateur. Les décès (données) placés sur la carte révèlent un regroupement autour d’une pompe : l’information naît de la relation spatiale, pas d’une donnée isolée.",
  },
  {
    id: "analyse",
    titre: "Quels arbres peuvent atteindre l’école ?",
    gabarit: "analyse",
    revelations: 2,
    duree: 35,
    donnees: {
      sur: "À vous",
      titre: "Quels arbres peuvent atteindre l’école ?",
      etapes: [
        "Trois arbres, une école. Données : position et hauteur.",
        "En tombant, un arbre couvre un cercle de **rayon = sa hauteur**.",
        `**Information** : seul l’érable A (${nb(A.hauteur, 0)} m, à ${nb(DISTANCE_A_ECOLE, 0)} m de l’école) peut l’atteindre.`,
      ],
    },
    notes:
      "Faire prédire avant de cliquer. Les cercles sont calculés (zone tampon de rayon égal à la hauteur) ; leur intersection avec le bâtiment est l’information. C’est une possibilité géométrique, pas un risque réel : il faudrait l’état de l’arbre, le vent, la pente…",
  },
  {
    id: "critique",
    titre: "Garder l’esprit critique",
    gabarit: "critique",
    theme: "sombre",
    revelations: 3,
    duree: 30,
    donnees: {
      sur: "Juger",
      titre: "Garder l’esprit critique",
      photo: "gps-faux",
      questions: [
        { q: "Quelle précision ?", r: `Un GPS de poche : ± 5 m. L’érable est-il à ${nb(DISTANCE_A_ECOLE, 0)} m de l’école… ou à 3 m ?` },
        { q: "Quelle date ?", r: "Mesuré en 2024 : l’arbre a pu grandir, ou être abattu." },
        { q: "Quel système ?", r: "Lu en NAD27 plutôt qu’en NAD83 : 224 m d’écart." },
      ],
      morale: "Une information ne vaut que ce que valent ses données.",
    },
    notes: "Trois questions à poser à toute donnée avant de croire l’information qu’on en tire : précision, date, système de référence.",
  },
  {
    id: "retour",
    titre: "En résumé",
    gabarit: "ensembles",
    theme: "papier",
    revelations: 0,
    duree: 20,
    donnees: {
      ...ENSEMBLES,
      sur: "En résumé",
      titre: "Retenez ce schéma",
      depart: 4,
      chapeaux: ["La **référence spatiale** rattache les données au territoire. Le **SIG** les relie pour produire de l’**information**."],
      liens: [
        { texte: "Explorer le module en détail", href: "#/chapitre/1" },
        { texte: "Glossaire", href: "#/glossaire" },
      ],
    } satisfies DonneesEnsembles,
    notes: "Revenir au schéma, complet. Une phrase à retenir. Pour aller plus loin : le module en détail (chapitres, laboratoires, exercices).",
  },
];

export const DIAPORAMA: Diapo[] = BRUT.map((d) => ({ ...d, titre: typo(d.titre), notes: typo(d.notes), donnees: typo(d.donnees) }));
