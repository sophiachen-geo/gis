/** Chapitre 10 — Bilan : de la donnée à l’information. */
import type { Chapitre, Terme } from "../../../plateforme/types";
import { ERABLE, ECOLE, BATIMENT_ECOLE, ORIGINE_MTM7, REPERE_LOCAL } from "./site";
import { OBJECTIFS } from "./ch01";
import { exposition } from "../../../geometrie/exposition";
import type { DonneesChaine10 } from "../figures/ch10/ChaineDonnee";
import { m, couple, nb } from "../../../plateforme/format";

const RES = exposition({ id: ERABLE.id, essence: "érable", hauteur: ERABLE.hauteur, position: ERABLE.position }, ECOLE);
const D_A = m(RES.distance);
const H_A = m(ERABLE.hauteur);
const POS_A = couple(ERABLE.position.x, ERABLE.position.y);
const CONCLUSION = "La référence spatiale permet de rattacher les données à l’espace. Le SIG permet notamment d’exploiter cette dimension pour établir des relations, effectuer des analyses et produire de l’information géographique.";
const [PHRASE_1, PHRASE_2] = [CONCLUSION.slice(0, CONCLUSION.indexOf(".") + 1), CONCLUSION.slice(CONCLUSION.indexOf(".") + 2)];

/** Scénario de transfert — FICTIF : bornes d’incendie, maisons, seuil de desserte. */
const SEUIL = 110;
const SEUIL_M = m(SEUIL);

const DONNEES_CHAINE: DonneesChaine10 = {
  arbre: {
    id: ERABLE.id,
    essence: "érable",
    nomCommun: ERABLE.nomCommun,
    nomLatin: ERABLE.nomLatin,
    hauteur: ERABLE.hauteur,
    dateMesure: ERABLE.dateMesure,
    dateMesureTexte: ERABLE.dateMesureTexte,
    methode: ERABLE.methode,
    distanceVisee: 20,
    hauteurOeil: 1.6,
    position: ERABLE.position,
  },
  batiment: { id: BATIMENT_ECOLE.id, nom: BATIMENT_ECOLE.nom, usage: BATIMENT_ECOLE.usage, etages: BATIMENT_ECOLE.etages, emprise: ECOLE },
  origineMTM7: ORIGINE_MTM7,
  emprise: { xmin: -6, xmax: 70, ymin: -5, ymax: 64 },
  etapes: [
    {
      court: "Observation",
      titre: "Une mesure",
      nature: "donnee",
      texte: `Le ${ERABLE.dateMesureTexte}, deux visées au clinomètre, à 20 m du tronc, donnent la hauteur de l’érable : ${H_A}. C’est déjà une donnée — la représentation d’une mesure, elle-même issue d’un petit calcul trigonométrique. Mais elle n’est rattachée à aucun lieu. (Hauteur de l’œil : valeur d’illustration.)`,
    },
    {
      court: "Donnée localisée",
      titre: "Une donnée à référence spatiale",
      nature: "donnee",
      texte: `L’enregistrement « érable A » reçoit une géométrie, le point ${POS_A}, exprimée dans un repère défini : le ${REPERE_LOCAL.nom.toLowerCase()}, d’origine ${REPERE_LOCAL.origine}, lui-même rattaché à MTM fuseau 7, NAD83 (SCRS). La hauteur est maintenant attachée à un lieu.`,
    },
    {
      court: "Intégration",
      titre: "Deux couches, un même repère",
      nature: "donnee",
      texte: "Le SIG superpose une autre couche, les bâtiments, produite indépendamment. Rien ne relie les deux tables — aucun identifiant commun — sauf leur position dans le même système de référence.",
    },
    {
      court: "Analyse",
      titre: "Distance, zone tampon, intersection",
      nature: "information",
      texte: `Le SIG calcule la distance minimale du tronc à l’emprise (${D_A}), trace une zone tampon de rayon égal à la hauteur (${H_A}) et détecte l’intersection. Ces résultats sont dérivés : aucune des deux couches ne les contenait.`,
    },
    {
      court: "Information",
      titre: "Une information géographique",
      nature: "information",
      texte: "La mise en relation spatiale produit un énoncé nouveau, qui répond à la question du chapitre 8. Le chapitre 9 en a fixé la portée : une possibilité géométrique, pas un risque.",
    },
    {
      court: "Nouvelle donnée",
      titre: "L’information redevient une donnée",
      nature: "donnee",
      texte: "Jugée et documentée, l’information devient un attribut de la couche « Arbres ». Elle sert alors de donnée d’entrée à une autre analyse : une requête attributaire choisit les arbres à faire inspecter. Sa généalogie (source, méthode, date) doit la suivre dans les métadonnées.",
    },
  ],
  textes: {
    axe: "Étapes, de l’observation à l’information",
    coupe: "Coupe verticale : l’observateur, le tronc, deux visées au clinomètre",
    plan: "Plan du site, repère local en mètres",
    sol: "sol",
    oeil: "œil",
    visee: "visée",
    origine: "B-0",
    grandeur: "Grandeur",
    objet: "Objet",
    date: "Date",
    methode: "Méthode",
    coucheArbres: "Couche « Arbres »",
    coucheBatiments: "Couche « Bâtiments »",
    champs: { id: "ID", essence: "Essence", hauteur: "Hauteur (m)", date: "Mesurée le", geometrie: "Géométrie", nom: "Nom", usage: "Usage", etages: "Étages", atteinte: "Atteinte possible" },
    src: "Système de référence",
    srcLocal: `${REPERE_LOCAL.nom}, origine ${REPERE_LOCAL.origine}`,
    srcMTM: "En MTM 7, NAD83 (SCRS)",
    point: "POINT",
    polygone: "POLYGONE",
    analyse: { distance: "Distance minimale", tampon: "Zone tampon, rayon", intersection: "Intersection", oui: "oui" },
    information: "L’érable A pourrait géométriquement atteindre l’école.",
    jugement: "Portée, fixée au chapitre 9 : un tri géométrique fondé sur des données fictives, pas une évaluation du risque.",
    oui: "oui",
    genealogie: `Généalogie : attribut dérivé — distance minimale ≤ hauteur, contact compris ; hauteur mesurée le ${ERABLE.dateMesure}.`,
    requete: "Nouvelle analyse — requête attributaire : « Atteinte possible = oui »",
    resultatRequete: "→ arbre A : inspection par un arboriste à planifier",
    surPlan: { information: "pourrait atteindre", selection: "à inspecter" },
  },
};

// ───────────────────────────────────────────── évaluation formative (scénario fictif)

const BORNES = [
  ["BI-101", 246512.4, 5184233.8, "en service"],
  ["BI-102", 246688.0, 5184121.5, "en service"],
  ["BI-103", 246590.7, 5183978.2, "hors service"],
] as const;
const MAISONS = [
  ["0412-87", "14, rue des Trembles", "1978"],
  ["0412-88", "18, rue des Trembles", "1981"],
  ["0415-02", "203, avenue du Coteau", "2019"],
] as const;

export const chapitre: Chapitre = {
  numero: 10,
  id: "retour",
  titre: "Bilan : de la donnée à l’information",
  titreCourt: "Le bilan",
  question: "Qu’avons-nous transformé, de la première donnée à l’information finale ?",
  objectifs: [1, 2, 3],
  blocs: [
    {
      type: "texte",
      texte: "Au chapitre 2, le nombre 12 a pris son sens à mesure que le contexte s’ajoutait : une unité, une grandeur, un objet, une date, puis une localisation. Nous avions distingué la [[donnee|donnée]], représentation d’une observation, d’une mesure ou d’un fait, de l’[[information]], sens produit par l’interprétation de données dans un contexte, en réponse à une question. Vous deviez garder cette distinction en tête : revenons-y, avec tout ce que la leçon y a ajouté.",
    },
    { type: "intertitre", texte: "Du 12 de l’érable à une information géographique" },
    {
      type: "figure",
      figure: "ch10-chaine",
      numero: "10.1",
      titre: "De l’observation à l’information, et retour",
      legende: "Avancez d’étape en étape. Encre noire : données ; encre rouge, doublée d’un tireté : information produite. Une ligne de rappel relie l’enregistrement de la fiche à sa géométrie sur le plan. À la dernière étape, l’information, jugée et documentée, redevient une donnée pour une autre analyse.",
      donnees: DONNEES_CHAINE,
      nature: "donnees-fictives",
    },
    {
      type: "liste",
      ordonnee: true,
      items: [
        `**Une observation.** La hauteur ${H_A}, mesurée au clinomètre le ${ERABLE.dateMesureTexte}. C’est une donnée : elle représente une mesure, même si elle résulte déjà d’un calcul.`,
        `**Une donnée à référence spatiale.** L’enregistrement reçoit une [[geometrie|géométrie]], le point ${POS_A}, dans un repère défini, rattaché à un [[src|système de référence de coordonnées]] : c’est un [[referencement-direct|référencement direct]].`,
        "**Une intégration.** La couche des bâtiments, produite à part, se superpose à celle des arbres parce que les deux partagent le même système de référence. Aucune [[jointure-attributaire|jointure attributaire]] n’était possible : c’est l’espace qui les relie.",
        `**Une analyse.** Distance minimale (${D_A}), [[zone-tampon]] de rayon ${H_A}, [[intersection]] détectée.`,
        "**Une information géographique.** « L’érable A pourrait géométriquement atteindre l’école. » Cet énoncé n’était dans aucune des deux couches : la mise en relation spatiale l’a produit.",
        "**Une nouvelle donnée.** Jugée (chapitre 9) et documentée, l’information devient un attribut — « atteinte possible : oui » — accompagné de sa [[genealogie|généalogie]]. Elle peut alimenter une autre analyse : choisir les arbres à faire inspecter par un arboriste.",
      ],
    },
    {
      type: "note",
      texte: `La valeur ${H_A} n’a jamais changé. Ce qui a changé : son contexte, sa référence spatiale, sa mise en relation avec d’autres données — et donc ce qu’on peut en tirer.`,
    },
    {
      type: "texte",
      texte: "Vous retrouvez la distinction du chapitre 2 : une donnée n’est pas forcément brute (la hauteur résulte d’un calcul), et une information peut redevenir une donnée pour une autre analyse. Ce qui fait la différence, ce n’est pas la forme d’une valeur, c’est son rôle : représenter une observation, ou répondre à une question dans un contexte.",
    },
    { type: "intertitre", texte: "En une phrase" },
    { type: "retenir", texte: CONCLUSION },
    { type: "intertitre", texte: "Retour aux trois objectifs" },
    {
      type: "tableau",
      entetes: ["Objectif", "Où", "Ce que vous pouvez maintenant faire"],
      lignes: [
        [OBJECTIFS[0], "Chapitres 2 à 4", `Reconnaître qu’une donnée est à référence spatiale lorsqu’elle est rattachée à une localisation dans un espace défini — comme la hauteur de l’érable, une fois associée au point ${POS_A} du repère du site. Une valeur sans référence spatiale, même mesurée avec soin, ne peut pas être mise en relation avec d’autres par sa position.`],
        [OBJECTIFS[1], "Chapitres 5 et 6", "Nommer le mode de référencement (direct par coordonnées ; indirect par une adresse, un code postal ou un numéro de lot ; linéaire le long de l’allée), les composantes d’une donnée (référence spatiale, géométrie, attributs, temps, métadonnées, qualité) et sa forme de représentation (vectorielle ou matricielle)."],
        [OBJECTIFS[2], "Chapitres 7 à 9", "Montrer comment des relations spatiales (distance, intersection), une zone tampon et une superposition de couches produisent une information qu’aucune couche ne contenait, puis juger cette information selon la qualité des données et leur adéquation à l’usage."],
      ],
      legende: "Les trois objectifs du chapitre 1 et les chapitres qui les ont travaillés.",
    },
    { type: "intertitre", texte: "Évaluation formative : un autre problème" },
    {
      type: "texte",
      texte: `Le raisonnement vaut ailleurs que dans une cour d’école. Une municipalité **fictive** veut savoir quelles maisons d’un quartier se trouvent à plus de ${SEUIL_M} de toute borne d’incendie. Ce seuil de ${SEUIL_M} est **fictif**, choisi pour l’exercice : il ne correspond à aucune norme. La municipalité dispose de deux jeux de données, dont voici des extraits, eux aussi fictifs.`,
    },
    {
      type: "tableau",
      entetes: ["Borne", "E (m)", "N (m)", "État"],
      lignes: BORNES.map(([id, e, n, etat]) => [id, nb(e, 1), nb(n, 1), etat]),
      legende: "Couche « Bornes d’incendie » (extrait fictif). Coordonnées en MTM fuseau 7, NAD83 (SCRS), levées au GNSS.",
    },
    {
      type: "tableau",
      entetes: ["Matricule", "Adresse", "Construction"],
      lignes: MAISONS.map(([id, adr, an]) => [id, adr, an]),
      legende: "Rôle des maisons (extrait fictif). Aucune coordonnée : seulement une adresse civique.",
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch10-donnees",
        multiple: true,
        question: "Parmi ces éléments, lesquels sont des données à référence spatiale ?",
        options: [
          {
            texte: "Les bornes, avec leurs coordonnées E et N",
            correct: true,
            retroaction: "Chaque borne est rattachée à une position par des coordonnées dans un système de référence défini (MTM 7, NAD83 (SCRS)).",
          },
          {
            texte: "Les maisons, décrites par leur adresse civique",
            correct: true,
            retroaction: "Une adresse est un identifiant géographique : elle rattache la maison à un lieu, indirectement. Il faudra la géocoder pour calculer des distances.",
          },
          {
            texte: `Le seuil de ${SEUIL_M}`,
            correct: false,
            retroaction: "C’est un paramètre de l’analyse, un critère choisi : il ne décrit aucune observation localisée.",
          },
          {
            texte: "L’année de construction de chaque maison, seule dans une liste séparée, sans matricule ni adresse",
            correct: false,
            retroaction: "Sans identifiant qui la relie à une maison ou à un lieu, cette valeur ne peut être rattachée ni à une entité ni à l’espace.",
          },
        ],
        explication: "Une donnée est à référence spatiale lorsqu’elle est rattachée, directement ou indirectement, à une localisation dans un espace défini.",
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch10-mode",
        question: "Quel est le mode de référencement des maisons, et qu’implique-t-il pour l’analyse ?",
        options: [
          {
            texte: "Direct : une adresse désigne un endroit précis, on peut mesurer des distances à partir d’elle.",
            correct: false,
            retroaction: "Une adresse ne contient pas de coordonnées. On ne peut pas calculer une distance à partir d’une chaîne de caractères.",
          },
          {
            texte: "Indirect : l’adresse est un identifiant géographique qu’il faut géocoder pour obtenir une position.",
            correct: true,
            retroaction: "Le géocodage associe des coordonnées à chaque adresse à l’aide d’une base de référence (par exemple un réseau de rues avec ses plages d’adresses). Ce n’est qu’ensuite que la distance aux bornes se calcule.",
          },
          {
            texte: "Aucun : une adresse n’est pas une référence spatiale.",
            correct: false,
            retroaction: "Une adresse est bien une référence spatiale, indirecte : elle désigne un lieu qu’une table de correspondance permet de localiser.",
          },
        ],
        explication: "Les bornes sont référencées directement (coordonnées), les maisons indirectement (adresses) : il faut les ramener à un même mode — des coordonnées dans un même SRC — avant l’analyse.",
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch10-representation",
        question: "Après le géocodage, comment représenter les deux jeux de données pour mesurer des distances en mètres ?",
        options: [
          {
            texte: "En mode vectoriel, par des points, les deux couches exprimées dans le même SRC projeté (par exemple MTM 7, NAD83 (SCRS))",
            correct: true,
            retroaction: "Des points conservent chaque entité et ses attributs ; un SRC projeté commun, en mètres, rend les distances calculables et comparables au seuil.",
          },
          {
            texte: "En latitude et longitude, en mesurant les écarts directement en degrés",
            correct: false,
            retroaction: "Un degré de longitude ne vaut pas la même distance qu’un degré de latitude, et un seuil en mètres ne se compare pas à des degrés.",
          },
          {
            texte: "En mode matriciel, avec des cellules de 200 m",
            correct: false,
            retroaction: `Des cellules plus grandes que le seuil (${SEUIL_M}) effaceraient justement les écarts qu’on cherche à mesurer, et fusionneraient plusieurs maisons dans une même cellule.`,
          },
          {
            texte: "Aucune représentation n’est nécessaire : un tableau des adresses suffit",
            correct: false,
            retroaction: "Sans géométrie, le SIG ne peut établir aucune relation spatiale entre une maison et une borne.",
          },
        ],
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch10-operation",
        multiple: true,
        question: "Quelles opérations spatiales répondent à la question de la municipalité ?",
        options: [
          {
            texte: `Tracer une zone tampon de ${SEUIL_M} autour de chaque borne, puis sélectionner les maisons qui n’intersectent aucune zone`,
            correct: true,
            retroaction: "C’est le raisonnement du laboratoire : zone tampon, puis requête spatiale (intersection), ici inversée pour garder les maisons hors de toute zone.",
          },
          {
            texte: `Calculer, pour chaque maison, la distance à la borne la plus proche et la comparer à ${SEUIL_M}`,
            correct: true,
            retroaction: "Équivalent : une jointure spatiale par proximité donne la borne la plus proche et sa distance, qu’on compare au seuil.",
          },
          {
            texte: "Joindre les deux tables par une colonne commune",
            correct: false,
            retroaction: "Les deux tables n’ont aucun attribut commun : c’est leur position qui les relie, d’où une jointure spatiale, pas attributaire.",
          },
          {
            texte: "Trier les maisons par année de construction",
            correct: false,
            retroaction: "C’est une opération attributaire ; elle n’utilise pas la position et ne dit rien de la distance aux bornes.",
          },
        ],
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch10-information",
        question: "Lequel de ces éléments est une information produite par l’analyse ?",
        options: [
          {
            texte: "Les coordonnées de la borne BI-101",
            correct: false,
            retroaction: "C’est une donnée d’entrée : la représentation d’un levé GNSS.",
          },
          {
            texte: "L’adresse « 14, rue des Trembles »",
            correct: false,
            retroaction: "C’est une donnée d’entrée, un identifiant géographique enregistré au rôle.",
          },
          {
            texte: `La liste des maisons situées à plus de ${SEUIL_M} de toute borne`,
            correct: true,
            retroaction: "Elle ne figurait dans aucun des deux jeux : elle naît de leur mise en relation spatiale, en réponse à la question posée.",
          },
          {
            texte: "L’état « hors service » de la borne BI-103",
            correct: false,
            retroaction: "C’est un attribut enregistré, donc une donnée — mais une donnée qui devrait influer sur l’analyse.",
          },
        ],
        explication: "Comme pour l’érable : l’information est l’énoncé nouveau que la relation spatiale produit, et elle pourra devenir à son tour une donnée (par exemple pour planifier de nouvelles bornes).",
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch10-limite",
        multiple: true,
        mise: `L’analyse indique que la maison du 203, avenue du Coteau est à 104 m de la borne la plus proche (valeur fictive), donc sous le seuil de ${SEUIL_M}.`,
        question: "Quelles limites faut-il signaler avant de conclure qu’elle est bien desservie ?",
        options: [
          {
            texte: "La distance est mesurée à vol d’oiseau, alors qu’un tuyau suit les rues et contourne les bâtiments",
            correct: true,
            retroaction: "La distance euclidienne sous-estime le trajet réel ; une analyse de réseau, le long des rues, serait plus adéquate à l’usage.",
          },
          {
            texte: "Une adresse géocodée par interpolation le long d’un tronçon de rue peut être décalée de plusieurs dizaines de mètres",
            correct: true,
            retroaction: `Avec une marge de seulement 6 m sous le seuil, une erreur de position de cet ordre rend la conclusion incertaine — comme pour le chêne C au chapitre 9.`,
          },
          {
            texte: "La borne la plus proche pourrait être hors service, ou les données des bornes ne plus être à jour",
            correct: true,
            retroaction: "Si la borne la plus proche est BI-103, hors service, la maison n’est pas desservie par elle : un attribut ignoré change la conclusion.",
          },
          {
            texte: "Le calcul du SIG est approximatif : il arrondit les distances",
            correct: false,
            retroaction: "Le calcul est exact pour les données fournies. Ce sont les données (position, actualité, complétude) et le critère choisi qui limitent la conclusion.",
          },
        ],
        explication: "Un calcul exact ne garantit pas une interprétation valide : la conclusion dépend de la qualité des données et de l’adéquation du critère à l’usage.",
      },
    },
    {
      type: "plusLoin",
      titre: "L’information d’une analyse, donnée d’une autre : la généalogie",
      blocs: [
        {
          type: "texte",
          texte: "Quand un résultat d’analyse devient un attribut, il faut pouvoir retrouver d’où il vient : les données sources, leur date, la méthode, les paramètres (ici, le critère distance ≤ hauteur). Les normes de métadonnées prévoient pour cela une section de généalogie [ref:iso-19115-1]. Sans elle, l’attribut « atteinte possible : oui » serait pris pour une observation, ou réutilisé après la croissance de l’arbre comme s’il était toujours valide.",
        },
      ],
    },
  ],
  resume: [
    "La même valeur (12 m) passe d’une observation à une donnée à référence spatiale lorsqu’elle est rattachée à une position dans un repère défini.",
    "Le SIG intègre des jeux de données indépendants parce qu’ils partagent un système de référence, puis les analyse (distance, zone tampon, intersection).",
    "L’analyse produit une information géographique nouvelle ; jugée et documentée (généalogie), elle peut devenir une donnée pour une autre analyse.",
    `${CONCLUSION}`,
    "Le raisonnement se transfère : identifier les données et leur référence, le mode de référencement, la représentation, l’opération spatiale, l’information produite et ses limites.",
  ],
  presentation: [
    {
      id: "ch10-chaine",
      chapitre: 10,
      titre: "De la donnée à l’information géographique",
      figure: { id: "ch10-chaine", donnees: DONNEES_CHAINE },
      revelations: 5,
      duree: 20,
      notes: `Rappeler le 12 du chapitre 2. Faire avancer rapidement : 1) l’observation (${H_A}, clinomètre, ${ERABLE.dateMesureTexte}) ; 2) la donnée à référence spatiale (le point ${POS_A} dans le repère du site) ; 3) l’intégration (les bâtiments, même repère) ; 4) l’analyse (${D_A}, zone tampon de ${H_A}, intersection) ; 5) l’information, en rouge ; 6) l’information jugée devient un attribut, donnée d’une nouvelle requête. Question à la classe : à quelle étape la valeur 12 a-t-elle changé ? Réponse : jamais ; c’est son contexte qui a changé.`,
    },
    {
      id: "ch10-conclusion",
      chapitre: 10,
      titre: PHRASE_1,
      texte: PHRASE_2,
      duree: 10,
      notes: `Lire la phrase. Revenir aux trois verbes des objectifs : distinguer, identifier, expliquer. Proposer le transfert, à voix haute : des bornes d’incendie et des maisons à moins de ${SEUIL_M} (seuil fictif) — quelles données, quelle référence, quelle opération, quelle information, quelle limite ? L’évaluation formative du chapitre 10 reprend ces questions.`,
    },
  ],
};

/** Termes propres à ce chapitre, absents du glossaire commun (« généalogie » est défini au chapitre 6). */
export const termes: Terme[] = [];
