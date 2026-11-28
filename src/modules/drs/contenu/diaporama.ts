/**
 * Le diaporama : la présentation de 6 à 7 minutes, en 13 diapositives simples et imagées, ancrées
 * dans le travail d’un technologue en géomatique au Québec (inventaire municipal, relevé GNSS,
 * adresse et lot, rive, cadre légal). Chaque diapo désigne un gabarit (src/modules/drs/diaporama/)
 * et lui passe ses textes. Pour modifier un texte de la présentation, c’est ici.
 *
 * Code des couleurs, partout : noir = données · bleu = référence spatiale (« où ») ·
 * rouge = information produite par l’analyse ou l’interprétation.
 * Les définitions officielles viennent de contenu/definitions-officielles.ts : citations exactes.
 * Le site, la borne, l’adresse, le lot et le terrain riverain sont FICTIFS ; les règles citées sont réelles.
 */
import type { Diapo } from "../../../plateforme/types";
import type { DonneesEnsembles } from "../diaporama/Ensembles";
import { ERABLE, IDENTIFIANTS, enGeographique, enMTM7 } from "./site.ts";
import { GARAGE, LOT, PENTE, largeurRive, distanceAuLittoral } from "./riverain.ts";
import { officielle as o } from "./definitions-officielles.ts";
import { nb } from "../../../plateforme/format.ts";

/** La borne d’incendie B-0412 : même emplacement (fictif) que le point A du site du module. */
const GEO_B = enGeographique(ERABLE.position);
const MTM_B = enMTM7(ERABLE.position);
const dms = (v: number, n = 4) => nb(Math.abs(v), n);
/** « 46,7925° N · 71,2656° O » */
export const COORD_B = `${dms(GEO_B.lat)}° N · ${dms(GEO_B.lon)}° O`;
const MTM_B_COURT = `E ${nb(MTM_B.E, 0)} · N ${nb(MTM_B.N, 0)}`;
const MTM_B_TEXTE = `E ${nb(MTM_B.E, 0)} m · N ${nb(MTM_B.N, 0)} m`;
const ADRESSE = IDENTIFIANTS.adresse.split(",").slice(0, 2).join(",");
const DIST_GARAGE = distanceAuLittoral(GARAGE.emprise);
const RIVE = largeurRive(PENTE);

const ENSEMBLES: DonneesEnsembles = {
  sur: "Le schéma à retenir",
  titre: "De la donnée à l’information",
  chapeaux: [
    "Les **données** : tout ce qu’on enregistre — des nombres, des mots, des dates.",
    "Certaines disent **où** : ce sont les **données à référence spatiale** (la norme dit : données géographiques).",
    "Leur **référence spatiale** les rattache à un lieu : des **coordonnées** ou un **identifiant** (adresse, lot).",
    "Un **SIG** les relie par le lieu et les analyse : il en tire de l’**information**.",
    "Enregistrée, l’information redevient une donnée : le cycle recommence.",
  ],
  definitions: [o("donnee"), o("donnee-geographique"), o("reference-spatiale"), o("sig"), o("information")],
  etiquettes: {
    donnees: "Données",
    drs: "Données à référence spatiale",
    reference: "référence spatiale",
    coordonnees: "coordonnées",
    identifiants: "identifiants",
    sig: "SIG",
    information: "Information",
    exemple: `« La borne la plus proche du ${ADRESSE} est à 85 m. »`,
    boucle: "redevient une donnée",
  },
  pastilles: [
    { id: "valeur", texte: "3 800 L/min" },
    { id: "nom", texte: "borne d’incendie" },
    { id: "date", texte: "17 sept. 2024" },
    { id: "coord", texte: MTM_B_COURT },
    { id: "adresse", texte: ADRESSE },
    { id: "lot", texte: `lot ${IDENTIFIANTS.lotCadastral}` },
  ],
};

/** Typographie française : espaces insécables avant « : » et dans « », espaces fines avant ; ? !, entre les chiffres et devant les unités. Les définitions officielles (citations) ne sont pas touchées. */
function typo<T>(v: T): T {
  if (typeof v === "string")
    return v
      .replace(/ :/g, "\u00a0:")
      .replace(/ ([?!;])/g, "\u202f$1")
      .replace(/« /g, "«\u00a0")
      .replace(/ »/g, "\u00a0»")
      .replace(/(\d) (\d{3})(?!\d)/g, "$1\u202f$2")
      .replace(/(\d) (\d{3})(?!\d)/g, "$1\u202f$2")
      .replace(/(\d) (m|km|°|%|L\/min)(?![\p{L}])/gu, "$1\u00a0$2") as T;
  if (Array.isArray(v)) return v.map(typo) as T;
  if (v && typeof v === "object") {
    if ("texte" in v && "source" in v && "url" in v) return v; // citation officielle : intacte
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, typo(x)])) as T;
  }
  return v;
}

const LQ = "https://www.legisquebec.gouv.qc.ca/fr/document";

const BRUT: Diapo[] = [
  {
    id: "titre",
    titre: "Cours 1 : les données à référence spatiale",
    gabarit: "titre",
    theme: "sombre",
    revelations: 0,
    duree: 15,
    donnees: {
      sur: "Cours 1 · Technologie de la géomatique · Québec · 6 minutes",
      titre: "Les données à référence spatiale",
      sousTitre: "dans un contexte de SIG",
      objectifsTitre: "Dans six minutes, vous saurez",
      objectifs: [
        "reconnaître une donnée à référence spatiale ;",
        "la localiser comme au Québec : coordonnées MTM, adresse, numéro de lot ;",
        "l’exploiter dans un SIG, dans le respect des règles.",
      ],
      photo: "quebec-aerien",
    },
    notes:
      "Accueillir. Trois idées en six minutes, tirées du travail d’un technologue en géomatique au Québec : inventaire municipal, relevé GNSS, adresse et lot, rive d’un cours d’eau, cadre légal.",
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
      "Le schéma du cours, en cinq clics, avec à droite la définition officielle de chaque notion. 1) Les données (ISO/IEC 2382). 2) Les pastilles se trient : celles qui disent où sont les données à référence spatiale ; la norme ISO 19109 les appelle données géographiques. 3) La référence spatiale (ISO 19111) : des coordonnées ou un identifiant. 4) Le SIG (ISO 19101-1) relie et analyse : il produit de l’information, en rouge. 5) Enregistrée, l’information redevient une donnée.",
  },
  {
    id: "borne",
    titre: "Que veut dire « 3 800 » ?",
    gabarit: "douze",
    revelations: 4,
    duree: 30,
    donnees: {
      sur: "Une donnée",
      titre: "Que veut dire « 3 800 » ?",
      valeur: "3 800",
      unite: " L/min",
      lignes: [
        { texte: "débit de la **borne d’incendie B-0412**", genre: "quoi" },
        { texte: "mesuré le **17 septembre 2024**", genre: "quand" },
        { texte: `${MTM_B_TEXTE} (MTM 7)`, genre: "ou" },
      ],
      legendes: [
        "Un nombre seul ne dit rien.",
        "Avec une unité, c’est une mesure.",
        "On sait **quoi** : une borne de l’inventaire municipal.",
        "On sait **quand**.",
        "On sait **où** : c’est une **donnée à référence spatiale**, prête pour le SIG de la Ville.",
      ],
      photo: "borne",
      carte: { x: 327091, y: 5184600, largeur: 2400, etiquette: "la borne B-0412" },
    },
    notes:
      "Une valeur tirée d’un inventaire municipal de bornes d’incendie (données fictives). Seule, elle ne sert à rien ; avec une unité, un objet, une date et une position relevée au GNSS dans le système de la Ville (NAD83 (SCRS), MTM fuseau 7), elle devient une donnée à référence spatiale.",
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
          texte: "Mesurées au GNSS ou à la station totale, dans un système de référence : au Québec, NAD83 (SCRS) et la projection MTM.",
          exemples: [`${MTM_B_TEXTE} (MTM 7)`, COORD_B],
          icone: "epingle",
          definition: o("coordonnee"),
        },
        {
          photo: "plaque",
          nom: "Un identifiant",
          texte: "Un code qui renvoie à un lieu déjà décrit : une adresse du Référentiel québécois des adresses, un numéro de lot du cadastre du Québec.",
          exemples: [ADRESSE, `lot ${IDENTIFIANTS.lotCadastral}`, IDENTIFIANTS.codePostal],
          icone: "etiquette",
          definition: o("identifiant-geographique"),
        },
      ],
      conclusion: "Dans les deux cas, la donnée est **rattachée à un lieu**. Le SIG passe de l’un à l’autre : c’est le **géocodage**.",
    },
    notes:
      "Coordonnées : on mesure, au GNSS ou à la station totale, dans un système de référence (NAD83 (SCRS), MTM). Identifiants : on nomme un lieu déjà décrit ailleurs — adresse (Référentiel québécois des adresses du MRNF), numéro de lot (cadastre du Québec ; Code civil, art. 3032 : le numéro de lot est la seule désignation de l’immeuble). Définitions : ISO 19111 et ISO 19112.",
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
      morale: "Avec des coordonnées, toujours noter le **système de référence** : par exemple NAD83 (SCRS) / MTM fuseau 7.",
      definition: o("referentiel-geodesique"),
    },
    notes:
      "Mêmes nombres, UTM fuseau 19N, Vieux-Port de Québec. Lus dans NAD83 (SCRS), le point est ici ; lus dans NAD27, ancien référentiel encore présent dans de vieux plans, ils désignent un point à 224 m. Calcul réel (grille NTv2 de RNCan). Les stations GNSS du MRNF donnent des positions dans NAD83 (SCRS).",
  },
  {
    id: "fiche",
    titre: "Ce que contient une donnée à référence spatiale",
    gabarit: "fiche",
    revelations: 4,
    duree: 25,
    donnees: {
      sur: "Une donnée à référence spatiale",
      titre: "Où, quoi, quand",
      photo: "borne",
      repere: { x: 760, y: 860 },
      lignes: [
        { cle: "Où", valeur: `un point · ${MTM_B_TEXTE} (MTM 7)`, genre: "ou" },
        { cle: "Quoi", valeur: "borne d’incendie B-0412 · débit 3 800 L/min", genre: "quoi" },
        { cle: "Quand", valeur: "relevée le 17 septembre 2024", genre: "quand" },
        { cle: "Métadonnées", valeur: "GNSS appuyé sur le réseau géodésique (quelques centimètres), NAD83 (SCRS), MTM fuseau 7 ; producteur : service de la géomatique de la Ville ; licence CC BY 4.0", genre: "meta" },
      ],
      definition: o("metadonnees"),
    },
    notes:
      "Trois questions suffisent : où (la géométrie, ici un point), quoi (les attributs), quand (la date). Puis les métadonnées (ISO 19115) : qui a produit la donnée, comment, avec quelle exactitude, dans quel système, sous quelle licence.",
  },
  {
    id: "representations",
    titre: "Représenter le territoire",
    gabarit: "representations",
    theme: "sombre",
    revelations: 2,
    duree: 30,
    donnees: {
      sur: "Représenter",
      titre: "Représenter le territoire",
      vecteur: { nom: "Vecteur", texte: "des formes : points, lignes, polygones" },
      matriciel: { nom: "Matriciel et nuage de points", texte: "une grille de cellules, ou des millions de points" },
      tuiles: [
        { id: "point", photo: "borne", nom: "Point", exemple: "une borne d’incendie", groupe: "vecteur" },
        { id: "ligne", photo: "route", nom: "Ligne", exemple: "une route, un cours d’eau", groupe: "vecteur" },
        { id: "polygone", photo: "frontenac", nom: "Polygone", exemple: "un bâtiment, un lot", groupe: "vecteur" },
        { id: "raster", nom: "Raster", exemple: "une image satellite, une orthophoto", groupe: "matriciel" },
        { id: "nuage", photo: "lidar", nom: "Nuage de points", exemple: "un relevé lidar (drone, avion)", groupe: "matriciel" },
      ],
    },
    notes:
      "Un même territoire, plusieurs façons de l’enregistrer. Vecteur : un point pour la borne, une ligne pour la route ou le ruisseau, un polygone pour le bâtiment ou le lot. Matriciel : une grille de cellules, comme l’image satellite (ISO 19123 : grille). Le lidar, par drone ou par avion, donne un nuage de points.",
  },
  {
    id: "couches",
    titre: "Un SIG superpose des couches",
    gabarit: "couches",
    theme: "sombre",
    revelations: 1,
    duree: 25,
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
      lieu: { x: 327091, y: 5184600, nom: "La borne B-0412" },
      lecture: "Au même point, chaque couche répond :",
      definition: o("couche"),
    },
    notes:
      "Cinq couches réelles de la région de Québec, toutes dans le même système (UTM fuseau 19N, NAD83 (SCRS)). Parce qu’elles partagent le même espace, on peut les superposer et interroger toutes les couches au même point : c’est ce que fait un SIG.",
  },
  {
    id: "loi",
    titre: "Ce que la loi encadre",
    gabarit: "loi",
    theme: "papier",
    revelations: 0,
    duree: 45,
    donnees: {
      sur: "Québec et Canada",
      titre: "Ce que la loi encadre",
      chapeau: "Chaque façon de situer une donnée a ses règles :",
      regles: [
        { titre: "Délimiter une propriété", regle: "Bornage, certificat de localisation, opérations cadastrales, canevas géodésique : réservés à l’**arpenteur-géomètre**.", source: "Québec · Loi sur les arpenteurs-géomètres, art. 34 et 35", url: `${LQ}/lc/A-23` },
        { titre: "Désigner un immeuble", regle: "Le **numéro de lot** est sa seule désignation.", source: "Québec · Code civil du Québec, art. 3032", url: `${LQ}/lc/CCQ-1991` },
        { titre: "Travailler près de l’eau", regle: "**Rive** de 10 m ou de 15 m selon la pente : une zone tampon depuis la limite du littoral.", source: "Québec · RLRQ, c. Q-2, r. 0.1, art. 4", url: `${LQ}/rc/Q-2,%20r.%200.1` },
        { titre: "Nommer les lieux", regle: "Les **noms officiels** de la Commission de toponymie sont obligatoires dans les documents de l’Administration.", source: "Québec · Charte de la langue française, art. 128", url: `${LQ}/lc/C-11` },
        { titre: "Protéger les adresses", regle: "L’**adresse** d’une personne est un renseignement personnel.", source: "Canada · Loi sur la protection des renseignements personnels, art. 3", url: "https://laws-lois.justice.gc.ca/fra/lois/P-21/" },
        { titre: "Localiser des personnes", regle: "Informer **au préalable** quand une technologie permet de localiser quelqu’un.", source: "Québec · Loi sur la protection des renseignements personnels dans le secteur privé, art. 8.1", url: `${LQ}/lc/P-39.1` },
        { titre: "Combiner des données ouvertes", regle: "**Citer la source** : CC BY 4.0 au Québec, Licence du gouvernement ouvert au Canada.", source: "Données Québec ; ouvert.canada.ca", url: "https://www.donneesquebec.ca/licence/" },
      ],
      lien: { texte: "Les textes exacts : Québec et Canada", href: "#/page/quebec" },
    },
    notes:
      "Sept règles, chacune rattachée à une façon de situer une donnée : le lot (arpenteur-géomètre, Code civil), la ligne de référence (rive), le nom de lieu (toponymie), l’adresse et la position d’une personne (lois fédérale et québécoise sur les renseignements personnels), la combinaison de sources (licences). Insister sur la première : une limite de propriété se détermine sur le terrain par un arpenteur-géomètre (Loi sur les arpenteurs-géomètres, art. 34 et 35). Textes exacts : page « Québec et Canada » du module.",
  },
  {
    id: "rive",
    titre: "Le garage empiète-t-il sur la rive ?",
    gabarit: "rive",
    revelations: 2,
    duree: 35,
    donnees: {
      sur: "À vous",
      titre: "Le garage empiète-t-il sur la rive ?",
      etapes: [
        `Données : le lot ${LOT.numero}, la maison, le garage, le ruisseau et sa limite du littoral. Pente mesurée : ${nb(PENTE, 0)} %.`,
        `Règle : pente de moins de 30 % → **rive de ${RIVE} m**. Le SIG la trace : une **zone tampon** depuis la limite du littoral.`,
        `**Information** : le garage est à ${nb(DIST_GARAGE, 1)} m de la limite du littoral ; il empiète sur la rive. À vérifier : permis, règlement municipal.`,
      ],
      definition: o("rive"),
    },
    notes:
      "Faire prédire avant de cliquer. La rive est une zone tampon (ISO 19107 : tampon) de 10 m, puisque la pente est inférieure à 30 % (RLRQ, c. Q-2, r. 0.1, art. 4). Son intersection avec le garage est l’information. Ce n’est qu’une analyse : la limite du littoral se détermine sur le terrain, et une municipalité peut appliquer une rive plus large (même article). Données fictives.",
  },
  {
    id: "critique",
    titre: "Garder l’esprit critique",
    gabarit: "critique",
    theme: "sombre",
    revelations: 4,
    duree: 35,
    donnees: {
      sur: "Juger",
      titre: "Garder l’esprit critique",
      photo: "gps-faux",
      questions: [
        { q: "Quelle exactitude ?", r: "Un récepteur GNSS seul : environ 15 m (MRNF). Appuyé sur un point géodésique : de quelques centimètres à quelques mètres. Pour une rive de 10 m, ça change tout." },
        { q: "Quelle date ?", r: "Un garage bâti après le relevé, un ruisseau qui se déplace : vérifier la date des données." },
        { q: "Quel système ?", r: "NAD27 plutôt que NAD83 (SCRS) : 224 m d’écart." },
        { q: "Qui peut trancher ?", r: "Une limite de propriété se détermine sur le terrain par un **arpenteur-géomètre**." },
      ],
      morale: "Une information ne vaut que ce que valent ses données.",
      definition: o("precision-position"),
    },
    notes:
      "Quatre questions à poser à toute donnée avant de croire l’information qu’on en tire : exactitude (chiffres du MRNF, fiche « Données GNSS »), date, système de référence, compétence légale (Loi sur les arpenteurs-géomètres, art. 34).",
  },
  {
    id: "retour",
    titre: "En résumé",
    gabarit: "ensembles",
    theme: "papier",
    revelations: 0,
    duree: 15,
    donnees: {
      ...ENSEMBLES,
      sur: "En résumé",
      titre: "Retenez ce schéma",
      depart: 4,
      definitions: undefined,
      chapeaux: ["La **référence spatiale** rattache les données au territoire. Le **SIG** les relie pour produire de l’**information** — dans le respect des règles."],
      liens: [
        { texte: "Explorer le module en détail", href: "#/chapitre/1" },
        { texte: "Québec et Canada", href: "#/page/quebec" },
        { texte: "Glossaire", href: "#/glossaire" },
      ],
    } satisfies DonneesEnsembles,
    notes: "Revenir au schéma, complet. Une phrase à retenir. Pour aller plus loin : le module détaillé, la page Québec et Canada (références officielles, textes de loi exacts) et le glossaire (définitions officielles).",
  },
  {
    id: "definitions",
    titre: "Les définitions officielles",
    gabarit: "definitions",
    theme: "papier",
    revelations: 0,
    duree: 20,
    donnees: {
      sur: "Pour aller plus loin",
      titre: "Les définitions officielles",
      chapeau:
        "Citées mot pour mot. Normes ISO : glossaire multilingue du comité ISO/TC 211, avec la norme et l’article. Lois : LégisQuébec. La norme dit « donnée géographique » ; en cours, on dit « donnée à référence spatiale ».",
      definitions: [
        o("donnee"),
        o("information"),
        o("donnee-geographique"),
        o("information-geographique"),
        o("reference-spatiale"),
        o("coordonnee"),
        o("identifiant-geographique"),
        o("src"),
        o("referentiel-geodesique"),
        o("sig"),
        o("metadonnees"),
        o("tampon"),
        o("rive"),
        o("immatriculation"),
      ],
    },
    notes: "Diapo de référence, à laisser affichée ou à faire photographier. Chaque définition est citée mot pour mot, avec sa norme ou sa loi et l’article ; le lien ouvre la fiche officielle.",
  },
];

export const DIAPORAMA: Diapo[] = BRUT.map((d) => ({ ...d, titre: typo(d.titre), notes: typo(d.notes), donnees: typo(d.donnees) }));
