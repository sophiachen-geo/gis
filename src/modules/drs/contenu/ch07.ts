/**
 * Chapitre 7 — Dans un SIG : superposer et relier les données.
 * Tous les résultats cités dans le texte (distances, sélections, jointures, relations) sont
 * calculés à partir des données fictives du site (figures/ch07/donnees.ts) par le module pur
 * figures/ch07/analyse.ts : rien n’est écrit en dur.
 */
import type { Chapitre, Terme } from "../../../plateforme/types";
import { nb, m, couple } from "../../../plateforme/format";
import { aireRect, distancePointRect } from "../../../geometrie/plan.ts";
import { ARBRES_7, BATIMENTS, ESSENCES, SECTEURS, RESEAU, TERRAIN_7, CENTRE_ECOLE, ORIGINE_RESEAU, COLONNES } from "../figures/ch07/donnees.ts";
import {
  requeteEssence, requeteProximite, jointurePlusProche, jointureDenombrement, direction, secteursContenant, secteursIntersectes, voisinage,
  pointDeContact, itineraire, indicePlusProcheVoisin, colonnesCommunes,
} from "../figures/ch07/analyse.ts";
import type { DonneesJointure } from "../figures/ch07/Jointure";
import type { DonneesRelations } from "../figures/ch07/Relations";
import type { DonneesComposantes } from "../figures/ch07/Composantes";
import type { DonneesCouches } from "../figures/ch07/Couches";

// ───────────────────────────────────────────── valeurs calculées citées dans le texte

const arbre = (id: string) => ARBRES_7.find((a) => a.id === id)!;
const bat = (id: string) => BATIMENTS.find((b) => b.id === id)!;
const sect = (id: string) => SECTEURS.find((s) => s.id === id)!;
const N = 10;
const ERABLES = requeteEssence(ARBRES_7, "érable");
const PROCHES = requeteProximite(ARBRES_7, BATIMENTS, N);
const JP = jointurePlusProche(ARBRES_7, BATIMENTS);
const JC = JP.find((x) => x.id === "C")!;
const C_ECOLE = distancePointRect(arbre("C").position, bat("B-1").emprise);
const A_ECOLE = distancePointRect(arbre("A").position, bat("B-1").emprise);
const JD = jointureDenombrement(BATIMENTS, ARBRES_7, N);
const C_COMPTE = JD.filter((x) => x.arbres.includes("C")).map((x) => x.id);
const DIR_C = direction(CENTRE_ECOLE, arbre("C").position);
const INTER_GYM = secteursIntersectes(bat("B-2").emprise, SECTEURS);
const VOIS_S2 = voisinage(sect("S2"), SECTEURS);
const CONTACT = pointDeContact(sect("S2").emprise, sect("S3").emprise)!;
const NOEUD = (nom: string) => RESEAU.noeuds.findIndex((x) => x.nom === nom);
const IT_GARDERIE = itineraire(RESEAU, ORIGINE_RESEAU, NOEUD("Porte de la garderie"));
const IT_GYM = itineraire(RESEAU, ORIGINE_RESEAU, NOEUD("Porte du gymnase"));
const SURFACE = aireRect(TERRAIN_7);
const BOISE = ARBRES_7.filter((a) => secteursContenant(a.position, SECTEURS)[0]?.id === "S3");
const COUR = ARBRES_7.filter((a) => !BOISE.includes(a));
const IND_BOISE = indicePlusProcheVoisin(BOISE.map((a) => a.position), SURFACE);
const IND_COUR = indicePlusProcheVoisin(COUR.map((a) => a.position), SURFACE);
const IND_TOUS = indicePlusProcheVoisin(ARBRES_7.map((a) => a.position), SURFACE);
const liste = (l: string[]) => l.join(", ");
const COMMUNES_AB = colonnesCommunes(COLONNES.arbres, COLONNES.batiments);
const rapport = (v: number) => nb(v, 2);

// ───────────────────────────────────────────── scénarios des figures

const JOINTURE: DonneesJointure = {
  operation: "requete-attributaire",
  inspecte: "C",
  matrice: {
    legende: "Opération — choisissez une case",
    requete: ["Requête", "sélectionne des lignes"],
    jointure: ["Jointure", "ajoute des colonnes"],
    attributaire: ["Attributaire", "par les valeurs"],
    spatiale: ["Spatiale", "par la position"],
  },
  operations: {
    "requete-attributaire": {
      libelle: "essence = valeur",
      expression: "Arbres dont « essence » = '{valeur}'",
      resultat: "{k} sur {total} arbres sélectionnés : {liste}",
    },
    "requete-spatiale": {
      libelle: "à N m ou moins d’un bâtiment",
      expression: "Arbres situés à {n} m ou moins de l’emprise d’au moins un bâtiment",
      resultat: "{k} sur {total} arbres sélectionnés : {liste}",
    },
    "jointure-attributaire": {
      libelle: "arbres + essences, par la clé « essence »",
      expression: "Arbres ← essences, là où arbres.essence = essences.essence",
      resultat: "{total} arbres reçoivent nom_latin et feuillage — clé commune : {cle}",
    },
    "jointure-spatiale": {
      libelle: "arbres + bâtiments, par la proximité",
      expression: "Pour chaque arbre : le bâtiment dont l’emprise est la plus proche",
      resultat: "{total} arbres reçoivent id_bat et distance : une relation qu’aucun attribut ne contenait",
    },
  },
  denombrement: {
    expression: "Pour chaque bâtiment : les arbres situés à {n} m ou moins de son emprise",
    resultat: "{nbBat} bâtiments reçoivent nb_arbres et arbres ; rattachements : {compte}",
  },
  sens: { legende: "Règle de la jointure spatiale", plusProche: "arbre ← bâtiment le plus proche", denombrement: "bâtiment ← arbres à N m ou moins" },
  parametres: { valeur: "Valeur cherchée", distance: "Distance N" },
  tables: {
    arbres: "Jeu A — arbres (points)",
    batiments: "Jeu B — bâtiments (zones)",
    essences: "Catalogue des essences — sans géométrie",
    unites: "Hauteur et distance en mètres. Colonnes « + » : ajoutées par la jointure.",
  },
  titresCourts: { arbres: "Jeu A — arbres", batiments: "Jeu B — bâtiments" },
  communes: { titre: "Colonnes communes", arbresBatiments: "arbres × bâtiments", arbresEssences: "arbres × essences", aucune: "aucune" },
  legende: { donnees: "données : arbres, emprises", resultat: "résultat calculé" },
};

const COMPOSANTES: DonneesComposantes = {
  legende: "Composante",
  tous: "Toutes",
  centre: "Données à référence spatiale",
  table: "Inventaire des arbres",
  plan: "Arbres et emprise de l’école",
  derive: "distance_ecole",
  composantes: [
    {
      id: "materiel",
      nom: "Matériel",
      instances: [
        { nom: "Récepteur GNSS", role: "mesure la position de chaque arbre", cible: "geometrie" },
        { nom: "Serveur", role: "conserve les tables, les sert aux postes", cible: "table" },
      ],
    },
    {
      id: "logiciels",
      nom: "Logiciels",
      instances: [
        { nom: "QGIS", role: "interroge, joint, analyse, affiche", cible: "plan" },
        { nom: "Base de données spatiale", role: "stocke géométries et attributs ensemble", cible: "donnees" },
      ],
    },
    {
      id: "methodes",
      nom: "Méthodes et processus",
      instances: [
        { nom: "Protocole d’inventaire", role: "fixe les champs, les unités, la date", cible: "structure" },
        { nom: "Analyse de proximité", role: "calcule la distance arbre–école", cible: "derive" },
      ],
    },
    {
      id: "personnes",
      nom: "Personnes",
      instances: [
        { nom: "Arboriste", role: "identifie l’essence, mesure la hauteur", cible: "attributs" },
        { nom: "Technicienne en géomatique", role: "structure, interroge, vérifie", cible: "donnees" },
      ],
    },
  ],
  agitSur: "agit sur",
  cibles: { geometrie: "la géométrie (points)", table: "les tables", plan: "le plan affiché", attributs: "les valeurs d’attributs", derive: "la colonne calculée", donnees: "l’ensemble des données", structure: "la structure de la table" },
};

const COUCHES: DonneesCouches = {
  stockage: "Stockage — tables de la base",
  carte: "Carte — couches affichées",
  apercu: "Aperçu des couches cochées",
  lignes: "lignes",
  tables: {
    arbres: "arbres",
    batiments: "batiments",
    essences: "essences",
    jointure: "arbres_bat",
  },
  descriptions: {
    arbres: "points · id_arbre, essence, hauteur, date_mesure",
    batiments: "zones · id_bat, nom, usage, etages",
    essences: "aucune géométrie · essence, nom_latin, feuillage",
    jointure: "points · produite par la jointure spatiale",
  },
  couches: [
    { id: "arbres", nom: "Tous les arbres", source: ["arbres"], definition: "vue sur « arbres » : toutes les lignes, un point par arbre" },
    { id: "erables", nom: "Érables", source: ["arbres"], definition: "vue sur la même table : filtre « essence » = 'érable'" },
    { id: "hauteur", nom: "Hauteur des arbres", source: ["arbres"], definition: "même table, autre symbole : cercle proportionnel à la hauteur" },
    { id: "batiments", nom: "Bâtiments", source: ["batiments"], definition: "vue sur « batiments » : emprises hachurées" },
    { id: "liens", nom: "Arbre → bâtiment le plus proche", source: ["jointure"], definition: "nouvelle table issue de la jointure spatiale, affichée comme une couche" },
  ],
  sansCouche: "aucune couche : table sans géométrie, utilisée par les jointures",
  jointure: "jointure spatiale de « arbres » et « batiments »",
};

const RELATIONS: DonneesRelations = {
  legende: "Relation spatiale",
  sujet: "Cliquez une entité du plan pour changer de sujet.",
  relations: {
    localisation: { nom: "Localisation", question: "Où se trouve l’arbre {id} ?", operation: "coordonnées enregistrées dans le repère local", donnee: true },
    distance: { nom: "Distance", question: "À quelle distance de l’école se trouve l’arbre {id} ?", operation: "distance minimale du point à l’emprise" },
    direction: { nom: "Direction", question: "Dans quelle direction se trouve l’arbre {id}, vu du centre de l’école ?", operation: "azimut depuis le nord, dans le sens horaire ; huit secteurs" },
    proximite: { nom: "Proximité", question: "Quel bâtiment est le plus proche de l’arbre {id} ?", operation: "distances à toutes les emprises, puis la plus petite" },
    inclusion: { nom: "Inclusion", question: "Dans quel secteur d’entretien se trouve l’arbre {id} ?", operation: "point dans un polygone" },
    intersection: { nom: "Intersection", question: "Quels secteurs l’emprise du bâtiment {id} recoupe-t-elle ?", operation: "points communs à deux zones, et aire commune" },
    adjacence: { nom: "Adjacence", question: "Quels secteurs sont adjacents au secteur {id} ?", operation: "limite commune de longueur non nulle ; un coin ne suffit pas" },
    connectivite: { nom: "Connectivité", question: "Peut-on aller de la porte de l’école à « {id} » par les sentiers ?", operation: "parcours du réseau ; plus court chemin" },
    distribution: { nom: "Distribution", question: "Les arbres du semis « {id} » sont-ils regroupés ou dispersés ?", operation: "distance moyenne au plus proche voisin, comparée à un semis aléatoire de même densité" },
  },
  libelles: {
    sujet: "Sujet",
    question: "Question",
    operation: "Opération",
    resultat: "Résultat",
    donnee: "donnée enregistrée",
    information: "information produite",
    aucun: "aucun",
    nonRelie: "non relié au réseau de la cour",
    volOiseau: "à vol d’oiseau",
    parReseau: "par les sentiers",
    coinSeulement: "contact par un coin seulement",
    observee: "observée",
    attendue: "attendue si aléatoire",
    regroupement: "tendance au regroupement",
    dispersion: "tendance à la dispersion",
    rapport: "rapport",
    aire: "aire commune",
    azimut: "azimut",
  },
  semis: { boise: "boisé (S3)", cour: "reste de la cour", tous: "tous les arbres" },
};

// ───────────────────────────────────────────── chapitre

export const chapitre: Chapitre = {
  numero: 7,
  id: "dans-un-sig",
  titre: "Dans un SIG : superposer et relier les données",
  titreCourt: "La superposer",
  question: "Comment l’espace permet-il de relier des données qui n’ont rien en commun ?",
  objectifs: [3],
  blocs: [
    {
      type: "texte",
      texte:
        "Jusqu’ici, la leçon a examiné les données une à une : leur référence spatiale, leurs composantes, leurs formes. Ce chapitre change d’échelle. Il place les données à référence spatiale dans le système qui les exploite, le [[sig|système d’information géographique]], et montre ce que leur dimension spatiale y rend possible : relier, interroger et analyser des données qui, sans elle, resteraient étrangères les unes aux autres.",
    },

    { type: "intertitre", texte: "Un SIG est un système, pas un logiciel", id: "systeme" },
    {
      type: "texte",
      texte:
        "On confond souvent le SIG avec le logiciel qui affiche des cartes. Un système d’information géographique est plus large : c’est un **système organisé** où des données, du matériel, des logiciels, des personnes, des méthodes et des processus concourent à acquérir, structurer, gérer, interroger, intégrer, analyser et communiquer de l’information géographique [ref:dibiase-nature] [ref:gist-bok-2006]. Retirez une composante et le système cesse de fonctionner : un logiciel sans données ne produit rien ; des mesures prises sans protocole ne sont pas comparables ; une analyse sans personne pour la formuler et l’interpréter ne répond à aucune question.",
    },
    {
      type: "definition",
      terme: "Système d’information géographique (SIG)",
      texte:
        "Système organisé de données à référence spatiale, de matériel, de logiciels, de personnes, de méthodes et de processus, qui permet d’acquérir, de structurer, de gérer, d’interroger, d’intégrer, d’analyser et de communiquer de l’information géographique.",
      source: "Définition pédagogique, d’après [ref:dibiase-nature] et [ref:gist-bok-2006].",
    },
    {
      type: "note",
      texte:
        "La liste des composantes varie d’un manuel à l’autre : certains ajoutent le réseau, d’autres fondent méthodes et processus. C’est une **présentation pédagogique**, pas une norme. Ce qui compte est l’idée de système : des éléments différents, organisés autour des données.",
    },
    {
      type: "figure",
      figure: "ch07-sig",
      numero: "7.1",
      titre: "Un SIG, composante par composante, autour des données de la cour",
      legende:
        "Au centre, la composante informationnelle : l’inventaire des arbres (table et points) et l’emprise de l’école. Autour, des instances concrètes des autres composantes, chacune reliée à ce sur quoi elle agit. Choisissez une composante pour suivre ses liens. La colonne calculée (encre rouge) est une information produite par l’analyse.",
      donnees: COMPOSANTES,
      nature: "illustration",
    },
    {
      type: "liste",
      items: [
        "**Données** — l’inventaire des arbres de la cour et les emprises des bâtiments : des données à référence spatiale, avec leur géométrie, leurs attributs, leur date et leurs [[metadonnees|métadonnées]].",
        "**Matériel** — le récepteur GNSS qui mesure la position de chaque arbre ; le serveur qui conserve les tables et les rend accessibles aux postes de travail.",
        "**Logiciels** — QGIS, qui interroge, joint, analyse et affiche les données [ref:qgis-introduction] ; la base de données spatiale qui stocke les géométries avec leurs attributs.",
        "**Personnes** — l’arboriste qui identifie l’essence et mesure la hauteur ; la technicienne en géomatique qui structure les données, formule les requêtes et vérifie les résultats.",
        "**Méthodes et processus** — le protocole d’inventaire, qui fixe les champs, les unités, la précision visée et la date de mesure ; l’analyse de proximité, qui calcule la distance de chaque arbre à un bâtiment.",
      ],
    },
    {
      type: "plusLoin",
      titre: "Systèmes d’information géographique et science de l’information géographique",
      blocs: [
        {
          type: "texte",
          texte:
            "En 1992, Michael Goodchild propose de distinguer les **systèmes** d’information géographique, qui sont des outils, de la **science** de l’information géographique (*geographical information science* dans l’article, couramment abrégée GIScience) [ref:goodchild-1992]. Celle-ci étudie les questions fondamentales que soulève l’usage de ces outils : comment représenter le monde géographique dans un ordinateur, comment mesurer et propager l’incertitude, quelles opérations d’analyse spatiale sont valides, comment les personnes perçoivent l’espace et raisonnent à son sujet.",
        },
        {
          type: "texte",
          texte:
            "La distinction éclaire ce chapitre. Exécuter une [[jointure-spatiale]] dans un logiciel relève du SIG. Se demander si « le bâtiment le plus proche » est la bonne mesure de proximité pour une question donnée, et avec quelle exactitude cette distance est connue, relève de la science de l’information géographique — le chapitre 9 y revient. Le *GIS&T Body of Knowledge* organise ce champ en domaines de connaissances [ref:gist-bok-2006] [ref:gist-bok-ucgis].",
        },
      ],
    },

    { type: "intertitre", texte: "La composante informationnelle", id: "informationnelle" },
    {
      type: "texte",
      texte:
        "Parmi les composantes, les **données à référence spatiale** occupent une place à part : elles sont la matière que le système transforme ; le matériel, les logiciels, les personnes et les méthodes existent pour agir sur elles. Et c’est leur référence spatiale qui permet au SIG d’aller au-delà d’une base de données ordinaire. Sur le site de l’école, cette matière passe par sept opérations :",
    },
    {
      type: "liste",
      ordonnee: true,
      items: [
        "**Acquérir** — relever la position de chaque arbre au récepteur GNSS, mesurer sa hauteur au clinomètre.",
        "**Structurer** — décrire chaque arbre par une [[geometrie|géométrie]] (un point) et une ligne de [[table-attributs|table d’attributs]] (identifiant, essence, hauteur, date de mesure).",
        "**Gérer** — conserver les tables, leurs métadonnées et leurs mises à jour ; contrôler qui peut les modifier.",
        "**Interroger** — sélectionner les érables, ou les arbres proches d’un bâtiment.",
        "**Intégrer** — relier l’inventaire des arbres aux emprises des bâtiments, produites par un autre service, à une autre date.",
        "**Analyser** — calculer des distances, des directions, des inclusions, des itinéraires.",
        "**Communiquer** — produire une carte, un tableau ou un rapport pour l’arboriste et la direction de l’école.",
      ],
    },

    { type: "intertitre", texte: "Deux jeux de données qui n’ont rien en commun", id: "jointure" },
    {
      type: "texte",
      texte: `Prenez deux jeux de données du site. Le jeu A, l’**inventaire des arbres**, décrit ${ARBRES_7.length} arbres par un identifiant, une essence, une hauteur et une date de mesure. Le jeu B, les **emprises des bâtiments**, décrit ${BATIMENTS.length} bâtiments par un identifiant, un nom, un usage et un nombre d’étages. Ils ont été produits par des personnes différentes, pour des raisons différentes. Comparez leurs colonnes : ${COMMUNES_AB.length ? `elles partagent ${liste(COMMUNES_AB)}.` : "aucune n’est commune."} Dans une base de données ordinaire, rien ne dirait quel arbre se rapporte à quel bâtiment.`,
    },
    {
      type: "texte",
      texte:
        "Pourtant, chaque arbre et chaque bâtiment possède aussi une **géométrie** — un point, une zone — exprimée dans le même repère : le repère local du site, en mètres. Cette référence spatiale commune est la condition de tout ce qui suit. Deux jeux de données ne peuvent être reliés par leur position que si leurs références spatiales sont **compatibles** : exprimées dans le même [[src|système de référence de coordonnées]], ou transformables de l’un à l’autre (chapitres 3 et 5). Des coordonnées NAD27 et NAD83 superposées sans transformation produiraient des relations fausses, calculées avec la même assurance.",
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch07-predire-jointure",
        mise: `Prédisez avant de manipuler la figure 7.2. L’arbre C se trouve à ${m(C_ECOLE, 1)} de l’emprise de l’école (chapitre 8). Une jointure spatiale attribue à chaque arbre l’identifiant du bâtiment dont l’emprise est la plus proche, et la distance.`,
        question: "Quel bâtiment la jointure spatiale attribuera-t-elle à l’arbre C ?",
        options: [
          {
            texte: `B-1, l’école, à ${m(C_ECOLE, 1)}`,
            correct: false,
            retroaction: `C’est l’intuition, mais la jointure compare **tous** les bâtiments. La garderie (B-4) est à ${m(JC.distance, 1)} de C : plus proche que l’école. Une jointure spatiale ne « sait » pas quel bâtiment vous aviez en tête ; elle applique sa règle à toutes les géométries.`,
          },
          {
            texte: `${JC.batiment.id}, la ${JC.batiment.nom.toLowerCase()}, à ${m(JC.distance, 1)}`,
            correct: true,
            retroaction: `La distance minimale de C à l’emprise de la garderie est de ${m(JC.distance, 1)}, contre ${m(C_ECOLE, 1)} pour l’école. La jointure ajoute donc à la ligne de C id_bat = ${JC.batiment.id} et distance = ${nb(JC.distance, 1)}.`,
          },
          {
            texte: "Aucun : les deux tables n’ont pas d’attribut commun",
            correct: false,
            retroaction: "C’est vrai pour une jointure **attributaire**, qui exige une valeur commune. Une jointure **spatiale** n’en a pas besoin : elle calcule la relation à partir des géométries, exprimées dans le même repère.",
          },
          {
            texte: "Les deux, B-1 et B-4",
            correct: false,
            retroaction: `Pas avec la règle « le plus proche », qui donne un seul bâtiment par arbre. Avec une autre règle — « tous les bâtiments à ${N} m ou moins » — C serait rattaché à ${liste(C_COMPTE)} : la règle fait partie de la jointure.`,
          },
        ],
        explication: "Une jointure spatiale se définit par une **relation** (contenance, intersection, proximité) et une **règle** (le plus proche, tous ceux à moins de N m…). Changer l’une ou l’autre change le résultat.",
      },
    },
    {
      type: "figure",
      figure: "ch07-jointure",
      numero: "7.2",
      titre: "Requêtes et jointures : par les valeurs ou par la position",
      legende:
        "À gauche, la table des arbres (jeu A) et un catalogue des essences sans géométrie ; à droite, la table des bâtiments (jeu B) ; au centre, leurs géométries dans le repère local. Choisissez une opération dans la grille ; cliquez une ligne, un point ou un bâtiment pour l’inspecter. Les lignes tiretées relient une même entité dans la table et sur le plan. Encre noire : données ; encre rouge : résultats calculés.",
      donnees: JOINTURE,
      nature: "donnees-fictives",
    },
    {
      type: "tableau",
      entetes: ["Opération", "Ce qu’elle fait", "Ce qu’elle utilise", "Exemple sur le site", "Résultat calculé"],
      lignes: [
        ["[[requete-attributaire|Requête attributaire]]", "sélectionne des lignes", "une condition sur des valeurs d’attributs", "« essence » = 'érable'", `${ERABLES.length} arbres : ${liste(ERABLES)}`],
        ["[[requete-spatiale|Requête spatiale]]", "sélectionne des lignes", "une relation spatiale avec d’autres entités", `arbres à ${N} m ou moins d’un bâtiment`, `${PROCHES.length} arbres : ${liste(PROCHES)}`],
        ["[[jointure-attributaire|Jointure attributaire]]", "ajoute des colonnes", "une valeur commune (une clé)", "arbres + catalogue, par « essence »", `nom latin et feuillage pour ${ARBRES_7.length} arbres`],
        ["[[jointure-spatiale|Jointure spatiale]]", "ajoute des colonnes", "une relation spatiale (contenance, intersection, proximité)", "arbres + bâtiments, par la proximité", `bâtiment le plus proche et distance pour ${JP.length} arbres`],
      ],
      legende: "Quatre opérations, deux critères. Données fictives ; résultats calculés à partir des géométries et des tables de la figure 7.2.",
    },
    {
      type: "texte",
      texte: `Les deux opérations **attributaires** ne regardent que les valeurs des tables. La requête attributaire garde les lignes qui satisfont une condition (${ERABLES.length} érables sur ${ARBRES_7.length}). La jointure attributaire associe deux tables qui partagent une colonne : l’inventaire et le catalogue des essences ont en commun « essence », et chaque arbre reçoit le nom latin et le type de feuillage de son essence. Le catalogue n’a pourtant aucune géométrie : il ne figurera sur aucune carte, mais il enrichit les données.`,
    },
    {
      type: "texte",
      texte: `Les deux opérations **spatiales** calculent une relation à partir des géométries. La requête spatiale garde les arbres situés à ${N} m ou moins d’une emprise de bâtiment (${liste(PROCHES)}). La jointure spatiale va plus loin : elle **ajoute** à chaque arbre l’identifiant du bâtiment le plus proche et la distance qui les sépare. Ces deux nouvelles colonnes ne viennent d’aucune table : elles sont produites par le calcul, à partir de positions.`,
    },
    {
      type: "retenir",
      texte:
        "L’espace est la dimension commune. Deux jeux de données sans aucun attribut commun peuvent être reliés parce que leurs entités occupent des positions dans un même espace de référence. La jointure spatiale crée une relation — tel arbre, tel bâtiment, à telle distance — qu’aucun attribut ne contenait.",
    },
    {
      type: "note",
      texte: `Une jointure spatiale précise toujours sa **règle**. Avec « le plus proche », chaque arbre reçoit un seul bâtiment. Avec « tous les bâtiments à ${N} m ou moins », l’arbre C compte pour ${C_COMPTE.length} bâtiments (${liste(C_COMPTE)}) : il est exactement à ${m(C_ECOLE)} de l’école, et la limite est comprise.`,
    },
    {
      type: "texte",
      texte: `Remarquez la couleur des colonnes ajoutées : id_bat et distance n’ont été mesurés par personne. Ce sont des [[information|informations]] produites par l’analyse, à partir de [[donnee|données]] observées (des positions, des emprises). Elles peuvent devenir à leur tour des données pour une autre analyse : l’arboriste qui planifie l’élagage partira de la liste des arbres à ${N} m ou moins d’un bâtiment.`,
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch07-classer-requetes",
        multiple: true,
        question: "Parmi ces sélections, lesquelles sont des **requêtes spatiales** ?",
        options: [
          {
            texte: "Les arbres dont la hauteur dépasse 10 m.",
            correct: false,
            retroaction: "La condition porte sur la valeur d’un attribut (hauteur) : c’est une requête attributaire. Une hauteur n’est pas une position.",
          },
          {
            texte: "Les arbres situés dans le secteur d’entretien S3.",
            correct: true,
            retroaction: "La condition est une relation d’inclusion entre la géométrie de chaque arbre (un point) et celle du secteur (une zone) : elle se calcule à partir des positions.",
          },
          {
            texte: "Les bâtiments de deux étages.",
            correct: false,
            retroaction: "« étages » est un attribut descriptif : requête attributaire.",
          },
          {
            texte: `Les arbres à ${N} m ou moins d’un bâtiment.`,
            correct: true,
            retroaction: `C’est une relation de distance entre deux jeux de géométries. Résultat sur le site : ${liste(PROCHES)}.`,
          },
          {
            texte: "Les arbres mesurés le 18 septembre 2024.",
            correct: false,
            retroaction: "La date de mesure est un attribut temporel enregistré dans la table : la sélection est attributaire, même si elle porte sur le temps.",
          },
          {
            texte: "Les arbres dont le champ « secteur » vaut 'S3'.",
            correct: false,
            retroaction: "Piège : la condition parle d’un lieu, mais elle compare une **valeur stockée** (un identifiant géographique, chapitre 5) à 'S3'. Aucune géométrie n’est consultée : c’est une requête attributaire. Son résultat n’est juste que si le champ a été correctement rempli.",
          },
        ],
        explication: "Une requête est spatiale lorsque sa condition est **calculée à partir des géométries** (distance, inclusion, intersection…). Qu’un attribut désigne un lieu ne la rend pas spatiale.",
      },
    },

    { type: "intertitre", texte: "Les couches organisent l’affichage, pas forcément le stockage", id: "couches" },
    {
      type: "texte",
      texte:
        "Dans un logiciel SIG, les données apparaissent comme des [[couche|couches]] superposées : les arbres sur les bâtiments, les bâtiments sur les secteurs. Cette organisation est commode pour afficher et lire, mais elle ne dit pas comment les données sont stockées. Une couche est une **représentation** : une table, ou une partie d’une table, dessinée selon une géométrie et une symbolisation. Plusieurs couches peuvent provenir d’une même table ; une table sans géométrie ne s’affiche sur aucune carte et participe pourtant aux analyses ; une jointure produit une nouvelle table, que l’on peut afficher comme une nouvelle couche.",
    },
    {
      type: "figure",
      figure: "ch07-couches",
      numero: "7.3",
      titre: "Trois tables stockées, une table produite, cinq couches affichées",
      legende:
        "À gauche, les tables de la base ; au centre, les couches de la carte, chacune définie sur une table ; à droite, l’aperçu des couches cochées. Trois couches proviennent de la même table « arbres » ; la table « essences » n’a aucune couche ; la table « arbres_bat », produite par la jointure spatiale, devient une couche à son tour.",
      donnees: COUCHES,
      nature: "illustration",
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch07-couches-tables",
        question: "Une carte affiche deux couches : « Tous les arbres » et « Érables ». Que pouvez-vous en conclure sur le stockage des données ?",
        options: [
          { texte: "La base contient deux tables d’arbres.", correct: false, retroaction: "Pas nécessairement : la couche « Érables » peut être une vue filtrée (« essence » = 'érable') sur la même table que « Tous les arbres ». Dupliquer la table créerait au contraire un risque d’incohérence entre les deux copies." },
          { texte: "Rien de certain : les deux couches peuvent être deux vues sur une seule table.", correct: true, retroaction: "Une couche est une manière d’afficher ; elle ne révèle pas l’organisation du stockage. Pour la connaître, il faut consulter la source de chaque couche (table, filtre, jointure)." },
          { texte: "Les érables ont été numérisés une deuxième fois.", correct: false, retroaction: "Rien ne l’indique. Une couche peut sélectionner des entités existantes sans en créer de nouvelles." },
        ],
      },
    },

    { type: "intertitre", texte: "Ce que la dimension spatiale permet d’analyser", id: "relations" },
    {
      type: "texte",
      texte:
        "Une fois les données rattachées à un même espace, un SIG peut calculer des [[relation-spatiale|relations spatiales]] que les tables ne contiennent pas. La figure 7.4 en présente neuf, chacune avec un exemple calculé sur le site. Toutes partent de la même donnée : la **localisation** enregistrée. Toutes les autres valeurs sont des informations produites.",
    },
    {
      type: "figure",
      figure: "ch07-relations",
      numero: "7.4",
      titre: "Neuf relations spatiales, calculées sur le même plan",
      legende:
        "Choisissez une relation ; la ligne de construction rouge dessine ce qui est calculé, et la valeur s’affiche à droite. Cliquez un arbre, un bâtiment, un secteur ou une destination pour changer de sujet. Secteurs d’entretien et sentiers fictifs.",
      donnees: RELATIONS,
      nature: "donnees-fictives",
    },
    {
      type: "tableau",
      entetes: ["Relation", "Question", "Exemple calculé sur le site"],
      lignes: [
        ["Localisation", "Où se trouve l’entité ?", `arbre A : ${couple(arbre("A").position.x, arbre("A").position.y)} dans le repère local (donnée enregistrée)`],
        ["Distance", "À quelle distance ?", `arbre A → emprise de l’école : ${m(A_ECOLE, 1)}`],
        ["Direction", "Dans quelle direction ?", `arbre C, vu du centre de l’école : azimut ${nb(DIR_C.azimut)}°, ${DIR_C.secteur}`],
        ["[[proximite|Proximité]]", "Quelle entité est la plus proche ?", `bâtiment le plus proche de C : ${JC.batiment.id}, à ${m(JC.distance, 1)}`],
        ["[[inclusion|Inclusion]]", "Dans quelle zone ?", `arbre A : secteur ${secteursContenant(arbre("A").position, SECTEURS).map((s) => s.id).join(", ")}`],
        ["[[intersection|Intersection]]", "Quelles zones ont des points communs ?", `gymnase : ${INTER_GYM.map((x) => `${x.secteur.id} (${nb(x.aire)} m²)`).join(" et ")}`],
        ["[[adjacence|Adjacence]]", "Quelles zones partagent une limite ?", `S2 : ${liste(VOIS_S2.adjacents.map((s) => s.id))} ; ${liste(VOIS_S2.coins.map((s) => s.id))} ne le touche que par un coin`],
        ["[[connectivite|Connectivité]]", "Peut-on aller de l’une à l’autre par le réseau ?", `porte de l’école → gymnase : ${m(IT_GYM.chemin!.longueur, 1)} par les sentiers (${m(IT_GYM.volOiseau, 1)} à vol d’oiseau) ; garderie : ${IT_GARDERIE.chemin ? "reliée" : "non reliée"}`],
        ["[[distribution-spatiale|Distribution]]", "Comment les entités sont-elles réparties ?", `boisé : ${m(IND_BOISE.observee, 1)} en moyenne au plus proche voisin, contre ${m(IND_BOISE.attendue, 1)} attendus pour un semis aléatoire`],
      ],
      legende: "Neuf relations, une question chacune. Données fictives ; valeurs calculées par la figure 7.4.",
    },
    {
      type: "texte",
      texte: `Trois précisions. La **distance** et la **proximité** ne disent pas la même chose : la distance mesure l’écart à une entité donnée, la proximité désigne, parmi plusieurs, la plus proche. L’**adjacence** exige une portion de limite commune : les secteurs S2 et S3 ne se touchent qu’au point ${couple(CONTACT.x, CONTACT.y)} ; ils ne sont pas adjacents, même si, selon la convention adoptée dans ce module, un contact compte comme une intersection. Enfin, la **connectivité** n’est pas la proximité : la garderie est à ${m(IT_GARDERIE.volOiseau, 1)} de la porte de l’école à vol d’oiseau, mais aucun sentier de la cour n’y mène.`,
    },
    {
      type: "texte",
      texte: `La **distribution** se juge par comparaison. Une distance moyenne au [[plus-proche-voisin|plus proche voisin]] n’a de sens que rapportée à celle qu’on attendrait d’un semis aléatoire de même densité sur la même surface, soit environ 0,5 / √(n / S) (indice de Clark et Evans [ref:clark-evans-1954]). Sur le terrain de ${nb(SURFACE)} m², les ${BOISE.length} arbres du boisé sont à ${m(IND_BOISE.observee, 1)} les uns des autres en moyenne, contre ${m(IND_BOISE.attendue, 1)} attendus (rapport ${rapport(IND_BOISE.rapport)}) : ils sont regroupés. Les ${COUR.length} autres tendent à la dispersion (rapport ${rapport(IND_COUR.rapport)}). Pris tous ensemble, les ${ARBRES_7.length} arbres donnent un rapport de ${rapport(IND_TOUS.rapport)} : un indice global peut masquer un regroupement local. Avec si peu de points, ces valeurs restent indicatives.`,
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch07-adjacence",
        question: `Les secteurs S2 et S3 se touchent au point ${couple(CONTACT.x, CONTACT.y)}, et nulle part ailleurs. Sont-ils adjacents ?`,
        options: [
          { texte: "Oui : ils se touchent.", correct: false, retroaction: "Se toucher ne suffit pas. L’adjacence exige une limite commune de longueur non nulle ; un point de contact a une longueur nulle." },
          { texte: "Non : ils ne partagent qu’un coin.", correct: true, retroaction: `Leur seule portion de limite commune est un point. S2 est adjacent à ${liste(VOIS_S2.adjacents.map((s) => s.id))}, qui partagent avec lui un segment de limite.` },
          { texte: "On ne peut pas le savoir sans connaître leurs attributs.", correct: false, retroaction: "L’adjacence est une relation spatiale : elle se calcule à partir des géométries seules." },
        ],
        explication: "C’est la différence entre deux relations voisines : S2 et S3 s’**intersectent** au sens large (ils ont un point commun) sans être **adjacents**.",
      },
    },
    {
      type: "texte",
      texte:
        "Le chapitre 8 met ces opérations au travail sur une vraie question : quels arbres pourraient atteindre l’école s’ils tombaient ? Vous y construirez vous-même l’analyse, de la donnée à l’information.",
    },
  ],
  resume: [
    "Un **SIG** est un système organisé de données, de matériel, de logiciels, de personnes, de méthodes et de processus ; il ne se réduit ni à un logiciel ni à la production de cartes.",
    "Les **données à référence spatiale** sont la matière que le SIG acquiert, structure, gère, interroge, intègre, analyse et communique.",
    "Une **requête** sélectionne des lignes, une **jointure** ajoute des colonnes ; l’une et l’autre peuvent être **attributaires** (par les valeurs) ou **spatiales** (par la position).",
    "Deux jeux de données sans attribut commun peuvent être reliés par une **jointure spatiale**, à condition que leurs références spatiales soient compatibles : l’espace est leur dimension commune.",
    "Les **couches** organisent l’affichage ; elles ne disent pas comment les données sont stockées.",
    "La dimension spatiale permet d’analyser la localisation, la distance, la direction, la proximité, l’inclusion, l’intersection, l’adjacence, la connectivité et la distribution ; ces résultats sont des **informations produites**.",
  ],
  presentation: [
    {
      id: "jointure-spatiale",
      chapitre: 7,
      titre: "Deux jeux de données, aucun attribut commun",
      elements: [
        "Aucune colonne commune : aucune jointure attributaire possible.",
        "Jointure spatiale : chaque arbre reçoit le bâtiment le plus proche, et la distance.",
      ],
      revelations: 2,
      figure: { id: "ch07-jointure", donnees: JOINTURE },
      duree: 45,
      notes: `Montrer les deux tables : des arbres (essence, hauteur, date) et des bâtiments (nom, usage, étages). Demander à la classe : « Comment savoir quel arbre est près de quel bâtiment ? » Révéler 1 : aucune colonne commune, donc aucune jointure par les valeurs. Faire remarquer que les deux jeux ont pourtant une géométrie dans le même repère. Révéler 2 : la jointure spatiale ajoute à chaque arbre id_bat et distance, en rouge parce que c’est calculé. Pointer l’arbre C : à ${m(C_ECOLE, 1)} de l’école, mais rattaché à ${JC.batiment.id}, la ${JC.batiment.nom.toLowerCase()}, à ${m(JC.distance, 1)}. Conclure : l’espace est la dimension commune ; la relation n’existait dans aucune table.`,
    },
  ],
};

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [
  { id: "table-attributs", terme: "table d’attributs", anglais: "attribute table", chapitre: 7, source: "qgis-introduction", voir: ["attribut", "couche"], definition: "Table où chaque ligne décrit une entité (un arbre, un bâtiment) et chaque colonne un attribut ; dans un SIG, chaque ligne est liée à la géométrie de l’entité." },
  { id: "inclusion", terme: "inclusion", anglais: "containment (within)", chapitre: 7, voir: ["intersection", "relation-spatiale"], definition: "Relation entre une géométrie et une zone qui la contient entièrement ; par exemple, un point situé dans un polygone." },
  { id: "proximite", terme: "proximité", anglais: "proximity", chapitre: 7, voir: ["jointure-spatiale", "zone-tampon"], definition: "Relation qui désigne, parmi plusieurs entités, la ou les plus proches d’une entité donnée, ou celles situées à une distance donnée ou moindre." },
  { id: "azimut", terme: "azimut", anglais: "azimuth", chapitre: 7, voir: ["relation-spatiale"], definition: "Angle mesuré depuis la direction du nord, dans le sens horaire, de 0 à 360° : 0° au nord, 90° à l’est, 180° au sud, 270° à l’ouest." },
  { id: "plus-proche-voisin", terme: "distance au plus proche voisin", anglais: "nearest-neighbour distance", chapitre: 7, voir: ["distribution-spatiale"], definition: "Distance d’une entité ponctuelle à l’entité la plus proche du même semis. Sa moyenne, comparée à celle d’un semis aléatoire de même densité, indique une tendance au regroupement ou à la dispersion." },
];
