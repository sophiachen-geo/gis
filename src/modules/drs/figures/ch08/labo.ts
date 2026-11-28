/**
 * Laboratoire SIG (chapitre 8) — logique pure, sans React ni style.
 *
 * L’état ne contient que des DONNÉES (positions, hauteurs) et des choix de l’utilisateur
 * (sélection, couches, outil, étape, prédiction, traitements lancés). Les résultats d’analyse
 * (zones tampons, distances, marges, intersections) ne sont JAMAIS stockés : `produire()` les
 * recalcule à partir des données courantes, avec src/geometrie. Une fois l’analyse exécutée,
 * toute modification des données relance donc le calcul (analyse « en direct »).
 *
 * Testé par tests/ch08.test.ts (node --test). Importe avec l’extension .ts pour Node.
 */
import { analyser, type Arbre, type ResultatExposition } from "../../../../geometrie/exposition.ts";
import { type Point, type Rect, EPS, distance, pointLePlusProcheRect, sommetsRect, pointLePlusProcheSegment } from "../../../../geometrie/plan.ts";

// ───────────────────────────────────────────── types

export type CoucheId = "arbres" | "mesures" | "resultats" | "tampons" | "batiment";
/** Ordre d’affichage de la liste des couches (du haut vers le bas, comme dans un SIG). */
export const ORDRE_COUCHES: CoucheId[] = ["arbres", "mesures", "resultats", "tampons", "batiment"];
/** Couches calculées (information) : elles n’existent qu’après un traitement. */
export const COUCHES_CALCULEES: CoucheId[] = ["mesures", "resultats", "tampons"];

export type Outil = "selection" | "mesure";

/** Mesure faite avec l’outil : entre deux points, ou d’un arbre au point le plus proche du bâtiment. */
export type Mesure = { id: number; type: "libre"; a: Point; b: Point } | { id: number; type: "arbre"; arbre: string };

/** État imposé par une révélation de la présentation (l’enseignant pilote, la figure suit). */
export interface ConfigRevelation {
  /** Étape de la séquence (0 à 5). */
  etape: number;
  tampons?: boolean;
  analyse?: boolean;
  /** Modification des données montrée à cette révélation (« et si… »). */
  modification?: { id: string; position?: Point; hauteur?: number };
}

export interface Scenario {
  batiment: Rect;
  /** Emprise affichée et permise pour les déplacements (m, repère local). */
  vue: Rect;
  arbres: Arbre[];
}

export interface EtatLabo {
  scenario: Scenario;
  /** Données courantes (modifiables). */
  arbres: Arbre[];
  selection: string | null;
  couches: Record<CoucheId, boolean>;
  /** Traitement 1 lancé : zones tampons (rayon = hauteur). */
  tampons: boolean;
  /** Traitement 2 lancé : intersection zones tampons × bâtiment. */
  analyse: boolean;
  /** Étape de la séquence pédagogique, 0 à 5. */
  etape: number;
  prediction: Record<string, boolean | null>;
  predictionFaite: boolean;
  outil: Outil;
  debutMesure: Point | null;
  mesures: Mesure[];
  prochaineMesure: number;
  /** Réticule de mesure au clavier. */
  reticule: Point;
}

export const NB_ETAPES = 6;
/** Index de l’étape « Prédiction » et de l’étape « Analyse ». */
export const ETAPE_PREDICTION = 3;
export const ETAPE_ANALYSE = 4;
export const ETAPE_MODIFIER = 5;

export const HAUTEUR_MIN = 0.5;
export const HAUTEUR_MAX = 40;
/** Nombre maximal de mesures libres conservées. */
export const MAX_MESURES = 4;

export type Action =
  | { type: "selectionner"; id: string | null }
  | { type: "deplacer"; id: string; position: Point; pas?: number }
  | { type: "decaler"; id: string; dx: number; dy: number }
  | { type: "hauteur"; id: string; hauteur: number }
  | { type: "couche"; couche: CoucheId; visible: boolean }
  | { type: "etape"; etape: number }
  | { type: "predire"; id: string; valeur: boolean }
  | { type: "enregistrerPrediction" }
  | { type: "tampons" }
  | { type: "analyser" }
  | { type: "outil"; outil: Outil }
  | { type: "pointMesure"; p: Point }
  | { type: "reticule"; p: Point }
  | { type: "mesureArbre"; id: string }
  | { type: "effacerMesures" }
  | { type: "reinitialiser" }
  | { type: "imposer"; config: ConfigRevelation };

// ───────────────────────────────────────────── contraintes

const arrondir = (v: number, pas: number) => Math.round(v / pas) * pas;
/** Arrondi qui évite les 0,30000000000000004 des additions successives. */
const net = (v: number) => Math.round(v * 1e6) / 1e6;

/**
 * Position permise pour un arbre : arrondie au pas, dans l’emprise de la vue, et hors de
 * l’intérieur du bâtiment (un tronc ne pousse pas dans un mur). Un point qui tomberait à
 * l’intérieur est ramené sur le côté le plus proche : il touche alors le bâtiment (distance 0).
 */
export function contraindre(p: Point, s: Scenario, pas = 1): Point {
  const v = s.vue, b = s.batiment;
  let x = net(arrondir(Math.min(Math.max(p.x, v.xmin), v.xmax), pas));
  let y = net(arrondir(Math.min(Math.max(p.y, v.ymin), v.ymax), pas));
  const dedans = x > b.xmin + EPS && x < b.xmax - EPS && y > b.ymin + EPS && y < b.ymax - EPS;
  if (dedans) {
    const ecarts: [number, () => void][] = [
      [x - b.xmin, () => (x = b.xmin)],
      [b.xmax - x, () => (x = b.xmax)],
      [y - b.ymin, () => (y = b.ymin)],
      [b.ymax - y, () => (y = b.ymax)],
    ];
    ecarts.sort((a, c) => a[0] - c[0])[0][1]();
  }
  return { x, y };
}

export const contraindreHauteur = (h: number) => net(Math.min(HAUTEUR_MAX, Math.max(HAUTEUR_MIN, Math.round(h * 10) / 10)));

// ───────────────────────────────────────────── état initial et réducteur

export function etatInitial(scenario: Scenario): EtatLabo {
  return {
    scenario,
    arbres: scenario.arbres.map((a) => ({ ...a, position: { ...a.position } })),
    selection: scenario.arbres[0]?.id ?? null,
    couches: { arbres: true, mesures: true, resultats: true, tampons: true, batiment: true },
    tampons: false,
    analyse: false,
    etape: 0,
    prediction: Object.fromEntries(scenario.arbres.map((a) => [a.id, null])),
    predictionFaite: false,
    outil: "selection",
    debutMesure: null,
    mesures: [],
    prochaineMesure: 1,
    reticule: { x: Math.round((scenario.vue.xmin + scenario.vue.xmax) / 2), y: Math.round(scenario.vue.ymin + 5) },
  };
}

const remplacerArbre = (e: EtatLabo, id: string, f: (a: Arbre) => Arbre): EtatLabo => ({ ...e, arbres: e.arbres.map((a) => (a.id === id ? f(a) : a)) });

export function reduire(e: EtatLabo, act: Action): EtatLabo {
  switch (act.type) {
    case "selectionner":
      return e.selection === act.id ? e : { ...e, selection: act.id };
    case "deplacer": {
      const p = contraindre(act.position, e.scenario, act.pas ?? 1);
      const a = e.arbres.find((x) => x.id === act.id);
      if (!a || (a.position.x === p.x && a.position.y === p.y)) return e;
      return remplacerArbre(e, act.id, (x) => ({ ...x, position: p }));
    }
    case "decaler": {
      const a = e.arbres.find((x) => x.id === act.id);
      if (!a) return e;
      return reduire(e, { type: "deplacer", id: act.id, position: { x: a.position.x + act.dx, y: a.position.y + act.dy }, pas: 0.1 });
    }
    case "hauteur": {
      if (!Number.isFinite(act.hauteur)) return e;
      const h = contraindreHauteur(act.hauteur);
      const a = e.arbres.find((x) => x.id === act.id);
      if (!a || a.hauteur === h) return e;
      return remplacerArbre(e, act.id, (x) => ({ ...x, hauteur: h }));
    }
    case "couche":
      return { ...e, couches: { ...e.couches, [act.couche]: act.visible } };
    case "etape": {
      let n = Math.max(0, Math.min(NB_ETAPES - 1, act.etape));
      // l’analyse ne se révèle qu’après une prédiction
      if (n >= ETAPE_ANALYSE && !e.predictionFaite) n = ETAPE_PREDICTION;
      return n === e.etape ? e : { ...e, etape: n };
    }
    case "predire":
      if (e.predictionFaite) return e;
      return { ...e, prediction: { ...e.prediction, [act.id]: act.valeur } };
    case "enregistrerPrediction": {
      if (e.predictionFaite || !predictionComplete(e)) return e;
      return { ...e, predictionFaite: true, etape: Math.max(e.etape, ETAPE_ANALYSE) };
    }
    case "tampons":
      if (!e.predictionFaite || e.tampons) return e;
      return { ...e, tampons: true, etape: Math.max(e.etape, ETAPE_ANALYSE) };
    case "analyser":
      // l’intersection a besoin de sa couche d’entrée : les zones tampons
      if (!e.tampons || e.analyse) return e;
      return { ...e, analyse: true, etape: Math.max(e.etape, ETAPE_ANALYSE) };
    case "outil":
      return e.outil === act.outil ? e : { ...e, outil: act.outil, debutMesure: null };
    case "pointMesure": {
      if (!e.debutMesure) return { ...e, debutMesure: act.p };
      if (distance(e.debutMesure, act.p) < EPS) return e;
      const m: Mesure = { id: e.prochaineMesure, type: "libre", a: e.debutMesure, b: act.p };
      const libres = [...e.mesures, m];
      while (libres.filter((x) => x.type === "libre").length > MAX_MESURES) libres.splice(libres.findIndex((x) => x.type === "libre"), 1);
      return { ...e, mesures: libres, debutMesure: null, prochaineMesure: e.prochaineMesure + 1 };
    }
    case "reticule":
      return { ...e, reticule: contraindre(act.p, { ...e.scenario, batiment: { xmin: 0, xmax: 0, ymin: 0, ymax: 0 } }, 0.5) };
    case "mesureArbre": {
      if (!e.arbres.some((a) => a.id === act.id)) return e;
      if (e.mesures.some((m) => m.type === "arbre" && m.arbre === act.id)) return e;
      return { ...e, mesures: [...e.mesures, { id: e.prochaineMesure, type: "arbre", arbre: act.id }], prochaineMesure: e.prochaineMesure + 1 };
    }
    case "effacerMesures":
      return { ...e, mesures: [], debutMesure: null };
    case "reinitialiser":
      return { ...e, arbres: etatInitial(e.scenario).arbres, mesures: [], debutMesure: null };
    case "imposer":
      return appliquerRevelation(e, act.config);
  }
}

export const predictionComplete = (e: EtatLabo) => e.arbres.every((a) => e.prediction[a.id] === true || e.prediction[a.id] === false);

/**
 * Présentation : l’état suit la révélation. Les données reviennent au scénario initial, puis la
 * modification éventuelle de la révélation est appliquée ; la sélection et les couches restent.
 */
export function appliquerRevelation(e: EtatLabo, c: ConfigRevelation): EtatLabo {
  let n: EtatLabo = {
    ...e,
    arbres: etatInitial(e.scenario).arbres,
    etape: Math.max(0, Math.min(NB_ETAPES - 1, c.etape)),
    tampons: !!c.tampons || !!c.analyse,
    analyse: !!c.analyse,
    predictionFaite: c.etape >= ETAPE_ANALYSE,
    mesures: [],
    debutMesure: null,
    outil: "selection",
  };
  const m = c.modification;
  if (m) {
    if (m.position) n = reduire(n, { type: "deplacer", id: m.id, position: m.position, pas: 0.1 });
    if (m.hauteur != null) n = reduire(n, { type: "hauteur", id: m.id, hauteur: m.hauteur });
    n = { ...n, selection: m.id };
  }
  return n;
}

// ───────────────────────────────────────────── ce que l’analyse produit (toujours recalculé)

export interface Tampon {
  id: string;
  centre: Point;
  rayon: number;
}
export interface Production {
  /** Zones tampons (null tant que le traitement 1 n’a pas été lancé). */
  tampons: Tampon[] | null;
  /** Résultats de l’intersection (null tant que le traitement 2 n’a pas été lancé). */
  resultats: ResultatExposition[] | null;
}

/** Recalcule l’information à partir des données courantes. */
export function produire(e: Pick<EtatLabo, "arbres" | "scenario" | "tampons" | "analyse">): Production {
  return {
    tampons: e.tampons ? e.arbres.map((a) => ({ id: a.id, centre: a.position, rayon: a.hauteur })) : null,
    resultats: e.analyse ? analyser(e.arbres, e.scenario.batiment) : null,
  };
}

/** Contact exact (marge nulle) : la zone tampon touche le bâtiment sans y entrer. */
export const contactExact = (r: ResultatExposition) => Math.abs(r.marge) <= 1e-9;

/** Comparaison de la prédiction et du résultat, arbre par arbre. */
export function comparer(prediction: Record<string, boolean | null>, resultats: ResultatExposition[]) {
  return resultats.map((r) => ({ id: r.id, predit: prediction[r.id] ?? null, calcule: r.atteintePossible, conforme: prediction[r.id] === r.atteintePossible }));
}

/** Arbre dont la donnée a été modifiée par rapport au scénario initial. */
export function modifications(e: EtatLabo, id: string): { position: boolean; hauteur: boolean; initial: Arbre | undefined } {
  const a = e.arbres.find((x) => x.id === id);
  const i = e.scenario.arbres.find((x) => x.id === id);
  if (!a || !i) return { position: false, hauteur: false, initial: i };
  return { position: a.position.x !== i.position.x || a.position.y !== i.position.y, hauteur: a.hauteur !== i.hauteur, initial: i };
}

// ───────────────────────────────────────────── mesure

/** Extrémités d’une mesure, recalculées pour une mesure « arbre → bâtiment » (elle suit l’arbre). */
export function segmentMesure(m: Mesure, e: Pick<EtatLabo, "arbres" | "scenario">): { a: Point; b: Point; longueur: number; arbre?: string } | null {
  if (m.type === "libre") return { a: m.a, b: m.b, longueur: distance(m.a, m.b) };
  const arbre = e.arbres.find((x) => x.id === m.arbre);
  if (!arbre) return null;
  const q = pointLePlusProcheRect(arbre.position, e.scenario.batiment);
  return { a: arbre.position, b: q, longueur: distance(arbre.position, q), arbre: arbre.id };
}

export type Accroche = { point: Point; cible: "arbre" | "coin" | "bord" | "grille"; id?: string };
/**
 * Accrochage de l’outil de mesure : un arbre, un coin ou un côté du bâtiment s’ils sont à moins
 * de `tolerance` mètres ; sinon la grille de `pas` mètres.
 */
export function accrocher(p: Point, e: Pick<EtatLabo, "arbres" | "scenario">, tolerance: number, pas = 0.5): Accroche {
  let best: Accroche | null = null, dmin = tolerance;
  for (const a of e.arbres) {
    const d = distance(p, a.position);
    if (d <= dmin) { dmin = d; best = { point: { ...a.position }, cible: "arbre", id: a.id }; }
  }
  if (best) return best;
  const s = sommetsRect(e.scenario.batiment);
  for (const c of s) {
    const d = distance(p, c);
    if (d <= dmin) { dmin = d; best = { point: { ...c }, cible: "coin" }; }
  }
  if (best) return best;
  for (let i = 0; i < 4; i++) {
    const q = pointLePlusProcheSegment(p, s[i], s[(i + 1) % 4]);
    const d = distance(p, q);
    if (d <= dmin) { dmin = d; best = { point: { x: net(q.x), y: net(q.y) }, cible: "bord" }; }
  }
  if (best) return best;
  return { point: { x: net(arrondir(p.x, pas)), y: net(arrondir(p.y, pas)) }, cible: "grille" };
}
