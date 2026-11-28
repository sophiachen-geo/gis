/** Chapitre 8 — Laboratoire : analyser pour produire une information. */
import type { Chapitre, Terme } from "../../../plateforme/types";
import type { DonneesLabo } from "../figures/ch08/types";
import type { ConfigRevelation } from "../figures/ch08/labo";
import { ARBRES, ECOLE, BATIMENT_ECOLE, REPERE_LOCAL } from "./site";
import { analyser } from "../../../geometrie/exposition";
import { centreRect, distance, distancePointRect, pointLePlusProcheRect } from "../../../geometrie/plan";
import { couple, m, nbSouple } from "../../../plateforme/format";

// ───────────────────────────────────────────── valeurs tirées des données (rien n’est recopié à la main)

const [A, B, C] = ARBRES;
const RES = analyser(ARBRES, ECOLE);
const [rA, rB, rC] = RES;
const marge = (v: number) => (v > 0 ? "+" : "") + nbSouple(v, 1) + " m";
const ouiNon = (ids: string[]) => (ids.length === 1 ? ids[0] : ids.slice(0, -1).join(", ") + " et " + ids[ids.length - 1]);
/** « pas B » ou « ni B ni C ». */
const niListe = (ids: string[]) => (ids.length === 1 ? `pas ${ids[0]}` : "ni " + ids.join(" ni "));
const ATTEINTS = RES.filter((r) => r.atteintePossible).map((r) => r.id);
const NON_ATTEINTS = RES.filter((r) => !r.atteintePossible).map((r) => r.id);
const arbreTexte = (a: typeof A) => `${a.id}, ${a.essence}, ${m(a.hauteur)}, en ${couple(a.position.x, a.position.y)}`;

/** Cas limite de l’exercice : C rapproché jusqu’au contact exact. */
const C_LIMITE = { x: ECOLE.xmax + C.hauteur, y: C.position.y };
const D_LIMITE = distancePointRect(C_LIMITE, ECOLE);
const Q_LIMITE = pointLePlusProcheRect(C_LIMITE, ECOLE);
/** Exercice du centre : distance de A au centre du bâtiment. */
const CENTRE = centreRect(ECOLE);
const D_CENTRE = distance(A.position, CENTRE);
/** Exemple du coin. */
const P_COIN = { x: 63, y: 44 };
const Q_COIN = pointLePlusProcheRect(P_COIN, ECOLE);
/** Déplacement montré en présentation et proposé à l’étape 6. */
const B_PROCHE = { x: 50, y: 51 };

// ───────────────────────────────────────────── la figure

const LABO: DonneesLabo = {
  repere: `${REPERE_LOCAL.nom} (m) · x vers l’est, y vers le nord du quadrillage`,
  scenario: { batiment: ECOLE, vue: { xmin: 25, xmax: 85, ymin: 18, ymax: 80 }, arbres: ARBRES },
  batiment: {
    id: BATIMENT_ECOLE.id,
    libelle: `${BATIMENT_ECOLE.id} · ${BATIMENT_ECOLE.nom}`,
    attributs: [
      ["id", BATIMENT_ECOLE.id],
      ["nom", BATIMENT_ECOLE.nom],
      ["usage", BATIMENT_ECOLE.usage],
      ["étages", String(BATIMENT_ECOLE.etages)],
    ],
  },
  champs: {
    id: "id",
    essence: "essence",
    hauteur: "hauteur (m)",
    position: "position (x ; y)",
    distance: "distance min. (m)",
    marge: "marge h − d (m)",
    atteinte: "atteinte possible",
    atteintPar: "atteint par",
    emprise: "emprise (m)",
  },
  couches: {
    arbres: { nom: "Arbres", geometrie: "points" },
    mesures: { nom: "Mesures", geometrie: "segments" },
    resultats: { nom: "Résultats", geometrie: "intersections" },
    tampons: { nom: "Zones tampons", geometrie: "disques" },
    batiment: { nom: "Bâtiment", geometrie: "polygone" },
  },
  etapes: [
    {
      court: "Données",
      question: "Que contiennent les deux couches ?",
      texte: "Une couche de polygones (le bâtiment) et une couche de points (les arbres). Sélectionnez une entité sur la carte ou dans la table pour inspecter sa géométrie et ses attributs ; masquez ou affichez les couches.",
    },
    {
      court: "Ce qui manque",
      question: "La table permet-elle de répondre à la question ?",
      texte: "Cherchez, dans les attributs des deux couches, une valeur qui dise à quelle distance chaque arbre se trouve du bâtiment. Les colonnes calculées sont vides : pourquoi ?",
      reponse:
        "Non. La **distance arbre – bâtiment n’est enregistrée nulle part** : c’est une relation entre deux entités de deux couches, pas un attribut de l’une d’elles. Elle doit être **calculée** à partir des géométries. La hauteur seule ne répond pas non plus : un arbre de 12 m peut se trouver à 5 m comme à 50 m de l’école.",
    },
    {
      court: "Démarche",
      question: "Quelle démarche proposez-vous pour produire cette information ?",
      texte: "Formulez-la avant d’ouvrir la réponse. L’outil **Mesurer**, au-dessus de la carte, peut vous aider à la mettre à l’épreuve.",
      reponse:
        "Tracer autour de chaque arbre une [[zone-tampon]] de rayon égal à sa hauteur, puis chercher son [[intersection]] avec l’emprise du bâtiment. C’est le même test que comparer la [[distance-minimale|distance minimale]] arbre – bâtiment à la hauteur : le disque touche le rectangle exactement quand *d* ≤ *h*.",
    },
    {
      court: "Prédiction",
      question: "Avant tout calcul : quels arbres pourraient atteindre le bâtiment ?",
      texte: "Répondez pour chaque arbre, puis enregistrez votre prédiction. Les traitements se débloquent ensuite.",
    },
    {
      court: "Analyse",
      question: "Que produit l’analyse ?",
      texte: "Lancez les deux traitements dans l’ordre : les zones tampons, puis l’intersection. Lisez les résultats dans la table, sur la carte et dans l’inspecteur, et comparez-les à votre prédiction.",
    },
    {
      court: "Modifier",
      question: "Que devient l’information quand les données changent ?",
      texte: "Glissez un arbre (ou flèches du clavier, Maj : 10 m), changez une hauteur dans l’inspecteur, ou essayez une modification ci-dessous. L’analyse est recalculée à chaque changement ; « Revenir au scénario initial » restaure les données.",
    },
  ],
  traitements: {
    tampon: { nom: "Zone tampon", detail: "entrée : arbres · rayon : champ hauteur", action: "Générer les zones tampons" },
    intersection: { nom: "Intersection", detail: "zones tampons × bâtiment · contact compris", action: "Exécuter l’analyse" },
    enDirect: "Analyse exécutée. Elle reste active : chaque modification des données la recalcule.",
    verrou: "Les traitements se débloquent après votre prédiction (étape 4).",
  },
  textes: {
    bilan: "Arbres dont la zone tampon intersecte le bâtiment : {liste}.",
    aucun: "aucun",
    oui: "oui",
    non: "non",
    contact: "contact",
    verdictOui: "atteinte possible",
    verdictNon: "hors d’atteinte",
    predictionOui: "peut l’atteindre",
    predictionNon: "ne peut pas",
    inconnu: "d = ?",
    mesureArbre: "{id} → bâtiment",
    marge: "marge",
    test1: "zone tampon ∩ bâtiment",
    test2: "d ≤ h",
    memeTest: "Les deux formulations donnent la même réponse.",
    rienChoisi: "Sélectionnez une entité sur la carte ou dans la table.",
    nonCalcule: "non calculé : lancez les traitements",
    modifiee: "donnée modifiée ; la valeur initiale est dans l’inspecteur.",
    initiale: "valeur initiale",
  },
  essais: [
    { libelle: `B en ${couple(B_PROCHE.x, B_PROCHE.y)}`, modification: { id: B.id, position: B_PROCHE } },
    { libelle: `C : hauteur de ${m(10)}`, modification: { id: C.id, hauteur: 10 } },
    { libelle: `C en ${couple(C_LIMITE.x, C_LIMITE.y)}, cas limite`, modification: { id: C.id, position: C_LIMITE } },
  ],
};

/** Présentation : mêmes données, noms de champs courts pour la projection. */
const pres = (presentation: ConfigRevelation[]): DonneesLabo => ({
  ...LABO,
  champs: { ...LABO.champs, hauteur: "h (m)", distance: "d (m)", marge: "h − d", atteinte: "atteinte" },
  presentation,
});

// ───────────────────────────────────────────── le chapitre

export const chapitre: Chapitre = {
  numero: 8,
  id: "laboratoire-sig",
  titre: "Laboratoire : analyser pour produire une information",
  titreCourt: "L’analyser",
  question: "Quels arbres pourraient géométriquement atteindre le bâtiment s’ils tombaient dans sa direction ?",
  objectifs: [3],
  blocs: [
    {
      type: "texte",
      texte:
        "Le chapitre 7 a montré qu’un repère commun permet de relier des jeux de données qui n’ont aucun attribut en commun. Ce laboratoire le met en œuvre. Vous y manipulez un petit [[sig|SIG]] qui fonctionne vraiment : les distances, les [[zone-tampon|zones tampons]] et les [[intersection|intersections]] y sont calculées à partir des coordonnées, au moment où vous les demandez, puis recalculées dès que les données changent. Aucun résultat n’y est enregistré d’avance.",
    },
    { type: "intertitre", texte: "La question de recherche" },
    {
      type: "texte",
      texte:
        "La question posée en tête du chapitre est la question de recherche du laboratoire. « Géométriquement » y est le mot important. La question ne demande pas si un arbre va tomber, ni ce qu’il abîmerait : elle demande si sa hauteur suffit à couvrir la distance qui le sépare du bâtiment. C’est un **tri géométrique**, la première étape d’une étude plus complète, que le chapitre 9 met en perspective.",
    },
    { type: "intertitre", texte: "Les données du laboratoire" },
    {
      type: "texte",
      texte: `Deux jeux de données, exprimés dans le même [[repere|repère]] : le ${REPERE_LOCAL.nom.toLowerCase()}, en mètres, x vers l’est, y vers le nord du quadrillage, origine à la ${REPERE_LOCAL.origine}.`,
    },
    {
      type: "liste",
      items: [
        `**${LABO.couches.batiment.nom}** (couche de polygones) : l’école ${BATIMENT_ECOLE.id}, un rectangle de ${nbSouple(ECOLE.xmin)} à ${m(ECOLE.xmax)} en x et de ${nbSouple(ECOLE.ymin)} à ${m(ECOLE.ymax)} en y. [[attribut|Attributs]] : nom, usage, nombre d’étages.`,
        `**${LABO.couches.arbres.nom}** (couche de points) : ${ARBRES.map(arbreTexte).join(" ; ")}. Attributs : essence, hauteur mesurée.`,
      ],
    },
    {
      type: "note",
      texte: "Les deux couches n’ont **aucun attribut commun** : ni identifiant partagé, ni champ « distance ». Ce qui les relie, c’est le repère : leurs coordonnées sont exprimées dans le même système. Le site, les arbres et leurs mesures sont **fictifs** ; les calculs sont réels.",
    },
    {
      type: "figure",
      figure: "ch08-labo",
      numero: "8.1",
      titre: "Laboratoire SIG — de deux couches à une information",
      legende:
        "En noir, les données : l’emprise du bâtiment, les arbres et leurs hauteurs mesurées. En rouge tireté, l’information : zones tampons, distances, intersections et marges, calculées par la géométrie du module à chaque modification. Sélectionnez une entité sur la carte ou dans la table (une ligne de rappel les relie) ; glissez un arbre, ou utilisez les flèches du clavier (Maj : 10 m) ; changez une hauteur dans l’inspecteur.",
      nature: "donnees-fictives",
      donnees: LABO,
    },
    { type: "intertitre", texte: "Ce que la table ne contient pas" },
    {
      type: "texte",
      texte:
        "Aucune colonne ne répond à la question. La table des arbres contient leur essence, leur hauteur et leur position ; celle du bâtiment, son nom, son usage et son emprise. La **distance entre un arbre et le bâtiment n’est enregistrée nulle part** : c’est une [[relation-spatiale|relation]] entre deux entités de deux couches, pas un attribut de l’une d’elles. Elle doit être **calculée** à partir des géométries. La hauteur seule ne suffit pas non plus : un érable de 12 m peut se trouver à 5 m comme à 50 m de l’école.",
    },
    { type: "intertitre", texte: "Le critère : distance ≤ hauteur" },
    {
      type: "definition",
      terme: "Critère d’atteinte géométrique (simplifié)",
      texte:
        "Un arbre de hauteur *h* pourrait atteindre le bâtiment si la [[distance-minimale|distance minimale]] *d* entre son tronc et l’emprise du bâtiment est inférieure ou égale à sa hauteur : *d* ≤ *h*. Un contact exact (*d* = *h*) compte comme une atteinte.",
      source: "Critère pédagogique propre à ce module, et non une norme d’évaluation des arbres.",
    },
    {
      type: "texte",
      texte: `La distance minimale se mesure jusqu’au **point de l’emprise le plus proche** du tronc, pas jusqu’au centre du bâtiment. Pour ${A.id}, en ${couple(A.position.x, A.position.y)}, ce point est ${couple(rA.pointProche.x, rA.pointProche.y)}, sur la façade nord, à ${m(rA.distance)}. Pour ${C.id}, en ${couple(C.position.x, C.position.y)}, c’est le coin ${couple(rC.pointProche.x, rC.pointProche.y)}, à ${m(rC.distance)}.`,
    },
    {
      type: "texte",
      texte: `La [[marge-atteinte|marge]] résume la comparaison : **marge = h − d**. Positive, elle dit de combien la hauteur dépasse la distance (${A.id} : ${marge(rA.marge)}) ; nulle, l’arbre touche tout juste le bâtiment ; négative, elle dit ce qui manque pour l’atteindre (${B.id} : ${marge(rB.marge)} ; ${C.id} : ${marge(rC.marge)}). Dans le laboratoire, choisissez un arbre après l’analyse : la carte prolonge sa plus courte distance jusqu’à la longueur *h*, là où le cercle de la zone tampon la coupe. Le segment épais est la marge : en trait plein quand la portée entre dans le bâtiment, en pointillé quand il manque de la longueur.`,
    },
    { type: "intertitre", texte: "Deux démarches, un seul test" },
    {
      type: "texte",
      texte:
        "Deux démarches répondent à la question. **La démarche SIG** : tracer autour de chaque arbre une zone tampon de rayon égal à sa hauteur, puis chercher l’intersection entre ces disques et l’emprise du bâtiment — un [[geotraitement]] (la zone tampon) suivi d’une [[requete-spatiale|requête spatiale]] (l’intersection) [ref:qgis-introduction]. **La démarche par la mesure** : calculer la distance minimale de chaque arbre au bâtiment et la comparer à sa hauteur.",
    },
    {
      type: "texte",
      texte:
        "C’est le même test. Le disque de rayon *h* centré sur le tronc contient tous les points situés à *h* ou moins du tronc. Il touche le rectangle si, et seulement si, le point du rectangle le plus proche du tronc est dans le disque, c’est-à-dire si *d* ≤ *h*. L’inspecteur du laboratoire affiche les deux formulations côte à côte : elles donnent toujours la même réponse.",
    },
    {
      type: "retenir",
      texte: "L’information « atteinte possible » ne figurait dans aucune table. Le SIG l’a produite en mettant en relation deux couches par leur géométrie, dans un repère commun.",
    },
    { type: "intertitre", texte: "Observations et résultats dérivés" },
    {
      type: "tableau",
      entetes: ["Colonne", "Nature", "D’où elle vient"],
      lignes: [
        ["essence", "observation", "identifiée sur le terrain"],
        ["hauteur", "observation", "mesurée (au clinomètre)"],
        ["position (x ; y)", "observation", "levée dans le repère local : la géométrie de l’entité"],
        ["distance minimale", "résultat dérivé", "calculée à partir des géométries de l’arbre et du bâtiment"],
        ["marge", "résultat dérivé", "calculée : hauteur − distance"],
        ["atteinte possible", "résultat dérivé", "calculée : intersection zone tampon × bâtiment"],
      ],
      legende: "Dans la table d’attributs du laboratoire, les colonnes « observé » sont à l’encre noire ; les colonnes « calculé », à l’encre rouge, derrière un filet tireté.",
    },
    {
      type: "texte",
      texte:
        "Un résultat dérivé n’a pas la même nature qu’une observation. Il hérite des imprécisions des données dont il provient et devient faux dès qu’elles changent : si vous déplacez un arbre, sa distance, sa marge et sa conclusion changent ; son essence, non. Un résultat peut aussi devenir à son tour une donnée pour une autre analyse — à condition de garder la trace de la manière dont il a été produit.",
    },
    {
      type: "note",
      texte:
        "**Recalcul en direct.** Une fois exécutée, l’analyse du laboratoire reste active : chaque modification des données la relance, et la carte et la table changent ensemble. Dans un SIG de bureau, un traitement produit le plus souvent une **nouvelle couche**, figée au moment du calcul : si l’on déplace ensuite un arbre, la zone tampon déjà produite ne bouge pas. Il faut relancer le traitement.",
    },
    { type: "intertitre", texte: "Ce que le critère ne dit pas" },
    {
      type: "texte",
      texte:
        "Le critère est **purement géométrique** et volontairement simplifié. Il suppose un arbre qui tombe d’un bloc, en ligne droite, dans la direction du bâtiment, et dont toute la hauteur compte. Il ignore notamment :",
    },
    {
      type: "liste",
      items: [
        "la direction réelle de la chute, l’inclinaison du tronc, la forme et l’étendue de la couronne ;",
        "le vent, la pente, l’état des racines et la santé de l’arbre ;",
        "la hauteur du bâtiment, sa toiture, et ce qui se trouve entre l’arbre et lui ;",
        "l’exactitude des positions et des hauteurs mesurées.",
      ],
    },
    {
      type: "texte",
      texte: "Il répond donc à « pourrait-il l’atteindre ? », pas à « présente-t-il un risque ? ». Le chapitre 9 examine cette différence et ce que la qualité des données change à la conclusion.",
    },
    { type: "intertitre", texte: "Vérifier votre compréhension" },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch08-cas-limite",
        mise: `Vous déplacez le chêne ${C.id} de ${couple(C.position.x, C.position.y)} à ${couple(C_LIMITE.x, C_LIMITE.y)}, sans changer sa hauteur de ${m(C.hauteur)}.`,
        question: "Que conclut l’analyse ?",
        options: [
          {
            texte: "Pas d’atteinte : la zone tampon ne fait que toucher le bâtiment, sans y entrer.",
            correct: false,
            retroaction: "Toucher, c’est déjà intersecter : deux géométries s’intersectent dès qu’elles ont un point en commun. C’est la convention du module, et celle du prédicat « intersecte » des SIG.",
          },
          {
            texte: `Atteinte possible : la distance minimale vaut ${m(D_LIMITE)}, autant que la hauteur ; la marge est nulle.`,
            correct: true,
            retroaction: `La zone tampon de ${m(C.hauteur)} touche le bâtiment en un seul point, le coin ${couple(Q_LIMITE.x, Q_LIMITE.y)}. Le critère est « inférieur **ou égal** » : un contact sur la limite compte comme une intersection.`,
          },
          {
            texte: "On ne peut pas conclure sans connaître la direction de la chute.",
            correct: false,
            retroaction: "La question suppose déjà que l’arbre tombe dans la direction du bâtiment. La direction réelle relève du jugement (chapitre 9), pas de ce critère géométrique.",
          },
        ],
        explication: `Vérifiez-le dans le laboratoire : étape 6, essai « C en ${couple(C_LIMITE.x, C_LIMITE.y)} ». La table affiche une marge de 0 et « oui · contact ».`,
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch08-centre",
        mise: `Un collègue propose une démarche plus simple : comparer la hauteur de chaque arbre à sa distance au **centre** du bâtiment, ${couple(CENTRE.x, CENTRE.y)}.`,
        question: `Que donne sa démarche pour l’arbre ${A.id}, en ${couple(A.position.x, A.position.y)}, haut de ${m(A.hauteur)} ?`,
        options: [
          {
            texte: `Elle donne la même réponse, puisque ${A.id} est en face du centre.`,
            correct: false,
            retroaction: `${A.id} est bien aligné avec le centre, mais le centre est ${m(D_CENTRE - rA.distance)} derrière la façade nord : ${m(D_CENTRE)} au lieu de ${m(rA.distance)}. La conclusion s’inverse.`,
          },
          {
            texte: "Elle est meilleure, car le centre représente le bâtiment entier.",
            correct: false,
            retroaction: `Un point ne représente pas une emprise de ${m(ECOLE.xmax - ECOLE.xmin)} sur ${m(ECOLE.ymax - ECOLE.ymin)}. Pour un objet étendu, la distance pertinente est la distance minimale à sa géométrie.`,
          },
          {
            texte: `Elle conclut à tort que ${A.id} ne peut pas atteindre le bâtiment : ${m(D_CENTRE)} > ${m(A.hauteur)}, alors que la façade n’est qu’à ${m(rA.distance)}.`,
            correct: true,
            retroaction: "La distance au centre surestime la distance au bâtiment, parce qu’elle ignore son étendue. Le bon test utilise le point de l’emprise le plus proche.",
          },
        ],
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch08-observations",
        multiple: true,
        question: "Dans la table d’attributs du laboratoire, quelles colonnes contiennent des **observations** (des données) ?",
        options: [
          { texte: "l’essence", correct: true, retroaction: "Identifiée sur le terrain : une donnée attributaire." },
          { texte: "la hauteur", correct: true, retroaction: "Mesurée sur le terrain, au clinomètre : une donnée, même si on peut la modifier dans le laboratoire." },
          { texte: "la position (x ; y)", correct: true, retroaction: "Levée dans le repère local : c’est la géométrie de l’entité, une donnée." },
          { texte: "la distance minimale au bâtiment", correct: false, retroaction: "Calculée à partir des deux géométries : un résultat dérivé, qui change si l’arbre ou le bâtiment bouge." },
          { texte: "« atteinte possible »", correct: false, retroaction: "Produite par l’intersection zone tampon × bâtiment : c’est l’information que l’analyse ajoute." },
        ],
        explication: "Le laboratoire sépare les deux groupes par un filet tireté : « observé » à l’encre noire, « calculé » à l’encre rouge.",
      },
    },
    {
      type: "plusLoin",
      titre: "Calculer la distance d’un point à un rectangle",
      blocs: [
        {
          type: "texte",
          texte:
            "Pour un rectangle aligné sur les axes, [x min ; x max] × [y min ; y max], le point le plus proche de P (x ; y) est Q = (min(max(x, x min), x max) ; min(max(y, y min), y max)) : chaque coordonnée est ramenée entre les bornes. La distance est alors d = √((x − x Q)² + (y − y Q)²).",
        },
        {
          type: "liste",
          items: [
            `**En face d’un côté** (x entre x min et x max) : Q est sur ce côté et d est un simple écart. ${A.id} : Q = ${couple(rA.pointProche.x, rA.pointProche.y)}, d = ${m(rA.distance)}.`,
            `**En diagonale** : Q est un coin, et d est une distance euclidienne, pas la somme des écarts. Un point en ${couple(P_COIN.x, P_COIN.y)} est à ${m(distancePointRect(P_COIN, ECOLE))} du coin ${couple(Q_COIN.x, Q_COIN.y)}, et non à ${nbSouple(P_COIN.x - Q_COIN.x)} + ${nbSouple(P_COIN.y - Q_COIN.y)} = ${m(P_COIN.x - Q_COIN.x + P_COIN.y - Q_COIN.y)}.`,
            "**Dans le rectangle ou sur sa limite** : Q = P et d = 0.",
          ],
        },
        {
          type: "texte",
          texte:
            "Une troisième formulation, équivalente, inverse les rôles : tracer autour du bâtiment une zone tampon de rayon *h* — un rectangle aux coins arrondis — et tester si l’arbre s’y trouve. Comme *h* change d’un arbre à l’autre, il faudrait une zone tampon du bâtiment par arbre : c’est pourquoi on trace plutôt la zone tampon autour de chaque arbre.",
        },
      ],
    },
    {
      type: "plusLoin",
      titre: "Les mêmes opérations dans un SIG de bureau",
      blocs: [
        {
          type: "texte",
          texte:
            "Tout SIG propose ces opérations : un outil **Zone tampon** dont la distance peut être lue dans un champ (ici, la hauteur), puis une **sélection par localisation** (prédicat « intersecte ») ou une [[jointure-spatiale|jointure spatiale]] qui ajoute aux arbres un champ calculé [ref:qgis-introduction]. Dans les deux cas, le résultat est un nouveau jeu de données, produit à un moment donné à partir de données d’entrée : il faut le relancer quand celles-ci changent, et documenter comment il a été obtenu (voir les [[metadonnees|métadonnées]], chapitre 6).",
        },
      ],
    },
    {
      type: "texte",
      texte: `Dans le scénario initial, l’analyse conclut que ${ouiNon(ATTEINTS)} pourrai${ATTEINTS.length > 1 ? "ent" : "t"} atteindre l’école, mais ${niListe(NON_ATTEINTS)}. Vous venez de faire, en petit, ce qu’un SIG fait en grand : relier des données par leur dimension spatiale pour produire une information qui ne figurait dans aucune d’elles. Reste à savoir ce que vaut cette information : c’est l’objet du chapitre 9.`,
    },
  ],
  resume: [
    "La distance arbre – bâtiment n’est enregistrée dans aucune table : le SIG la **calcule** à partir des géométries, exprimées dans un repère commun.",
    "Critère simplifié et purement géométrique : un arbre pourrait atteindre le bâtiment si la distance minimale *d* à son emprise est inférieure ou égale à sa hauteur *h* ; un contact (*d* = *h*) compte. Marge = *h* − *d*.",
    "Zone tampon de rayon *h* puis intersection avec le bâtiment, ou comparaison *d* ≤ *h* : deux démarches, un même test.",
    `Scénario initial : ${RES.map((r) => `${r.id}, à ${m(r.distance)} pour ${m(r.hauteur)} de hauteur : ${r.atteintePossible ? "atteinte possible" : "pas d’atteinte"}`).join(" ; ")}.`,
    "Les observations (essence, hauteur, position) et les résultats dérivés (distance, marge, atteinte possible) n’ont pas la même nature : les seconds changent dès que les premières changent.",
  ],
  presentation: [
    {
      id: "labo-donnees",
      chapitre: 8,
      titre: "Quels arbres pourraient géométriquement atteindre le bâtiment s’ils tombaient dans sa direction ?",
      texte: "Deux couches : un bâtiment, trois arbres mesurés.",
      elements: ["Quelle information manque pour répondre ?"],
      revelations: 1,
      figure: { id: "ch08-labo", donnees: pres([{ etape: 0 }, { etape: 1 }]) },
      duree: 25,
      notes:
        "Montrer les deux couches : le bâtiment B-1 (un polygone) et les arbres A, B, C (des points), avec leurs hauteurs dans la table. Demander : « La table contient-elle la réponse ? » Révéler : les colonnes calculées restent vides (?). La distance arbre – bâtiment n’est enregistrée nulle part ; il faudra la calculer à partir des géométries. Faire remarquer que la hauteur seule ne répond pas.",
    },
    {
      id: "labo-demarche",
      chapitre: 8,
      titre: "Quelle démarche proposez-vous ?",
      elements: ["Zone tampon de rayon = hauteur, puis intersection avec le bâtiment.", "Même test : distance minimale ≤ hauteur.", "Prédiction : A ? B ? C ?"],
      revelations: 3,
      figure: { id: "ch08-labo", donnees: pres([{ etape: 2 }, { etape: 2 }, { etape: 2 }, { etape: 3 }]) },
      duree: 30,
      notes:
        "Laisser la classe proposer une démarche (une dizaine de secondes). Révéler la démarche SIG : autour de chaque arbre, une zone tampon de rayon égal à sa hauteur, puis l’intersection avec l’emprise du bâtiment. Révéler l’équivalence : le disque touche le rectangle exactement quand la distance minimale est inférieure ou égale à la hauteur. Puis faire prédire à voix haute, arbre par arbre, à main levée : A ? B ? C ? Ne rien montrer avant d’avoir entendu les prédictions.",
    },
    {
      id: "labo-analyse",
      chapitre: 8,
      titre: "L’analyse produit l’information",
      texte: "Zones tampons : rayon = hauteur de chaque arbre.",
      elements: ["Intersection avec le bâtiment, contact compris.", "Les données changent : l’information suit."],
      revelations: 2,
      figure: {
        id: "ch08-labo",
        donnees: pres([
          { etape: 4, tampons: true },
          { etape: 4, analyse: true },
          { etape: 5, analyse: true, modification: { id: B.id, position: B_PROCHE } },
        ]),
      },
      duree: 35,
      notes:
        "Les zones tampons apparaissent (cercles tiretés) : demander quels disques touchent l’école. Révéler l’intersection : la table donne la distance, la marge et la conclusion, toutes calculées. Comparer avec les prédictions de la classe. Dernière révélation : B est déplacé en (50 ; 51) ; sa distance, sa marge et sa conclusion changent, son essence non. Vous pouvez aussi glisser un arbre en direct, ou choisir C et changer sa hauteur (boutons − et +) ; « Revenir au scénario initial » restaure les données.",
    },
  ],
};

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [
  {
    id: "distance-minimale",
    terme: "distance minimale",
    anglais: "minimum distance",
    chapitre: 8,
    voir: ["zone-tampon", "relation-spatiale"],
    definition:
      "Plus petite distance entre deux géométries. Entre un point et une zone, c’est la distance au point de la zone le plus proche ; elle est nulle si le point est dans la zone ou sur sa limite.",
  },
  {
    id: "marge-atteinte",
    terme: "marge d’atteinte",
    chapitre: 8,
    voir: ["distance-minimale"],
    definition:
      "Dans ce module, différence entre la hauteur d’un arbre et sa distance minimale au bâtiment (h − d). Positive ou nulle : atteinte géométrique possible ; négative : la hauteur ne suffit pas. Notion pédagogique, et non terme normalisé.",
  },
  {
    id: "geotraitement",
    terme: "géotraitement",
    anglais: "geoprocessing",
    chapitre: 8,
    source: "qgis-introduction",
    voir: ["zone-tampon", "intersection", "jointure-spatiale"],
    definition:
      "Opération d’un SIG qui produit un nouveau jeu de données à partir d’un ou de plusieurs jeux d’entrée : zone tampon, intersection, découpage, jointure spatiale. Le résultat reflète les données au moment du calcul.",
  },
];
