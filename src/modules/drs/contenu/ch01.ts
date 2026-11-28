/** Chapitre 1 — Le parcours : de la donnée à l’information. */
import type { Chapitre, Terme } from "../../../plateforme/types";

export const OBJECTIFS = [
  "**Distinguer** les données à référence spatiale des autres données.",
  "**Identifier** leurs modes de référencement, leurs principales composantes et leurs formes de représentation.",
  "**Expliquer** comment leur dimension spatiale est exploitée dans un SIG pour produire de l’information géographique.",
];
export const INTRO_OBJECTIFS = "À la fin de cette leçon, vous serez en mesure de :";

export const chapitre: Chapitre = {
  numero: 1,
  id: "objectifs",
  titre: "Le parcours : de la donnée à l’information",
  titreCourt: "Le parcours",
  question: "Ce que vous saurez faire à la fin de la leçon.",
  objectifs: [1, 2, 3],
  blocs: [
    { type: "texte", texte: `**${INTRO_OBJECTIFS}**` },
    { type: "liste", ordonnee: true, items: OBJECTIFS },
    { type: "note", texte: "Les trois objectifs sont **observables** : à la fin, vous devriez pouvoir le faire devant quelqu’un, avec un exemple nouveau. Le chapitre 10 vous en donne l’occasion." },
    { type: "intertitre", texte: "Le fil de la leçon" },
    {
      type: "texte",
      texte: "La leçon suit une seule progression, de la **donnée** à l’**information**. Elle part d’un nombre isolé, 12, et lui ajoute ce qui lui manque pour devenir utile : une unité, une grandeur, un objet, une date, puis une localisation. Elle montre ensuite comment un [[sig|SIG]] exploite cette localisation pour relier des données qui n’ont rien d’autre en commun, et produire une information nouvelle — puis comment juger cette information.",
    },
    {
      type: "texte",
      texte: "Dans les figures, l’encre noire représente les **données** : ce qui a été observé, mesuré, enregistré. L’encre rouge est réservée à l’**information** : ce que l’interprétation ou l’analyse produit à partir des données. Gardez cette convention en tête ; elle ne change jamais.",
    },
    { type: "retenir", texte: "Retenez dès maintenant la distinction entre donnée et information : elle revient explicitement à la fin de la leçon." },
    { type: "intertitre", texte: "Deux manières d’utiliser ce module" },
    {
      type: "liste",
      items: [
        "**Présenter en classe** : un parcours guidé de six à sept minutes, projeté, que l’enseignant fait avancer étape par étape. Les détails restent hors du parcours.",
        "**Explorer seul** : les dix chapitres, avec les définitions, les simulations à manipuler, des exemples et contre-exemples, des exercices avec rétroaction, un glossaire et des références (liens en haut de chaque page).",
      ],
    },
    { type: "note", texte: "Le site de l’école, ses arbres, son adresse et son numéro de lot sont **fictifs**. Les systèmes de référence (NAD83 (SCRS), MTM, UTM) et les calculs sont réels." },
  ],
  resume: [
    "La leçon va de la **donnée** (une représentation d’une observation ou d’une mesure) à l’**information** (le sens produit par l’interprétation de données dans un contexte).",
    "Trois objectifs : distinguer les données à référence spatiale ; identifier leurs modes de référencement, leurs composantes et leurs formes de représentation ; expliquer leur exploitation dans un SIG.",
  ],
  presentation: [
    {
      id: "objectifs",
      chapitre: 1,
      titre: INTRO_OBJECTIFS,
      elements: OBJECTIFS,
      revelations: 0,
      duree: 30,
      notes:
        "Lire les trois verbes : distinguer, identifier, expliquer. Annoncer le fil : on part d’un nombre isolé et on arrive à une information produite par un SIG. Préciser la convention : encre noire = données, encre rouge = information produite. Dire que la distinction donnée / information reviendra à la toute fin.",
    },
  ],
};

export const termes: Terme[] = [];
