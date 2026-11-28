/** Chapitre 2 — Une donnée seule n’est pas une information. */
import type { Chapitre, Terme } from "../../../plateforme/types";
import type { ValeurDonnees } from "../figures/ch02/Valeur";
import { ARBRES, ECOLE, ERABLE, REPERE_LOCAL, TERRAIN } from "./site";
import { distancePointRect } from "../../../geometrie/plan";
import { m, nbSouple, couple } from "../../../plateforme/format";

/**
 * Typographie française appliquée à tout le contenu : espace insécable avant « : » et à
 * l’intérieur des guillemets, espace fine insécable avant « ; ? ! », espace insécable entre un
 * nombre et son unité. Les coordonnées passent par couple() (format.ts).
 */
export function typo(t: string): string {
  return t
    .replace(/ :/g, " :")
    .replace(/ ([;?!])/g, " $1")
    .replace(/« /g, "« ")
    .replace(/ »/g, " »")
    .replace(/(\d) (m|km|mètres?|ans?)(?![\p{L}])/gu, "$1 $2");
}
/** Applique typo() à toutes les chaînes d’un objet de contenu (identifiants compris : ils n’ont ni espace ni ponctuation). */
export function typoProfonde<T>(o: T): T {
  if (typeof o === "string") return typo(o) as T;
  if (Array.isArray(o)) return o.map((x) => typoProfonde(x)) as T;
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typoProfonde(v)])) as T;
  return o;
}

// ───────────────────────────────────────────── valeurs calculées (rien n’est écrit en dur)

const H = ERABLE.hauteur;
const P = ERABLE.position;
const ID = ERABLE.id;
/** Distance minimale de l’érable au bâtiment : calculée à partir des deux géométries. */
const D_ECOLE = distancePointRect(P, ECOLE);
const ATTEINT = D_ECOLE <= H;
/** Hauteur moyenne des arbres du site : une donnée traitée. */
const MOYENNE = ARBRES.reduce((s, a) => s + a.hauteur, 0) / ARBRES.length;
const POS = couple(P.x, P.y);
/** Petits nombres en toutes lettres, dans la prose. */
const enLettres = (n: number) => ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"][n] ?? nbSouple(n);
const N_ARBRES = enLettres(ARBRES.length);

const QUESTION = `Si l’érable ${ID} tombait vers l’école, pourrait-il l’atteindre ?`;
const INFORMATION = ATTEINT
  ? `oui, géométriquement : ${m(D_ECOLE)} séparent l’érable du bâtiment, et il mesure ${m(H)}.`
  : `non : ${m(D_ECOLE)} séparent l’érable du bâtiment, et il ne mesure que ${m(H)}.`;

const FIGURE_VALEUR: ValeurDonnees = {
  valeur: H,
  unite: "m",
  etapes: [
    { nom: "Une valeur", phrase: `${nbSouple(H)}` },
    { nom: "Une unité", phrase: `${nbSouple(H)} mètres` },
    { nom: "Une grandeur", phrase: `Hauteur : ${nbSouple(H)} mètres` },
    { nom: "Un objet", phrase: `Hauteur d’un érable : ${nbSouple(H)} mètres` },
    { nom: "Une identité, une date", phrase: `Hauteur de l’érable ${ID}, mesurée le ${ERABLE.dateMesureTexte} : ${nbSouple(H)} mètres` },
    { nom: "Une localisation", phrase: `Érable ${ID}, en ${POS} dans le repère local du site : ${nbSouple(H)} mètres le ${ERABLE.dateMesureTexte}` },
    { nom: "Une question", phrase: QUESTION },
  ],
  champs: [
    { nom: "Identifiant", valeur: ID, etape: 4 },
    { nom: "Objet", valeur: `${ERABLE.nomCommun}`, etape: 3 },
    { nom: "Grandeur", valeur: "hauteur", etape: 2 },
    { nom: "Valeur", valeur: nbSouple(H), etape: 0 },
    { nom: "Unité", valeur: "m", etape: 1 },
    { nom: "Date", valeur: ERABLE.dateMesure, etape: 4 },
    { nom: "x (m)", valeur: nbSouple(P.x), etape: 5 },
    { nom: "y (m)", valeur: nbSouple(P.y), etape: 5 },
    { nom: "Repère", valeur: "local (B-0)", etape: 5 },
  ],
  objet: ERABLE.nomCommun,
  identifiant: ID,
  date: { iso: ERABLE.dateMesure, texte: "17 sept. 2024", mois: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"] },
  position: P,
  terrain: TERRAIN,
  ecole: ECOLE,
  libelles: {
    horsPlan: "Hors du plan",
    plan: "Plan du site · repère local",
    longueur: "longueur",
    hauteur: "hauteur",
    temps: "date",
    borne: "B-0",
    ecole: "École",
    enregistrement: "L’enregistrement",
    information: "Information",
    etapes: "États de la valeur 12",
  },
  information: INFORMATION.charAt(0).toUpperCase() + INFORMATION.slice(1),
};

export const chapitre: Chapitre = typoProfonde<Chapitre>({
  numero: 2,
  id: "donnee-information",
  titre: "Une donnée seule n’est pas une information",
  titreCourt: "La donnée seule",
  question: "Que faut-il ajouter à un nombre pour qu’il devienne une donnée, puis pour qu’il produise une information ?",
  objectifs: [1],
  blocs: [
    {
      type: "texte",
      texte: `Partons d’un nombre : **${nbSouple(H)}**. Seul, il ne dit presque rien. Douze quoi ? Douze de quoi ? Mesuré quand, et où ? La figure suivante lui ajoute, une à une, les précisions qui en font une [[donnee|donnée]] exploitable, puis montre ce qu’il faut encore pour produire une [[information]].`,
    },
    {
      type: "figure",
      figure: "ch02-valeur",
      numero: "2.1",
      titre: "Une valeur prend son sens",
      legende: `Avancez état par état. Hors du plan, la valeur n’a pas de place. L’unité en fait une longueur, la grandeur la redresse en hauteur, l’objet la rattache à une entité (un point), l’identifiant et la date en font une observation datée, la localisation fait entrer l’entité dans le plan du site, à ses coordonnées. Sous la figure, l’enregistrement gagne un champ à chaque état. Encre noire : les données ; encre rouge, au dernier état : l’information.`,
      nature: "donnees-fictives",
      donnees: FIGURE_VALEUR,
    },
    {
      type: "texte",
      texte: `À chaque état, la valeur gagne un peu de sens : une unité (*${nbSouple(H)} mètres*), une grandeur (*une hauteur*), un objet (*un érable*), une identité et une date (*l’érable ${ID}, mesuré le ${ERABLE.dateMesureTexte}*), enfin une localisation (*en ${POS} dans le ${REPERE_LOCAL.nom.toLowerCase()}*). Sans unité, on ne peut rien comparer ; sans objet, on ne sait pas de quoi l’on parle ; sans date, on ne sait pas si la mesure est encore valable ; sans localisation, on ne peut pas relier cet arbre à ce qui l’entoure.`,
    },
    { type: "note", texte: `Chaque état ajoute une **variable visuelle** : la taille (une longueur), l’orientation (une hauteur), la position sur un axe du temps, puis la position dans le plan [ref:bertin-1967]. Le nombre ne change jamais : c’est son contexte qui s’enrichit.` },

    { type: "intertitre", texte: "Ce qu’est une donnée" },
    {
      type: "definition",
      terme: "Donnée",
      texte: "Représentation d’une observation, d’une mesure ou d’un fait, enregistrée sous une forme qui permet de la conserver, de la transmettre et de la traiter.",
      source: "Définition pédagogique, d’après DiBiase, *The Nature of Geographic Information* [ref:dibiase-nature].",
    },
    {
      type: "texte",
      texte: `La hauteur de l’érable ${ID} est une donnée : elle représente une mesure faite sur le terrain, le ${ERABLE.dateMesureTexte}, au ${ERABLE.methode}. Elle n’est pas « brute » pour autant. Personne n’a lu ${m(H)} sur un ruban : la hauteur a été **calculée** à partir d’angles et d’une distance mesurés au clinomètre. Une donnée peut donc résulter d’un traitement.`,
    },
    {
      type: "texte",
      texte: `Une donnée peut aussi en résumer d’autres. La hauteur moyenne des ${N_ARBRES} arbres du site, ${m(MOYENNE)}, est calculée à partir de ${N_ARBRES} mesures ; elle reste une donnée tant qu’on ne l’interprète pas pour répondre à une question. Il est donc faux de dire qu’une donnée est forcément brute ou dépourvue de sens : elle a déjà un sens, celui de ce qu’elle représente.`,
    },
    { type: "note", texte: "Le mot *donnée* vient de « ce qui est donné » au départ d’un raisonnement. Il ne dit rien du travail déjà fait pour l’obtenir." },

    { type: "intertitre", texte: "Ce qu’est une information" },
    {
      type: "definition",
      terme: "Information",
      texte: "Sens produit par l’interprétation de données dans un contexte, en réponse à une question.",
      source: "Définition pédagogique, d’après DiBiase, *The Nature of Geographic Information* [ref:dibiase-nature].",
    },
    {
      type: "texte",
      texte: `Posons une question : *${QUESTION.charAt(0).toLowerCase() + QUESTION.slice(1)}* La hauteur seule ne permet pas d’y répondre. Il faut aussi la position de l’arbre et celle du bâtiment ; de ces deux géométries, on calcule la distance qui les sépare : ${m(D_ECOLE)}. La réponse — ${ATTEINT ? "« oui, géométriquement, il pourrait l’atteindre »" : "« non, il ne pourrait pas l’atteindre »"} — est une **information** : elle naît de la mise en relation de plusieurs données, dans un contexte, pour répondre à une question. Dans la figure, elle apparaît à l’encre rouge.`,
    },
    {
      type: "note",
      texte: "Dans toutes les figures du module, l’encre noire représente les **données** et l’encre rouge l’**information** produite. Une même valeur peut changer d’encre quand elle change de rôle.",
    },
    {
      type: "retenir",
      texte: "Une **donnée** représente une observation, une mesure ou un fait ; elle peut avoir été traitée sans cesser d’être une donnée. Une **information** résulte de l’interprétation de données dans un contexte, en réponse à une question. Retenez cette distinction : elle revient explicitement au chapitre 10.",
    },

    { type: "intertitre", texte: "De l’information à la donnée" },
    {
      type: "texte",
      texte: `La frontière n’est pas fixée une fois pour toutes : elle dépend de l’usage. La conclusion « l’érable ${ID} pourrait atteindre l’école » est une information pour qui se demande si le bâtiment est exposé. Enregistrée dans l’inventaire des arbres, sous la forme d’un champ « peut atteindre un bâtiment : oui », elle devient une **donnée d’entrée** pour une autre analyse : dresser, par exemple, la liste des arbres à faire inspecter en priorité.`,
    },
    {
      type: "texte",
      texte: "La même chaîne vaut pour la hauteur elle-même : le résultat d’un calcul trigonométrique (une information pour l’arpenteur qui voulait connaître la hauteur) est devenu une donnée de l’inventaire. C’est pourquoi une donnée doit garder la trace de sa provenance : comment, quand et par qui elle a été produite. Le chapitre 6 l’appelle *métadonnées* ; le chapitre 9 montre ce qui arrive quand on l’oublie.",
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch02-information",
        mise: `Quatre énoncés à propos des arbres du site.`,
        question: "Lequel est une information, au sens de ce chapitre ?",
        options: [
          {
            texte: `« ${nbSouple(H)} »`,
            correct: false,
            retroaction: "C’est une valeur isolée : ni unité, ni grandeur, ni objet. Ce n’est même pas encore une donnée exploitable.",
          },
          {
            texte: `« Hauteur de l’érable ${ID}, mesurée le ${ERABLE.dateMesureTexte} : ${m(H)} »`,
            correct: false,
            retroaction: "C’est une donnée bien décrite : elle représente une mesure, avec son objet, sa grandeur, son unité et sa date. Elle ne répond à aucune question particulière.",
          },
          {
            texte: `« La hauteur moyenne des ${N_ARBRES} arbres du site est de ${m(MOYENNE)} »`,
            correct: false,
            retroaction: `C’est une donnée **traitée** : une moyenne calculée à partir de ${N_ARBRES} mesures. Un calcul ne suffit pas à produire une information ; il faut une interprétation, en réponse à une question.`,
          },
          {
            texte: `« Situé à ${m(D_ECOLE)} de l’école et haut de ${m(H)}, l’érable ${ID} ${ATTEINT ? "pourrait" : "ne pourrait pas"} l’atteindre s’il tombait vers elle »`,
            correct: true,
            retroaction: "C’est une information : l’interprétation de plusieurs données (une hauteur, deux positions) dans un contexte, pour répondre à une question sur le bâtiment.",
          },
        ],
        explication: "Ce qui distingue l’information n’est pas le calcul, mais l’interprétation : des données mises en relation dans un contexte, pour répondre à une question. Et cette information pourra servir, à son tour, de donnée à une autre analyse.",
      },
    },
    {
      type: "plusLoin",
      titre: "Donnée, information, connaissance : un modèle d’enseignement, pas une norme",
      blocs: [
        {
          type: "texte",
          texte: "On représente souvent la donnée, l’information et la connaissance comme les étages d’une pyramide. Ce schéma est un outil d’enseignement, non une classification normalisée. Il a un défaut : il laisse croire que les données, en bas de la pyramide, sont brutes et dépourvues de sens. Ce chapitre retient une distinction plus opérationnelle, centrée sur l’usage : la même valeur est une donnée quand elle représente une observation, et participe à une information quand on l’interprète pour répondre à une question.",
        },
        {
          type: "texte",
          texte: "En géomatique, cette distinction prend une forme particulière : beaucoup d’informations géographiques naissent de la mise en relation de données par leur **position** (une distance, une inclusion, une intersection). C’est ce que les chapitres 7 et 8 exploitent [ref:dibiase-nature] [ref:gist-bok-ucgis].",
        },
      ],
    },
  ],
  resume: [
    `Une même valeur (${nbSouple(H)}) devient une donnée exploitable quand on lui ajoute une unité, une grandeur, un objet, un identifiant, une date et une localisation.`,
    "Une **donnée** représente une observation, une mesure ou un fait. Elle n’est pas forcément brute : une hauteur mesurée au clinomètre ou une moyenne sont des données traitées.",
    `Une **information** résulte de l’interprétation de données dans un contexte, en réponse à une question : à ${m(D_ECOLE)} de l’école et haut de ${m(H)}, l’érable ${ID} ${ATTEINT ? "pourrait" : "ne pourrait pas"} l’atteindre s’il tombait.`,
    "L’information produite par une analyse peut devenir la donnée d’entrée d’une autre analyse.",
    "Cette distinction revient au chapitre 10.",
  ],
  presentation: [
    {
      id: "ch02-valeur",
      chapitre: 2,
      titre: "Une valeur prend son sens",
      texte: `${nbSouple(H)} : que vous apprend ce nombre ?`,
      figure: { id: "ch02-valeur", donnees: FIGURE_VALEUR },
      revelations: FIGURE_VALEUR.etapes.length - 1,
      duree: 40,
      notes: `Montrer ${nbSouple(H)} seul, hors du plan, et demander : que savez-vous ? (Rien : douze quoi, de quoi ?) Révéler une à une : l’unité en fait une longueur ; la grandeur la redresse en hauteur ; l’objet la rattache à un érable (un point) ; l’identifiant et la date en font une observation datée ; la localisation fait entrer l’arbre dans le plan, en ${POS}. Faire remarquer que la ligne d’enregistrement gagne un champ à chaque fois. Dernière révélation : poser la question de la chute vers l’école ; la réponse, en rouge, est une information.`,
    },
    {
      id: "ch02-distinction",
      chapitre: 2,
      titre: "Donnée ou information ?",
      elements: [
        "**Donnée** : représentation d’une observation, d’une mesure ou d’un fait — pas forcément brute.",
        "**Information** : interprétation de données dans un contexte, en réponse à une question.",
        "L’information d’une analyse peut devenir la donnée d’une autre.",
        "Retenez la distinction : elle revient à la fin.",
      ],
      duree: 15,
      notes: `Lire les deux définitions. Rappeler que la hauteur de ${m(H)} a elle-même été calculée (angles au clinomètre) : une donnée n’est pas forcément brute. Exemple de retour : la réponse « peut atteindre l’école », enregistrée dans l’inventaire, devient la donnée d’une autre analyse (les arbres à inspecter). Annoncer que la distinction revient au chapitre 10.`,
    },
  ],
});

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [];
