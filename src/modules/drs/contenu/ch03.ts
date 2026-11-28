/** Chapitre 3 — Qu’est-ce qu’une référence spatiale ? */
import type { Chapitre, Terme } from "../../../plateforme/types";
import type { SequenceDonnees } from "../figures/ch03/Sequence";
import type { NotionsDonnees } from "../figures/ch03/Notions";
import type { LaboDonnees } from "../figures/ch03/Labo";
import { ARBRES, ECOLE, ERABLE, ORIGINE_MTM7, REPERE_LOCAL, TERRAIN, enGeographique, enMTM7, enUTM19 } from "./site";
import { typoProfonde } from "./ch02";
import { azimut, coordonneesDans, directionCardinale, distance as distancePlane, positionDepuis, type Point } from "../../../geometrie/plan";
import { SCR, distance as distanceGeodesique, lire, lireGeo } from "../../../core/geodesy";
import { m, nb, nbSouple, couple, degres } from "../../../plateforme/format";

// ───────────────────────────────────────────── le point identifiable et l’exemple « 25 »

const BORNE = { id: "B-0", position: { x: 0, y: 0 } as Point };
const VINGT_CINQ = 25;
const NORD: Point = { x: 0, y: VINGT_CINQ };
const TETE = positionDepuis(NORD, BORNE.position);
const C_TETE = coordonneesDans(TETE, BORNE.position);
const LAMPADAIRE = { id: "L-1", nom: "lampadaire" };

const FIGURE_SEQUENCE: SequenceDonnees = {
  valeur: VINGT_CINQ,
  unite: "m",
  deplacement: NORD,
  etapes: [
    { nom: "Valeur", notion: "une valeur", phrase: `${VINGT_CINQ}` },
    { nom: "Mesure", notion: "une mesure", phrase: `${VINGT_CINQ} mètres` },
    { nom: "Relation spatiale", notion: "une relation spatiale", phrase: `${VINGT_CINQ} mètres au nord` },
    { nom: "Référence spatiale", notion: "une référence spatiale", phrase: `${VINGT_CINQ} mètres au nord de la borne ${BORNE.id}` },
    { nom: "Donnée à référence spatiale", notion: "une donnée à référence spatiale", phrase: `Lampadaire ${LAMPADAIRE.id}, à ${VINGT_CINQ} mètres au nord de la borne ${BORNE.id}, soit ${couple(C_TETE.x, C_TETE.y)} dans le repère local` },
  ],
  emprise: { xmin: -30, xmax: 50, ymin: -10, ymax: 40 },
  borne: BORNE,
  objet: LAMPADAIRE,
  libre: { x: 22, y: 3 },
  // positions arbitraires : la relation seule peut se dessiner n’importe où (illustration)
  fantomes: [
    { x: -24, y: 4 },
    { x: -14, y: -7 },
    { x: -5, y: 9 },
    { x: 9, y: -6 },
    { x: 13, y: 11 },
    { x: 33, y: -7 },
    { x: 41, y: 8 },
  ],
  libelles: { horsPlan: "Hors du plan", plan: "Le plan", nord: "N", etapes: "De la valeur à la donnée à référence spatiale", notion: "État" },
};

// ───────────────────────────────────────────── six notions (Fig. 3.2)

const A = ARBRES[0], B = ARBRES[1];
const MTM_A = enMTM7(A.position);
const D_AB = distancePlane(A.position, B.position);
const DIR_AB = directionCardinale(azimut(A.position, B.position));

const FIGURE_NOTIONS: NotionsDonnees = {
  emprise: { xmin: -8, xmax: 80, ymin: -8, ymax: 74 },
  ecole: ECOLE,
  borne: BORNE,
  arbres: [A, B].map((a) => ({ id: a.id, position: a.position })),
  sujet: A.id,
  relation: [A.id, B.id],
  mtm: ORIGINE_MTM7,
  notions: [
    { id: "position", terme: "Position physique", texte: `L’[[position-physique|emplacement réel]] de l’érable ${A.id}, sur le terrain. Il existe avant toute description et ne change pas quand on change de repère.` },
    { id: "coordonnees", terme: "Coordonnées", texte: `Les nombres ${couple(A.position.x, A.position.y)} : la position de l’érable ${A.id} [[coordonnees|lue sur les axes]] d’un repère. D’autres axes donneraient d’autres nombres.` },
    { id: "repere", terme: "Repère spatial", texte: `Une [[repere|origine, des axes orientés et une unité]] : la borne ${BORNE.id}, x vers l’est et y vers le nord du quadrillage, le mètre. Sans lui, les coordonnées n’ont pas de sens.` },
    { id: "src", terme: "Système de référence de coordonnées", texte: `Un [[src|système rattaché à la Terre]] par un référentiel géodésique : ici ${SCR.MTM7_NAD83.nom} (EPSG ${SCR.MTM7_NAD83.epsg}). Le même érable y a pour coordonnées E ${nb(MTM_A.E)} m, N ${nb(MTM_A.N)} m.` },
    { id: "geometrie", terme: "Géométrie", texte: "La [[geometrie|forme et l’emplacement]] d’une entité décrits dans un repère : un point pour un arbre, un polygone (quatre sommets) pour l’emprise de l’école." },
    { id: "relation", terme: "Relation spatiale", texte: `Ce qui [[relation-spatiale|lie deux positions]] : l’érable ${B.id} est à ${m(D_AB)} au ${DIR_AB} de l’érable ${A.id}. Calculée à partir des positions, elle est à l’encre rouge.` },
  ],
  libelles: { src: `${SCR.MTM7_NAD83.court} · EPSG ${SCR.MTM7_NAD83.epsg}`, repere: REPERE_LOCAL.nom, ecole: "École", liste: "Six notions", plan: `Plan du site : repère local d’origine ${BORNE.id} et graduations MTM 7, érables ${A.id} et ${B.id}, école.` },
};

// ───────────────────────────────────────────── laboratoire (Fig. 3.3)

const O1: Point = { x: 0, y: 0 };
const O2: Point = { x: 30, y: 20 };
const DECALAGE = { x: O2.x - O1.x, y: O2.y - O1.y };
const C_A = coordonneesDans(A.position, O1);
const LU_AILLEURS = positionDepuis(C_A, O2);
const ECART = distancePlane(A.position, LU_AILLEURS);
const C_A_R2 = coordonneesDans(A.position, O2);
const nomArbre = (a: { id: string; essence: string }) => `${a.essence.charAt(0).toUpperCase()}${a.essence.slice(1)} ${a.id}`;
/** Complément introduit par « de », contracté au besoin : « de l’érable A », « du chêne C » (essences masculines). */
const designation = (a: { id: string; essence: string }) => `${/^[aeiouyéèêh]/i.test(a.essence) ? "de l’" : "du "}${a.essence} ${a.id}`;
const sens = (v: number, plus: string, moins: string) => `${m(Math.abs(v))} plus ${v >= 0 ? plus : moins}`;
const DECRIT = `${sens(DECALAGE.x, "à l’est", "à l’ouest")} et ${sens(DECALAGE.y, "au nord", "au sud")}`;
const DECRIT_INVERSE = `${sens(-DECALAGE.x, "à l’est", "à l’ouest")} et ${sens(-DECALAGE.y, "au nord", "au sud")}`;

const FIGURE_LABO: LaboDonnees = {
  emprise: { xmin: -12, xmax: 112, ymin: -10, ymax: 92 },
  limites: { xmin: -10, xmax: 100, ymin: -8, ymax: 85 },
  terrain: TERRAIN,
  ecole: ECOLE,
  borne: BORNE,
  objets: ARBRES.map((a) => ({ id: a.id, nom: nomArbre(a), designation: designation(a), position: a.position })),
  objetDefaut: A.id,
  origines: [O1, O2],
  libelles: {
    reperes: ["Repère 1", "Repère 2"],
    traits: ["trait plein", "tireté"],
    ecole: "École",
    point: "Point",
    lecture: "Repère de lecture",
    conserver: "En changeant de repère, conserver",
    conserverOptions: { coordonnees: "les coordonnées", position: "la position physique" },
    enregistrees: "Donnée · repère 1",
    coordonnees: "Coordonnées",
    recalculees: "recalculées",
    position: "Position désignée",
    memePosition: "celle {nom}",
    ecart: "à {d} {nom} (Δx {dx} ; Δy {dy})",
    origines: "Origines, depuis la borne {borne}",
    verrou: "Faites d’abord votre prédiction : le changement de repère se déverrouille ensuite.",
    poignee: "Origine du {repere} : {c} depuis la borne {borne}. Flèches pour déplacer, Maj pour 10 m.",
    plan: "Plan du site avec deux repères de même orientation et de même unité ; arbres A, B et C ; borne B-0 ; école.",
  },
  prediction: {
    question: `Les coordonnées de l’érable ${A.id}, ${couple(C_A.x, C_A.y)}, ont été enregistrées dans le repère 1. Le repère 2 a les mêmes axes et la même unité, mais son origine est ${DECRIT}. Si on lit les mêmes coordonnées dans le repère 2, quelle position désignent-elles ?`,
    questionPresentation: `${couple(C_A.x, C_A.y)}, enregistrées dans le repère 1, lues dans le repère 2 : où est l’érable ?`,
    options: [
      { id: "meme", texte: `La position de l’érable ${A.id} : ce sont les mêmes coordonnées.` },
      { id: "decale", texte: `Une position ${DECRIT} que l’érable.` },
      { id: "inverse", texte: `Une position ${DECRIT_INVERSE} que l’érable.` },
    ],
    retroactions: {
      meme: `Les nombres sont les mêmes, mais ils se mesurent depuis une autre origine. Lues dans le repère 2, les coordonnées ${couple(C_A.x, C_A.y)} désignent le point ${couple(LU_AILLEURS.x, LU_AILLEURS.y)} du repère 1 : à ${m(ECART, 1)} de l’érable.`,
      decale: `Juste : chaque coordonnée se compte depuis l’origine du repère 2, qui est ${DECRIT}. La position désignée suit l’origine : ${m(ECART, 1)} d’écart.`,
      inverse: `C’est le sens du changement des **coordonnées** quand on conserve la **position** : ${couple(C_A.x, C_A.y)} devient ${couple(C_A_R2.x, C_A_R2.y)}. Ici, on conserve les nombres : c’est la position qui suit l’origine.`,
    },
    sansChoix: "Choisissez une réponse avant de vérifier.",
  },
  resultats: {
    lecture1: "Choisissez le repère 2 comme repère de lecture pour comparer.",
    coordonnees: "**Mêmes coordonnées, autre repère : autre position.** Lues dans le repère 2, les coordonnées {c} désignent un point situé à {d} {nom}.",
    position: "**Même position, autre repère : autres coordonnées.** Position {nom} : {c1} dans le repère 1, {c2} dans le repère 2.",
    confondus: "Les deux origines coïncident : les deux repères n’en font qu’un, et les coordonnées désignent la même position.",
  },
};

// ───────────────────────────────────────────── géodésie réelle (pour aller plus loin)

const GEO_A = enGeographique(ERABLE.position);
const UTM_A = enUTM19(ERABLE.position);
const UTM_LU_NAD27 = lire(UTM_A, "UTM19_NAD27");
const ECART_UTM = distanceGeodesique(GEO_A, UTM_LU_NAD27);
const ECART_GEO = distanceGeodesique(GEO_A, lireGeo(GEO_A, "NAD27"));
const ARRONDI = (v: number) => Math.round(v);

export const chapitre: Chapitre = typoProfonde<Chapitre>({
  numero: 3,
  id: "reference-spatiale",
  titre: "Qu’est-ce qu’une référence spatiale ?",
  titreCourt: "Référence spatiale",
  question: "Pourquoi des coordonnées ne suffisent-elles pas, seules, à désigner une position ?",
  objectifs: [1, 2],
  blocs: [
    {
      type: "texte",
      texte: `Au chapitre 2, la localisation a fait entrer l’érable dans le plan du site. Mais qu’est-ce qui permet de dire *où* se trouve une chose ? Reprenons avec une autre valeur : **${VINGT_CINQ}**.`,
    },
    {
      type: "figure",
      figure: "ch03-sequence",
      numero: "3.1",
      titre: "De la valeur à la donnée à référence spatiale",
      legende: `Avancez état par état. Tant que la relation « ${VINGT_CINQ} m au nord » n’est rattachée à aucun point identifiable, elle peut se dessiner n’importe où : les copies grises la satisfont toutes. Rattachée à la borne ${BORNE.id}, elle ne laisse qu’une position. Les coordonnées du dernier état, calculées dans le repère local, sont à l’encre rouge.`,
      nature: "illustration",
      donnees: FIGURE_SEQUENCE,
    },
    {
      type: "liste",
      items: [
        `**Une valeur** — ${VINGT_CINQ} : un nombre, sans unité.`,
        `**Une mesure** — ${VINGT_CINQ} m : une longueur, mais ni direction ni point de départ.`,
        `**Une relation spatiale** — ${VINGT_CINQ} m au nord : une [[relation-spatiale|distance et une direction]] entre deux positions, dont aucune n’est connue. Le même vecteur peut se dessiner partout.`,
        `**Une référence spatiale** — ${VINGT_CINQ} m au nord de la borne ${BORNE.id} : la relation est [[reference-spatiale|rattachée à un point identifiable]] ; il ne reste qu’une position possible.`,
        `**Une donnée à référence spatiale** — le lampadaire ${LAMPADAIRE.id}, à ${VINGT_CINQ} m au nord de la borne ${BORNE.id} : un objet, et ce qu’on sait de lui, [[donnee-reference-spatiale|rattachés à cette position]].`,
      ],
    },
    {
      type: "note",
      texte: `Quel nord ? Ici, celui du quadrillage du repère local, parallèle au quadrillage MTM. Le nord géographique en diffère légèrement. Préciser la direction de référence fait partie de la référence spatiale.`,
    },
    {
      type: "texte",
      texte: `La borne ${BORNE.id} est aussi l’origine du ${REPERE_LOCAL.nom.toLowerCase()}. Dire « ${VINGT_CINQ} m au nord de ${BORNE.id} » revient donc à donner les coordonnées ${couple(C_TETE.x, C_TETE.y)} dans ce repère : une position décrite par rapport à un point se traduit en coordonnées dès que ce point sert d’origine à un repère.`,
    },
    {
      type: "retenir",
      texte: "Une relation spatiale sans point de rattachement décrit un déplacement, pas une position. C’est la **référence** — un point, un repère, un système identifiables — qui transforme une relation en localisation.",
    },
    { type: "note", texte: "Ce chapitre est fictif dans ses objets (borne, lampadaire, arbres), réel dans ses principes et dans ses calculs." },

    { type: "intertitre", texte: "Six notions à ne pas confondre" },
    {
      type: "texte",
      texte: "Dans le langage courant, « position », « coordonnées » et « système » se confondent. En géomatique, ce sont des notions distinctes : la figure suivante les situe dans un même plan.",
    },
    {
      type: "figure",
      figure: "ch03-notions",
      numero: "3.2",
      titre: "Position, coordonnées, repère, SRC, géométrie, relation",
      legende: "Choisissez une notion dans la liste (ou survolez-la) pour la faire ressortir. Le cadre porte deux graduations sur les mêmes lignes : en bas et à gauche, le repère local ; en haut et à droite, MTM fuseau 7.",
      nature: "donnees-fictives",
      donnees: FIGURE_NOTIONS,
    },
    {
      type: "texte",
      texte: `Le ${REPERE_LOCAL.nom.toLowerCase()} est un [[repere|repère spatial]] : une origine, des axes orientés, une unité. Il suffit pour travailler sur le terrain, mais il n’est rattaché à rien d’autre. Un [[src|système de référence de coordonnées]] (SRC) rattache un système de coordonnées à la Terre par un [[referentiel-geodesique|référentiel géodésique]] [ref:iso-19111]. Au Québec, on emploie notamment NAD83 (SCRS) avec la projection MTM, chaque système étant désigné par un code EPSG [ref:mrnf-epsg]. Comme les axes du repère local sont parallèles au quadrillage MTM, passer de l’un à l’autre est ici une simple translation : E = ${nb(ORIGINE_MTM7.E)} + x, N = ${nb(ORIGINE_MTM7.N)} + y.`,
    },
    {
      type: "texte",
      texte: "La [[geometrie|géométrie]] décrit la forme d’une entité (un point, un polygone) par des coordonnées ; elle dépend donc du repère, comme les coordonnées. Une [[relation-spatiale|relation spatiale]] (distance, direction, inclusion) se déduit des géométries ; une distance calculée dans un repère local reste la même dans tout repère qui conserve les distances.",
    },

    { type: "intertitre", texte: "Laboratoire : deux repères, un même plan" },
    {
      type: "texte",
      texte: "Le laboratoire suivant superpose deux repères cartésiens qui ne diffèrent que par leur origine : mêmes axes, même orientation, même unité. Prédisez d’abord ; manipulez ensuite. Déplacez une origine (glisser, ou flèches du clavier ; Maj pour 10 m), choisissez un arbre, changez de repère de lecture en conservant tantôt les coordonnées, tantôt la position physique.",
    },
    {
      type: "figure",
      figure: "ch03-labo",
      numero: "3.3",
      titre: "Changer de repère",
      legende: "Repère 1 en trait plein, repère 2 en tireté. Les arbres sont des positions physiques : ils ne bougent pas. En rouge : ce qui est recalculé (coordonnées dans un autre repère, position désignée par d’autres nombres, écart).",
      nature: "simulation",
      donnees: FIGURE_LABO,
    },
    {
      type: "definition",
      terme: "Premier principe",
      texte: "Des coordonnées identiques peuvent correspondre à des positions physiques différentes lorsqu’elles sont exprimées dans des systèmes de référence différents.",
    },
    {
      type: "definition",
      terme: "Second principe",
      texte: "Une même position physique peut être exprimée par des coordonnées différentes dans des systèmes de référence différents.",
    },
    {
      type: "texte",
      texte: "Conséquence pratique : des coordonnées sans leur système de référence sont une donnée incomplète. Dans un SIG, deux jeux de données exprimés dans des systèmes différents, superposés sans conversion, placent les objets au mauvais endroit — souvent sans aucun message d’erreur.",
    },
    {
      type: "note",
      texte: "Le laboratoire ne montre qu’une **translation** : axes parallèles, même unité. Entre deux SRC réels, le passage peut aussi comporter une rotation, un changement d’échelle, un changement d’ellipsoïde ou une projection. Les deux principes restent vrais.",
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch03-deux-equipes",
        mise: `Deux équipes de terrain décrivent l’érable ${A.id}. La première note ${couple(C_A.x, C_A.y)} ; la seconde, ${couple(C_A_R2.x, C_A_R2.y)}.`,
        question: "Que pouvez-vous conclure ?",
        options: [
          { texte: "L’une des deux équipes s’est forcément trompée.", correct: false, retroaction: "Pas forcément : une même position s’exprime par des coordonnées différentes dans des repères différents (second principe)." },
          { texte: "Les deux peuvent avoir raison, si elles n’ont pas utilisé le même repère ; il faut connaître le repère de chacune pour trancher.", correct: true, retroaction: `Juste. Avec le repère 1 (origine en ${BORNE.id}) et le repère 2 du laboratoire, ces deux couples désignent exactement la même position physique.` },
          { texte: "Les deux équipes décrivent deux arbres différents.", correct: false, retroaction: "On ne peut pas le conclure : sans le repère, des coordonnées différentes ne prouvent pas que les positions diffèrent." },
        ],
        explication: "Des coordonnées ne se comparent qu’accompagnées de leur système de référence. C’est la première question à poser devant un jeu de données.",
      },
    },
    {
      type: "plusLoin",
      titre: "Référentiels géodésiques : les mêmes nombres, ailleurs sur la Terre",
      blocs: [
        {
          type: "texte",
          texte: `Un [[referentiel-geodesique|référentiel géodésique]] fixe la forme, les dimensions et la position d’un ellipsoïde par rapport à la Terre. NAD27 (ellipsoïde de Clarke 1866) et NAD83 (ellipsoïde GRS 80) n’ont ni le même ellipsoïde ni le même ancrage [ref:rncan-reference]. Le premier principe du laboratoire vaut aussi pour les systèmes réels : les mêmes nombres, lus dans l’autre référentiel, désignent un autre lieu.`,
        },
        {
          type: "tableau",
          legende: `Coordonnées de l’érable ${A.id} (calculées à partir du repère local), puis relues dans NAD27. Écarts calculés par la géodésie du module (Mercator transverse, grille NTv2 de RNCan, distance sur l’ellipsoïde GRS 80).`,
          entetes: ["Coordonnées", "Lues dans NAD83 (SCRS)", "Lues dans NAD27", "Écart au sol"],
          lignes: [
            [`UTM fuseau 19N : E ${nb(UTM_A.E, 0)} m, N ${nb(UTM_A.N, 0)} m`, "l’érable", "un autre point", `≈ ${nb(ARRONDI(ECART_UTM))} m`],
            [`Géographiques : ${degres(GEO_A.lat, "lat")}, ${degres(GEO_A.lon, "lon")}`, "l’érable", "un autre point", `≈ ${nb(ARRONDI(ECART_GEO))} m`],
          ],
        },
        {
          type: "texte",
          texte: `L’écart est plus grand pour les coordonnées UTM (≈ ${nb(ARRONDI(ECART_UTM))} m) que pour la latitude et la longitude (≈ ${nb(ARRONDI(ECART_GEO))} m) : les mêmes E et N, convertis en latitude et longitude sur un autre ellipsoïde (Clarke 1866 au lieu de GRS 80), donnent déjà d’autres angles, et le changement d’ancrage du référentiel s’y ajoute. C’est pourquoi un SRC se désigne en entier, référentiel compris : « NAD83 (SCRS) / UTM fuseau 19N » (EPSG ${SCR.UTM19_NAD83.epsg}) n’est pas « NAD27 / UTM fuseau 19N » (EPSG ${SCR.UTM19_NAD27.epsg}).`,
        },
      ],
    },
    {
      type: "plusLoin",
      titre: "Coordonnées géographiques et coordonnées projetées",
      blocs: [
        {
          type: "texte",
          texte: "Les [[coordonnees-geographiques|coordonnées géographiques]] (latitude, longitude) sont des angles mesurés sur l’ellipsoïde ; elles ne sont pas en mètres, et un degré de longitude n’a pas la même longueur au sol à toutes les latitudes. Les [[coordonnees-projetees|coordonnées projetées]] (E, N) sont des distances en mètres sur un plan, obtenues par une [[projection|projection cartographique]] qui déforme nécessairement les distances, les surfaces ou les angles. Au Québec, les systèmes MTM (fuseaux de 3°) et UTM (fuseaux de 6°) reposent tous deux sur la projection de Mercator transverse [ref:mrnf-epsg] [ref:dibiase-nature].",
        },
        {
          type: "tableau",
          legende: `Une seule position physique — l’érable ${A.id} — exprimée dans quatre systèmes (valeurs calculées). Second principe, en vraie grandeur.`,
          entetes: ["Système", "Nature", "Coordonnées de l’érable A"],
          lignes: [
            [REPERE_LOCAL.nom, "repère local, en mètres", `x = ${nbSouple(A.position.x)} m, y = ${nbSouple(A.position.y)} m`],
            [`${SCR.MTM7_NAD83.nom} (EPSG ${SCR.MTM7_NAD83.epsg})`, "projetées, en mètres", `E ${nb(MTM_A.E)} m, N ${nb(MTM_A.N)} m`],
            [`${SCR.UTM19_NAD83.nom} (EPSG ${SCR.UTM19_NAD83.epsg})`, "projetées, en mètres", `E ${nb(UTM_A.E, 0)} m, N ${nb(UTM_A.N, 0)} m`],
            [`${SCR.GEO_NAD83.nom} (EPSG ${SCR.GEO_NAD83.epsg})`, "géographiques, en degrés", `${degres(GEO_A.lat, "lat")}, ${degres(GEO_A.lon, "lon")}`],
          ],
        },
      ],
    },
    {
      type: "plusLoin",
      titre: "Références verticales",
      blocs: [
        {
          type: "texte",
          texte: `Une altitude se mesure à partir d’une surface de référence : c’est la [[reference-verticale|référence verticale]]. L’altitude du sol au pied de l’érable, ${m(ERABLE.altitudeSol, 1)} (valeur fictive), n’a de sens qu’accompagnée de cette référence : ici le ${ERABLE.referenceVerticale}, système de référence altimétrique en vigueur au Canada, défini à partir d’un modèle de [[geoide|géoïde]] [ref:rncan-reference].`,
        },
        {
          type: "texte",
          texte: "Un récepteur GNSS fournit d’abord une hauteur au-dessus de l’ellipsoïde, qui n’est pas une altitude. Des données anciennes peuvent être rapportées à l’ancien système canadien (CGVD28). L’écart entre deux références verticales varie d’un lieu à l’autre : il ne se devine pas, il se calcule avec les outils officiels de conversion. Comme pour la position horizontale, une altitude sans sa référence est une donnée incomplète.",
        },
      ],
    },
  ],
  resume: [
    `Une valeur (${VINGT_CINQ}), une mesure (${VINGT_CINQ} m), une relation spatiale (${VINGT_CINQ} m au nord) et une référence spatiale (${VINGT_CINQ} m au nord de la borne ${BORNE.id}) ne disent pas la même chose : seule la référence désigne une position unique.`,
    "Des coordonnées n’ont de sens que dans un repère (origine, axes orientés, unité). Un système de référence de coordonnées rattache ce repère à la Terre par un référentiel géodésique.",
    "Mêmes coordonnées, systèmes différents : positions différentes. Même position, systèmes différents : coordonnées différentes.",
    "Position physique, coordonnées, repère spatial, SRC, géométrie et relation spatiale sont six notions distinctes.",
    `Les mêmes nombres lus dans un autre référentiel géodésique désignent un autre lieu : pour l’érable ${A.id}, ≈ ${nb(ARRONDI(ECART_GEO))} m en latitude et longitude, ≈ ${nb(ARRONDI(ECART_UTM))} m en UTM, entre NAD27 et NAD83.`,
  ],
  presentation: [
    {
      id: "ch03-sequence",
      chapitre: 3,
      titre: "Qu’est-ce qu’une référence spatiale ?",
      texte: `${VINGT_CINQ}… mais où ?`,
      figure: { id: "ch03-sequence", donnees: FIGURE_SEQUENCE },
      revelations: FIGURE_SEQUENCE.etapes.length - 1,
      duree: 30,
      notes: `Montrer ${VINGT_CINQ} : une valeur. Révéler : ${VINGT_CINQ} m, une mesure (une longueur, sans direction) ; ${VINGT_CINQ} m au nord, une relation spatiale — demander où la dessiner : partout, montrer les copies grises ; ${VINGT_CINQ} m au nord de la borne ${BORNE.id}, une référence spatiale : une seule position ; enfin le lampadaire ${LAMPADAIRE.id}, une donnée à référence spatiale, et ses coordonnées ${couple(C_TETE.x, C_TETE.y)} dans le repère dont ${BORNE.id} est l’origine.`,
    },
    {
      id: "ch03-labo",
      chapitre: 3,
      titre: "Changer de repère",
      elements: [
        "Mêmes coordonnées, autre repère : **autre position**.",
        "Même position, autre repère : **autres coordonnées**.",
      ],
      figure: { id: "ch03-labo", donnees: FIGURE_LABO },
      revelations: 2,
      duree: 40,
      notes: `Présenter les deux repères (même orientation, même unité, origines différentes). Lire la question et faire voter à main levée : même endroit, ${DECRIT}, ou l’inverse ? Révéler : les mêmes nombres, lus dans le repère 2, désignent un point à ${m(ECART, 1)} de l’érable (premier principe). Révélation suivante : on conserve cette fois la position ; les coordonnées deviennent ${couple(C_A_R2.x, C_A_R2.y)} (second principe). Conclure : des coordonnées sans leur système de référence sont incomplètes.`,
    },
  ],
});

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [
  {
    id: "geoide",
    terme: "géoïde",
    anglais: "geoid",
    chapitre: 3,
    source: "rncan-reference",
    voir: ["reference-verticale"],
    definition: "Surface sur laquelle le potentiel de pesanteur est constant et qui coïncide approximativement avec le niveau moyen des mers. Les altitudes se mesurent à partir d’une surface de ce type, et non à partir de l’ellipsoïde.",
  },
];
