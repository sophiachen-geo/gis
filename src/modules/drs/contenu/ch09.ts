/** Chapitre 9 — Du résultat au jugement critique. */
import type { Chapitre, Terme } from "../../../plateforme/types";
import { ARBRES, ECOLE, BATIMENT_ECOLE } from "./site";
import { exposition } from "../../../geometrie/exposition";
import { evaluer, partieAPortee, PROBLEMES, type Conclusion, type IdProbleme, type ParametresProblemes } from "../figures/ch09/qualite";
import type { DonneesQualite } from "../figures/ch09/Qualite";
import type { DonneesChaine } from "../figures/ch09/Chaine";
import { m, nb, nbSouple, couple, INSEC } from "../../../plateforme/format";

// ───────────────────────────────────────────── valeurs calculées (jamais écrites en dur)

const [A] = ARBRES;
const RES_A = exposition(A, ECOLE);
const PORTEE_A = partieAPortee(A, ECOLE);
const AIRE_A = `${nb(PORTEE_A.aire, 0)}${INSEC}m²`;
const SECTEUR_A = `${nb(PORTEE_A.secteur?.ouverture ?? 0, 0)}°`;
const PART_A = `${nb(((PORTEE_A.secteur?.ouverture ?? 0) / 360) * 100, 0)}${INSEC}%`;
const D_A = m(RES_A.distance);
const H_A = m(A.hauteur);
const MARGE_A = m(RES_A.marge);

/** Valeurs FICTIVES des problèmes de qualité (défi de la fig. 9.2). */
export const PARAMETRES: ParametresProblemes = {
  annees: 10,
  croissance: { érable: 0.3, chêne: 0.4 },
  arbreManquant: { id: "D", essence: "frêne", hauteur: 14, position: { x: 28, y: 34 } },
  decalage: { x: 2, y: 6 },
  annexe: { xmin: 60, xmax: 65, ymin: 31, ymax: 37 },
  ep: 5,
  eh: 2,
};
const JEU = { arbres: ARBRES, batiment: ECOLE };

const CONCLUSIONS: Record<Conclusion, string> = { certaine: "atteinte possible", exclue: "atteinte exclue", incertaine: "incertaine" };

/** Effet d’un problème seul, calculé : « C : atteinte exclue → atteinte possible ». */
function effet(id: IdProbleme): string {
  const { lignes } = evaluer(JEU, { [id]: true }, PARAMETRES);
  const ch = lignes.filter((l) => l.change);
  if (!ch.length) return "aucune conclusion ne change";
  return ch.map((l) => `${l.id} : ${l.original ? CONCLUSIONS[l.original.conclusion] : "absent, jamais analysé"} → ${CONCLUSIONS[l.scenario.conclusion]}`).join(" ; ");
}
const conclusionSeule = (id: IdProbleme, arbre: string) => evaluer(JEU, { [id]: true }, PARAMETRES).lignes.find((l) => l.id === arbre)!;
const C_PERIME = conclusionSeule("hauteursPerimees", "C");
const C_REPERE = conclusionSeule("repereErrone", "C");
const C_ANNEXE = conclusionSeule("emprisePerimee", "C");
const C_INCERT_H = conclusionSeule("incertitudeHauteur", "C");
const A_REPERE = conclusionSeule("repereErrone", "A");
const P = PARAMETRES;
const D = P.arbreManquant;
const CROISSANCE = `érable ${nbSouple(P.croissance["érable"], 2)}${INSEC}m/an, chêne ${nbSouple(P.croissance["chêne"], 2)}${INSEC}m/an`;

// ───────────────────────────────────────────── figures

const EMPRISE_PLAN = { xmin: -7, xmax: 92, ymin: -5, ymax: 80 };

const DONNEES_CHAINE: DonneesChaine = {
  arbre: A,
  autres: ARBRES.slice(1),
  batiment: ECOLE,
  nomBatiment: `${BATIMENT_ECOLE.id} · ${BATIMENT_ECOLE.nom}`,
  emprise: { xmin: 22, xmax: 86, ymin: 20, ymax: 71 },
  couches: [
    {
      id: "arbres",
      nom: "Couche « Arbres » — ce que nous avons",
      champs: [
        { id: "id", libelle: "ID" },
        { id: "essence", libelle: "Essence" },
        { id: "hauteur", libelle: "Hauteur (m)" },
        { id: "x", libelle: "x (m)" },
        { id: "y", libelle: "y (m)" },
        { id: "etat", libelle: "État (inspection)", absent: true },
        { id: "defauts", libelle: "Défauts", absent: true },
        { id: "inclinaison", libelle: "Inclinaison", absent: true },
      ],
      lignes: ARBRES.map((a) => [a.id, a.essence, nbSouple(a.hauteur), nbSouple(a.position.x), nbSouple(a.position.y), "—", "—", "—"]),
    },
    {
      id: "batiments",
      nom: "Couche « Bâtiments » — ce que nous avons",
      champs: [
        { id: "id", libelle: "ID" },
        { id: "nom", libelle: "Nom" },
        { id: "usage", libelle: "Usage" },
        { id: "etages", libelle: "Étages" },
        { id: "emprise", libelle: "Emprise (m)" },
        { id: "structure", libelle: "Structure, toiture", absent: true },
        { id: "occupation", libelle: "Occupation, horaires", absent: true },
      ],
      lignes: [[BATIMENT_ECOLE.id, BATIMENT_ECOLE.nom, BATIMENT_ECOLE.usage, String(BATIMENT_ECOLE.etages), `x de ${nbSouple(ECOLE.xmin)} à ${nbSouple(ECOLE.xmax)}, y de ${nbSouple(ECOLE.ymin)} à ${nbSouple(ECOLE.ymax)}`, "—", "—"]],
    },
  ],
  notions: [
    {
      id: "possibilite",
      nom: "Possibilité géométrique",
      question: "L’arbre est-il assez haut pour atteindre le bâtiment ?",
      requis: ["arbres.x", "arbres.y", "arbres.hauteur", "batiments.emprise"],
      plan: "possibilite",
    },
    {
      id: "exposition",
      nom: "Exposition potentielle",
      question: "Quelle partie du bâtiment est à portée, et pour quelles directions de chute ?",
      requis: ["arbres.x", "arbres.y", "arbres.hauteur", "batiments.emprise"],
      hypothese: "l’arbre tombe d’un bloc, en ligne droite, et sa hauteur mesure toute sa portée",
      plan: "exposition",
    },
    {
      id: "rupture",
      nom: "Probabilité de rupture",
      question: "L’arbre va-t-il se briser ou se déraciner, et dans quel délai ?",
      requis: ["arbres.essence", "arbres.hauteur", "arbres.etat", "arbres.defauts", "arbres.inclinaison"],
      plan: "manque",
      manques: [{ cible: "arbre", texte: "état, défauts, inclinaison : non relevés" }],
    },
    {
      id: "vulnerabilite",
      nom: "Vulnérabilité",
      question: "Que subirait le bâtiment s’il était atteint ?",
      requis: ["batiments.emprise", "batiments.etages", "batiments.structure"],
      plan: "manque",
      manques: [{ cible: "batiment", texte: "structure, toiture : non décrites" }],
    },
    {
      id: "consequences",
      nom: "Conséquences",
      question: "Qui ou quoi serait touché, et à quel moment ?",
      requis: ["batiments.usage", "batiments.occupation"],
      plan: "manque",
      manques: [{ cible: "batiment", texte: "occupation, horaires : inconnus" }],
    },
    {
      id: "risque",
      nom: "Risque réel",
      question: "Faut-il agir, et avec quelle urgence ?",
      requis: ["arbres.x", "arbres.y", "arbres.hauteur", "arbres.etat", "arbres.defauts", "arbres.inclinaison", "batiments.emprise", "batiments.structure", "batiments.usage", "batiments.occupation"],
      plan: "manque",
      manques: [
        { cible: "arbre", texte: "état de l’arbre : non relevé" },
        { cible: "batiment", texte: "structure, occupation : inconnues" },
      ],
    },
  ],
  textes: {
    legende: "Six notions, de la géométrie au risque",
    statuts: { etablie: "établie par nos données", hypothese: "établie, sous hypothèse", non: "non établie : données absentes" },
    limite: "Limite de ce que nos données établissent",
    requis: "champs nécessaires : {dispo} présents dans nos couches, {absents} absents.",
    hypothese: "Hypothèse : {hypothese}.",
    distanceHauteur: "{d} ≤ {h}",
    aire: "≈ {aire} de l’emprise à portée",
    secteur: "chutes qui l’atteignent",
    plan: "Plan du site, repère local en mètres. Notion :",
    origineLocale: "repère local, origine B-0",
  },
};

const DONNEES_QUALITE: DonneesQualite = {
  arbres: ARBRES,
  batiment: ECOLE,
  parametres: PARAMETRES,
  emprise: EMPRISE_PLAN,
  emprisePresentation: { xmin: 28, xmax: 86, ymin: 16, ymax: 82 },
  problemes: [
    {
      id: "hauteursPerimees",
      libelle: "Hauteurs périmées",
      element: "qualité temporelle",
      detail: `les arbres ont grandi depuis la mesure ; croissance supposée : ${CROISSANCE} (fictif)`,
      curseur: { cle: "annees", libelle: "Années depuis la mesure", min: 0, max: 20, pas: 1, format: "{v} ans" },
    },
    {
      id: "arbreManquant",
      libelle: "Arbre absent de l’inventaire",
      element: "complétude (omission)",
      detail: `un ${D.essence} ${D.id} de ${m(D.hauteur)} en ${couple(D.position.x, D.position.y)}, jamais relevé (fictif)`,
    },
    {
      id: "repereErrone",
      libelle: "Positions levées dans un autre repère",
      element: "exactitude de position, erreur systématique",
      detail: `levé depuis la borne B-1 en ${couple(P.decalage.x, P.decalage.y)}, mais enregistré comme s’il partait de B-0 (fictif)`,
    },
    {
      id: "incertitudePosition",
      libelle: "Position incertaine",
      element: "exactitude de position",
      detail: "troncs localisés au GNSS sous le couvert des arbres (fictif)",
      curseur: { cle: "ep", libelle: "Incertitude de position", min: 0, max: 8, pas: 0.5, format: "± {v} m" },
    },
    {
      id: "emprisePerimee",
      libelle: "Emprise du bâtiment périmée",
      element: "qualité temporelle, complétude",
      detail: `annexe de ${m(P.annexe.xmax - P.annexe.xmin)} × ${m(P.annexe.ymax - P.annexe.ymin)} construite après la numérisation (fictif)`,
    },
    {
      id: "incertitudeHauteur",
      libelle: "Hauteur incertaine",
      element: "exactitude thématique (attribut)",
      detail: "lecture du clinomètre, distance au tronc estimée au pas (fictif)",
      curseur: { cle: "eh", libelle: "Incertitude de hauteur", min: 0, max: 5, pas: 0.5, format: "± {v} m" },
    },
  ],
  textes: {
    legendeProblemes: "Problèmes de qualité à introduire",
    origine: "Résultat d’origine",
    avec: "Compte tenu des problèmes",
    arbre: "Arbre",
    distance: "Distance",
    hauteur: "Hauteur",
    conclusion: "Conclusion",
    effet: "Effet",
    conclusions: CONCLUSIONS,
    absent: "absent du jeu",
    change: "modifiée",
    inchange: "—",
    bilan: "{n} conclusion(s) sur {total} diffèrent du résultat d’origine. Le calcul, lui, est exact dans les deux cas.",
    bilanAucun: "Aucune conclusion ne change : le résultat d’origine résiste à ces problèmes.",
    positionEnregistree: "position enregistrée",
    annexe: "annexe absente des données",
    absentInventaire: "absent de l’inventaire",
    origineLocale: "B-0",
    nomCadre: "repère local, origine B-0",
    origineLeve: "B-1, origine du levé",
    plan: "Plan du site, repère local en mètres : bâtiment, arbres, zones tampons et incertitudes",
    table: "Conclusions, arbre par arbre",
    reinitialiser: "Réinitialiser",
    selectionner: "Inspecter l’arbre",
  },
  sequence: [[], ["hauteursPerimees"], ["incertitudePosition", "incertitudeHauteur"]],
};

// ───────────────────────────────────────────── chapitre

export const chapitre: Chapitre = {
  numero: 9,
  id: "jugement-critique",
  titre: "Du résultat au jugement critique",
  titreCourt: "Jugement critique",
  question: "Notre analyse spatiale suffit-elle à conclure que cet arbre présente un risque réel pour le bâtiment ?",
  objectifs: [3],
  blocs: [
    {
      type: "texte",
      texte: `Au chapitre 8, le SIG a établi que l’érable A se trouve à ${D_A} de l’école et mesure ${H_A} : sa [[zone-tampon]] intersecte l’emprise du bâtiment. Le calcul est exact. Reste à savoir ce qu’il permet de **conclure**.`,
    },
    { type: "texte", texte: "Avant de lire la suite, formulez votre propre réponse à la question du chapitre : oui, non, ou « cela dépend » — et, dans ce cas, de quoi ?" },
    { type: "intertitre", texte: "Possible n’est pas probable" },
    {
      type: "texte",
      texte: "La réponse est nuancée. Notre analyse établit une [[possibilite-geometrique|possibilité géométrique]] : si l’érable tombait vers l’école, sa longueur suffirait pour l’atteindre. Elle ne dit ni s’il va tomber, ni dans quelle direction, ni ce que sa chute causerait. Entre cette possibilité et un [[risque]] réel, six notions s’enchaînent ; pour chacune, demandez-vous quelles données l’appuieraient.",
    },
    {
      type: "figure",
      figure: "ch09-chaine",
      numero: "9.1",
      titre: "De la possibilité géométrique au risque réel",
      legende: "Choisissez une notion : les champs qu’elle exige sont marqués d’un trait fort au-dessus des colonnes, tireté quand le champ manque à nos couches. Le plan calcule ce que nos données permettent d’établir ; l’encre rouge marque l’information produite par l’analyse.",
      donnees: DONNEES_CHAINE,
      nature: "donnees-fictives",
    },
    {
      type: "liste",
      ordonnee: true,
      items: [
        `**Possibilité géométrique.** La distance minimale entre le tronc et l’emprise est inférieure ou égale à la hauteur de l’arbre : ${D_A} ≤ ${H_A}. C’est une relation spatiale, calculée à partir de positions et d’une hauteur.`,
        `**Exposition potentielle.** Le bâtiment se trouve dans la zone que la chute pourrait atteindre : il est [[exposition|exposé]]. Pour l’érable A, seuls ${AIRE_A} de l’emprise, le long du mur nord, sont à portée, et seules les chutes orientées dans un secteur de ${SECTEUR_A} l’atteignent. Ce résultat suppose que l’arbre tombe d’un bloc et que sa hauteur mesure toute sa portée.`,
        "**Probabilité de rupture.** La [[probabilite-rupture|probabilité]] que l’arbre se brise ou se déracine pendant une période donnée. Elle dépend de son état (carie, fissures, défauts de structure), de son inclinaison, de son enracinement et de son exposition au vent. Elle s’estime sur le terrain, par exemple lors de l’évaluation d’un arboriste.",
        "**Vulnérabilité.** La propension du bâtiment à subir des dommages s’il est atteint — sa [[vulnerabilite|vulnérabilité]] — dépend de sa structure, de sa toiture, de ses matériaux, des fenêtres du mur exposé.",
        "**Conséquences.** Les [[consequences|conséquences]] sont ce que la chute causerait : blessures, dommages, interruption des cours. Elles dépendent de l’usage et de l’occupation des lieux — une classe pleine, un local d’entreposage, la cour à l’heure de la récréation.",
        "**Risque réel.** La combinaison de la probabilité de l’événement (l’[[alea|aléa]]), de l’exposition et de la vulnérabilité, appréciée par ses conséquences.",
      ],
    },
    {
      type: "note",
      texte: `Les chutes qui atteignent l’école couvrent ${SECTEUR_A} sur 360°, soit ${PART_A} des directions. Ce n’est **pas** une probabilité : un arbre ne tombe pas au hasard. Son inclinaison, la forme de sa couronne et les vents dominants favorisent certaines directions.`,
    },
    {
      type: "retenir",
      texte: "Nos données permettent un **tri géométrique** : l’érable A *pourrait* atteindre l’école. Elles n’établissent ni la probabilité de sa rupture ni le risque réel. Il faudrait pour cela l’évaluation de l’état de l’arbre par un arboriste, une description du bâtiment, de son usage et de son occupation.",
    },
    { type: "intertitre", texte: "Un calcul exact sur des données imparfaites" },
    {
      type: "texte",
      texte: "La seconde limite tient aux données elles-mêmes. Le SIG a calculé exactement à partir de ce qu’on lui a fourni. Mais ces données décrivent-elles fidèlement le terrain ? La [[qualite-donnees|qualité des données]] se décrit par des éléments : [[exactitude-position|exactitude de position]], exactitude thématique (celle des attributs), qualité temporelle, [[completude|complétude]], cohérence logique [ref:iso-19157-1]. Chaque défaut peut modifier une conclusion, dans un sens comme dans l’autre.",
    },
    {
      type: "texte",
      texte: "Introduisez un ou plusieurs problèmes dans la figure 9.2. Pour chacun, la figure reconstruit la situation que décrirait un jeu de données exempt de ce défaut, refait la même analyse (distance minimale ≤ hauteur, contact compris) et la compare au résultat d’origine. Avec une incertitude, une conclusion devient **certaine** (atteinte possible même dans le cas le plus défavorable), **exclue** (impossible même dans le cas le plus favorable) ou **incertaine**. Les valeurs des problèmes sont fictives.",
    },
    {
      type: "figure",
      figure: "ch09-qualite",
      numero: "9.2",
      titre: "Défi de qualité : six problèmes, une même analyse",
      legende: "Choisissez un arbre sur le plan ou dans la table : une ligne de rappel relie l’enregistrement à sa géométrie et la distance calculée s’affiche. Losange plein : atteinte possible ; losange creux : incertaine. Cercle tireté rouge : zone tampon ; bande hachurée rouge : étendue possible de la zone tampon compte tenu des incertitudes ; cercle pointillé noir : incertitude de position ; cercle gris : position enregistrée.",
      donnees: DONNEES_QUALITE,
      nature: "simulation",
    },
    {
      type: "tableau",
      entetes: ["Problème introduit seul", "Élément de qualité", "Effet calculé sur les conclusions"],
      lignes: PROBLEMES.map((id) => {
        const pb = DONNEES_QUALITE.problemes.find((x) => x.id === id)!;
        return [pb.libelle, pb.element, effet(id)];
      }),
      legende: `Valeurs fictives : ${P.annees} ans de croissance, arbre ${D.id} de ${m(D.hauteur)}, décalage ${couple(P.decalage.x, P.decalage.y)}, position ± ${m(P.ep)}, hauteur ± ${m(P.eh)}. Les catégories suivent les éléments de qualité de l’ISO 19157-1 ; le regroupement des six problèmes est pédagogique.`,
    },
    {
      type: "texte",
      texte: `Les effets ne vont pas tous dans le même sens. Des hauteurs périmées ou une annexe oubliée font **manquer** un arbre qui pourrait atteindre l’école (le chêne C). Un repère mal documenté peut, au contraire, créer une **fausse alerte** : une fois sa position corrigée du décalage ${couple(P.decalage.x, P.decalage.y)}, l’érable A se trouve en réalité à ${m(A_REPERE.scenario.resultat.distance)} du bâtiment, hors d’atteinte. Un arbre absent de l’inventaire n’est **jamais analysé** : aucune précision de calcul ne compense une omission. Et certains défauts ne changent rien : une incertitude de hauteur de ± ${m(P.eh)} laisse le chêne C hors d’atteinte.`,
    },
    { type: "intertitre", texte: "L’adéquation à l’usage" },
    {
      type: "texte",
      texte: "Des données ne sont pas « bonnes » ou « mauvaises » dans l’absolu : on juge leur [[adequation-usage|adéquation à l’usage]], c’est-à-dire leur aptitude à répondre à un besoin précis [ref:iso-19157-1]. Nos données conviennent pour **repérer** les arbres à faire inspecter en priorité. Elles ne conviennent pas pour **décider** d’abattre un arbre ou de fermer une classe : il y manque l’état des arbres, et leur incertitude n’est pas documentée.",
    },
    {
      type: "texte",
      texte: `Une règle simple aide à juger : comparez la **marge** (hauteur − distance) à l’**incertitude** des données. L’érable A a une marge de ${MARGE_A} : tant que la somme des incertitudes de position et de hauteur ne dépasse pas ${MARGE_A}, la conclusion tient. Au-delà, elle devient incertaine. Essayez-le avec les curseurs de la figure 9.2.`,
    },
    {
      type: "retenir",
      texte: "Un calcul exact ne garantit pas une interprétation valide. Le SIG calcule juste à partir des données qu’on lui fournit ; la validité de la conclusion dépend de la qualité de ces données, de leur adéquation à la question posée et de ce que l’on prétend en conclure.",
    },
    {
      type: "plusLoin",
      titre: "Propager l’incertitude jusqu’à la conclusion",
      blocs: [
        {
          type: "texte",
          texte: "Si la position est connue à ± *eₚ* et la hauteur à ± *eₕ*, la distance réelle se situe entre *d* − *eₚ* et *d* + *eₚ*, la hauteur réelle entre *h* − *eₕ* et *h* + *eₕ*. L’atteinte est **certaine** si *h* − *eₕ* ≥ *d* + *eₚ* ; elle est **exclue** si *h* + *eₕ* < *d* − *eₚ* ; sinon, elle est **incertaine**.",
        },
        {
          type: "texte",
          texte: "Sur le plan, cela revient à tracer deux cercles autour de la position enregistrée : un cercle intérieur de rayon *h* − *eₕ* − *eₚ* et un cercle extérieur de rayon *h* + *eₕ* + *eₚ*. Si l’emprise touche le cercle intérieur, l’atteinte est certaine ; si elle reste hors du cercle extérieur, elle est exclue ; si elle ne rencontre que la bande entre les deux, la conclusion est incertaine. C’est la bande hachurée de la figure 9.2.",
        },
        {
          type: "texte",
          texte: "Ces bornes décrivent les pires cas. Une analyse plus fine représenterait les erreurs par une distribution (un écart type, par exemple) et estimerait une probabilité d’atteinte. Ce serait encore une probabilité **géométrique**, pas une probabilité de rupture : elle dirait où l’arbre pourrait tomber, pas s’il va tomber.",
        },
      ],
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch09-reformuler",
        mise: "Une collègue écrit dans son rapport : « L’analyse spatiale démontre que l’érable A représente un risque pour l’école. »",
        question: "Quelle reformulation est juste ?",
        options: [
          {
            texte: "« L’érable A pourrait géométriquement atteindre l’école s’il tombait dans sa direction ; une évaluation de son état par un arboriste est recommandée. »",
            correct: true,
            retroaction: "Cette phrase dit exactement ce que les données établissent (une possibilité géométrique) et nomme ce qui manque pour parler de risque.",
          },
          {
            texte: "« L’érable A va tomber sur l’école. »",
            correct: false,
            retroaction: "Aucune de nos données ne renseigne sur la probabilité de rupture ni sur la direction de chute. La hauteur et la position disent seulement jusqu’où l’arbre pourrait porter.",
          },
          {
            texte: "« L’érable A ne présente aucun danger, car le calcul du SIG n’est qu’une approximation. »",
            correct: false,
            retroaction: "Le calcul est exact pour les données fournies. Ce qui est limité, c’est la portée de la conclusion — et l’absence de risque n’est pas démontrée non plus.",
          },
          {
            texte: `« Le risque réel de l’érable A est de ${PART_A}, la part des directions de chute qui atteignent l’école. »`,
            correct: false,
            retroaction: `La part des directions (${SECTEUR_A} sur 360°) est une propriété géométrique. Un arbre ne tombe pas au hasard, et ce chiffre ignore la probabilité de rupture, la vulnérabilité et les conséquences.`,
          },
        ],
        explication: "Distinguer possibilité géométrique, exposition, probabilité de rupture, vulnérabilité, conséquences et risque évite de prêter aux données ce qu’elles ne contiennent pas.",
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch09-chene",
        multiple: true,
        mise: `Au résultat d’origine, le chêne C (${m(ARBRES[2].hauteur)}) est à ${m(exposition(ARBRES[2], ECOLE).distance)} de l’école : atteinte exclue.`,
        question: "Lesquels de ces problèmes, introduits seuls avec les valeurs fictives de la figure 9.2, changent la conclusion pour le chêne C ?",
        options: [
          {
            texte: `Hauteurs mesurées il y a ${P.annees} ans`,
            correct: C_PERIME.change,
            retroaction: `Avec une croissance supposée de ${nbSouple(P.croissance["chêne"], 2)}${INSEC}m/an, le chêne mesure maintenant ${m(C_PERIME.scenario.resultat.hauteur)} : il touche l’école (contact compris).`,
          },
          {
            texte: "Annexe absente de l’emprise du bâtiment",
            correct: C_ANNEXE.change,
            retroaction: `L’annexe rapproche le bâtiment du chêne : la distance tombe à ${m(C_ANNEXE.scenario.resultat.distance, 1)}, sous sa hauteur.`,
          },
          {
            texte: `Position incertaine à ± ${m(P.ep)}`,
            correct: true,
            retroaction: `Avec ± ${m(P.ep)}, le chêne pourrait être à ${m(exposition(ARBRES[2], ECOLE).distance - P.ep)} seulement : la conclusion devient incertaine.`,
          },
          {
            texte: `Positions levées depuis B-1 ${couple(P.decalage.x, P.decalage.y)}`,
            correct: C_REPERE.change,
            retroaction: `Le décalage éloigne le chêne : ${m(C_REPERE.scenario.resultat.distance)} au lieu de ${m(exposition(ARBRES[2], ECOLE).distance)}. Sa conclusion ne change pas — mais celle de l’érable A, oui.`,
          },
          {
            texte: `Hauteur incertaine à ± ${m(P.eh)}`,
            correct: C_INCERT_H.change,
            retroaction: `Même à ${m(ARBRES[2].hauteur + P.eh)}, le chêne reste trop court pour couvrir ${m(exposition(ARBRES[2], ECOLE).distance)}.`,
          },
        ],
        explication: "Un même défaut de qualité peut changer une conclusion et pas une autre : tout dépend de la marge entre la hauteur et la distance.",
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch09-usage",
        question: "La direction de l’école doit décider s’il faut abattre l’érable A. Quel ajout au jeu de données est le plus utile à cette décision ?",
        options: [
          {
            texte: "Des coordonnées du tronc au centimètre près",
            correct: false,
            retroaction: `La marge de l’érable A est de ${MARGE_A} : une meilleure précision de position ne changerait pas la possibilité géométrique, déjà robuste.`,
          },
          {
            texte: "Une évaluation de l’état de l’arbre par un arboriste",
            correct: true,
            retroaction: "C’est la donnée qui manque pour estimer la probabilité de rupture, l’élément décisif que la géométrie ne fournit pas.",
          },
          {
            texte: "Une zone tampon plus large, de 20 m",
            correct: false,
            retroaction: "Changer le rayon change le critère, pas les données : on obtiendrait plus d’arbres « à portée », sans rien apprendre sur leur état.",
          },
          {
            texte: "Une carte du site à plus grande échelle",
            correct: false,
            retroaction: "Une carte plus détaillée améliore la lecture, pas le contenu des données : l’état de l’arbre n’y figure pas davantage.",
          },
        ],
        explication: "L’adéquation à l’usage se juge par rapport à la décision visée : des données adéquates pour un tri ne le sont pas forcément pour une décision d’abattage.",
      },
    },
  ],
  resume: [
    "Notre analyse établit une **possibilité géométrique** (distance ≤ hauteur), pas un risque réel.",
    "Il faut distinguer possibilité géométrique, exposition potentielle, probabilité de rupture, vulnérabilité, conséquences et risque réel ; nos données ne soutiennent que les deux premières.",
    "La probabilité de rupture exige des données absentes : l’état de l’arbre (évaluation par un arboriste), l’usage et l’occupation du bâtiment.",
    "Des défauts de qualité (données périmées, omissions, mauvais repère, incertitudes) peuvent changer une conclusion, dans un sens comme dans l’autre.",
    "On juge des données par leur **adéquation à l’usage** : un calcul exact ne garantit pas une interprétation valide.",
  ],
  presentation: [
    {
      id: "ch09-chaine",
      chapitre: 9,
      titre: "Notre analyse spatiale suffit-elle à conclure que cet arbre présente un risque réel pour le bâtiment ?",
      figure: { id: "ch09-chaine", donnees: DONNEES_CHAINE },
      revelations: 2,
      duree: 20,
      notes: `Lire la question ; laisser la classe répondre à voix haute (oui, non, « cela dépend »). Au départ : la possibilité géométrique, établie (${D_A} ≤ ${H_A}). Révélation 1 : l’exposition potentielle — seuls ${AIRE_A} de l’emprise, le long du mur nord, sont à portée, pour un secteur de chute de ${SECTEUR_A}, sous hypothèse. Révélation 2 : la limite ; probabilité de rupture, vulnérabilité, conséquences et risque réel exigent des données que nous n’avons pas (état de l’arbre évalué par un arboriste, structure, usage et occupation du bâtiment). Conclure : nos données permettent un tri géométrique, pas une évaluation du risque.`,
    },
    {
      id: "ch09-qualite",
      chapitre: 9,
      titre: "Un calcul exact ne garantit pas une interprétation valide",
      figure: { id: "ch09-qualite", donnees: DONNEES_QUALITE },
      elements: [`Et si les hauteurs dataient de ${P.annees} ans ?`, `Autre cas : position ± ${m(P.ep)}, hauteur ± ${m(P.eh)}`],
      duree: 15,
      notes: `Au départ : le résultat d’origine. Demander : « Et si les hauteurs avaient été mesurées il y a ${P.annees} ans ? » Révélation 1 : les arbres ont grandi (croissance fictive) ; le chêne C atteint maintenant l’école. Révélation 2 : autre cas, des incertitudes de position et de hauteur ; A et C deviennent incertains. Dire : le calcul est exact dans tous les cas ; c’est l’adéquation des données à l’usage qui décide de la conclusion.`,
    },
  ],
};

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [
  {
    id: "possibilite-geometrique",
    terme: "possibilité géométrique",
    anglais: "geometric possibility",
    chapitre: 9,
    voir: ["exposition", "risque"],
    definition: "Condition purement spatiale : la géométrie des données permet qu’un phénomène atteigne un élément (ici, distance minimale ≤ hauteur de l’arbre). Nécessaire pour qu’il y ait exposition, elle ne suffit pas à conclure à un risque.",
  },
  {
    id: "alea",
    terme: "aléa",
    anglais: "hazard",
    chapitre: 9,
    voir: ["risque", "probabilite-rupture"],
    definition: "Phénomène potentiellement dommageable, décrit par sa probabilité de se produire et par son intensité ; pour un arbre, sa rupture ou sa chute. L’aléa est une propriété du phénomène, non des éléments qu’il peut atteindre.",
  },
  {
    id: "probabilite-rupture",
    terme: "probabilité de rupture",
    anglais: "likelihood of failure",
    chapitre: 9,
    voir: ["alea", "risque"],
    definition: "Probabilité qu’un arbre, ou l’une de ses parties, se brise ou se déracine pendant une période donnée. Elle s’estime par l’examen de son état (carie, fissures, défauts, inclinaison, enracinement) et de son exposition au vent, et non par sa position.",
  },
  {
    id: "consequences",
    terme: "conséquences",
    anglais: "consequences",
    chapitre: 9,
    voir: ["risque", "vulnerabilite"],
    definition: "Effets que subiraient les éléments exposés si le phénomène se produisait : blessures, dommages, interruptions. Elles dépendent de l’exposition, de la vulnérabilité, de l’usage et de l’occupation des lieux.",
  },
];
