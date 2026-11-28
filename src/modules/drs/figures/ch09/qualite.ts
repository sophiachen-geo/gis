/**
 * Défi de qualité des données (chapitre 9) — calcul pur, sans dépendance d’interface.
 * Testé dans tests/ch09.test.ts.
 *
 * Le jeu de données du laboratoire (chapitre 8) est pris tel quel : c’est le « résultat
 * d’origine ». Chaque problème de qualité décrit un écart possible entre ce jeu de données et le
 * terrain. On reconstruit la situation que décrirait un jeu de données sans ce problème, puis on
 * refait la même analyse (distance minimale ≤ hauteur, contact compris) avec les fonctions
 * testées de src/geometrie. Les incertitudes (± position, ± hauteur) passent par
 * conclusionAvecIncertitude : « certaine », « exclue » ou « incertaine ».
 *
 * Les imports portent l’extension .ts pour que node --test puisse charger ce module directement.
 */
import { type Point, type Rect, type Polygone, distance, polygoneCercle, airePolygone, EPS } from "../../../../geometrie/plan.ts";
import { exposition, conclusionAvecIncertitude, type Arbre, type ResultatExposition } from "../../../../geometrie/exposition.ts";

export type Conclusion = "certaine" | "exclue" | "incertaine";

/** Les six problèmes de qualité que l’on peut introduire, indépendamment ou ensemble. */
export const PROBLEMES = ["hauteursPerimees", "arbreManquant", "repereErrone", "incertitudePosition", "emprisePerimee", "incertitudeHauteur"] as const;
export type IdProbleme = (typeof PROBLEMES)[number];
export type Actifs = Partial<Record<IdProbleme, boolean>>;

/** Valeurs (fictives) des problèmes ; elles viennent du contenu du chapitre. */
export interface ParametresProblemes {
  /** Années écoulées entre la mesure des hauteurs et l’analyse. */
  annees: number;
  /** Croissance annuelle supposée en hauteur, par essence (m/an). */
  croissance: Record<string, number>;
  /** Arbre présent sur le terrain mais absent de l’inventaire. */
  arbreManquant: Arbre;
  /**
   * Origine du repère réellement utilisé lors du levé, exprimée dans le repère local :
   * les positions enregistrées sont relatives à cette origine, mais ont été lues comme si
   * elles étaient relatives à B-0. Position réelle = position enregistrée + decalage.
   */
  decalage: Point;
  /** Partie du bâtiment absente de l’emprise numérisée (agrandissement plus récent). */
  annexe: Rect;
  /** Incertitude de position (± m). */
  ep: number;
  /** Incertitude de hauteur (± m). */
  eh: number;
}

export interface JeuDeDonnees {
  arbres: Arbre[];
  batiment: Rect;
}

/** Un arbre de la situation reconstruite, avec l’arbre tel qu’il figure dans le jeu d’origine. */
export interface ArbreScenario extends Arbre {
  /** L’enregistrement d’origine ; null si l’arbre est absent du jeu de données. */
  enregistre: Arbre | null;
}

export interface Scenario {
  arbres: ArbreScenario[];
  /** Emprises du bâtiment (la première est l’emprise d’origine). */
  emprises: Rect[];
  /** Incertitudes retenues (0 si le problème n’est pas activé). */
  ep: number;
  eh: number;
}

/** Résultat d’exposition par rapport à plusieurs emprises : la plus proche, et son indice. */
export interface ResultatMulti extends ResultatExposition {
  emprise: number;
}

export interface LigneEvaluation {
  id: string;
  essence: string;
  /** Analyse du jeu de données tel quel ; null si l’arbre en est absent. */
  original: { resultat: ResultatMulti; conclusion: Conclusion } | null;
  /** Analyse de la situation reconstruite, avec les incertitudes. */
  scenario: { resultat: ResultatMulti; conclusion: Conclusion; rayonMin: number; rayonMax: number };
  /** La conclusion diffère-t-elle de celle d’origine ? (un arbre absent compte comme « non analysé ») */
  change: boolean;
}

/** Distance minimale d’un arbre à un ensemble d’emprises rectangulaires (union). */
export function expositionMulti(arbre: Arbre, emprises: Rect[]): ResultatMulti {
  let meilleur: ResultatMulti = { ...exposition(arbre, emprises[0]), emprise: 0 };
  for (let i = 1; i < emprises.length; i++) {
    const r = exposition(arbre, emprises[i]);
    if (r.distance < meilleur.distance - EPS) meilleur = { ...r, emprise: i };
  }
  return meilleur;
}

/** Reconstruit la situation que décrirait un jeu de données exempt des problèmes activés. */
export function reconstruire(jeu: JeuDeDonnees, actifs: Actifs, p: ParametresProblemes): Scenario {
  const arbres: ArbreScenario[] = jeu.arbres.map((a) => {
    let hauteur = a.hauteur;
    let position = a.position;
    if (actifs.hauteursPerimees) hauteur = a.hauteur + p.annees * (p.croissance[a.essence] ?? 0);
    if (actifs.repereErrone) position = { x: a.position.x + p.decalage.x, y: a.position.y + p.decalage.y };
    return { ...a, hauteur, position, enregistre: a };
  });
  if (actifs.arbreManquant) arbres.push({ ...p.arbreManquant, enregistre: null });
  const emprises = actifs.emprisePerimee ? [jeu.batiment, p.annexe] : [jeu.batiment];
  return { arbres, emprises, ep: actifs.incertitudePosition ? p.ep : 0, eh: actifs.incertitudeHauteur ? p.eh : 0 };
}

/** Le jeu d’origine et la situation reconstruite, analysés côte à côte. */
export function evaluer(jeu: JeuDeDonnees, actifs: Actifs, p: ParametresProblemes): { scenario: Scenario; lignes: LigneEvaluation[] } {
  const scenario = reconstruire(jeu, actifs, p);
  const lignes = scenario.arbres.map((a): LigneEvaluation => {
    const original = a.enregistre
      ? (() => {
          const r = expositionMulti(a.enregistre!, [jeu.batiment]);
          return { resultat: r, conclusion: conclusionAvecIncertitude(r, 0, 0) };
        })()
      : null;
    const r = expositionMulti(a, scenario.emprises);
    const conclusion = conclusionAvecIncertitude(r, scenario.ep, scenario.eh);
    return {
      id: a.id,
      essence: a.essence,
      original,
      scenario: { resultat: r, conclusion, rayonMin: Math.max(0, a.hauteur - scenario.eh - scenario.ep), rayonMax: a.hauteur + scenario.eh + scenario.ep },
      change: !original || original.conclusion !== conclusion,
    };
  });
  return { scenario, lignes };
}

// ───────────────────────────────────────────── chaîne des notions : exposition potentielle

/** Découpe un polygone convexe ou non par un rectangle (Sutherland–Hodgman, quatre demi-plans). */
export function decouperParRect(poly: Polygone, r: Rect): Polygone {
  const plans: [(p: Point) => boolean, (a: Point, b: Point) => Point][] = [
    [(p) => p.x >= r.xmin - EPS, (a, b) => surVerticale(a, b, r.xmin)],
    [(p) => p.x <= r.xmax + EPS, (a, b) => surVerticale(a, b, r.xmax)],
    [(p) => p.y >= r.ymin - EPS, (a, b) => surHorizontale(a, b, r.ymin)],
    [(p) => p.y <= r.ymax + EPS, (a, b) => surHorizontale(a, b, r.ymax)],
  ];
  let sortie = poly;
  for (const [dedans, coupe] of plans) {
    const entree = sortie;
    sortie = [];
    for (let i = 0; i < entree.length; i++) {
      const a = entree[(i + entree.length - 1) % entree.length], b = entree[i];
      if (dedans(b)) {
        if (!dedans(a)) sortie.push(coupe(a, b));
        sortie.push(b);
      } else if (dedans(a)) sortie.push(coupe(a, b));
    }
    if (!sortie.length) return [];
  }
  return sortie;
}
const surVerticale = (a: Point, b: Point, x: number): Point => ({ x, y: a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x) });
const surHorizontale = (a: Point, b: Point, y: number): Point => ({ x: a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y), y });

/**
 * Partie de l’emprise d’un bâtiment à portée d’un arbre (disque de rayon = hauteur ∩ emprise),
 * son aire, et le secteur des directions de chute qui l’atteignent (azimuts depuis le nord,
 * sens horaire). Pour un arbre hors de l’emprise, la partie à portée est convexe : le secteur
 * est l’étendue angulaire de ses sommets vus depuis le tronc.
 */
export function partieAPortee(arbre: Arbre, batiment: Rect, n = 1440): { polygone: Polygone; aire: number; secteur: { debut: number; fin: number; ouverture: number } | null } {
  const polygone = decouperParRect(polygoneCercle(arbre.position, arbre.hauteur, n), batiment);
  if (polygone.length < 3) return { polygone: [], aire: 0, secteur: null };
  const aire = airePolygone(polygone);
  const dedans = arbre.position.x >= batiment.xmin && arbre.position.x <= batiment.xmax && arbre.position.y >= batiment.ymin && arbre.position.y <= batiment.ymax;
  if (dedans) return { polygone, aire, secteur: { debut: 0, fin: 360, ouverture: 360 } };
  // direction de référence : vers le centroïde de la partie à portée (toujours à l’intérieur du secteur)
  const c = polygone.reduce((s, q) => ({ x: s.x + q.x / polygone.length, y: s.y + q.y / polygone.length }), { x: 0, y: 0 });
  const az0 = azimutDeg(arbre.position, c);
  let min = 0, max = 0;
  for (const q of polygone) {
    if (distance(q, arbre.position) < EPS) continue;
    const d = ((azimutDeg(arbre.position, q) - az0 + 540) % 360) - 180;
    min = Math.min(min, d);
    max = Math.max(max, d);
  }
  return { polygone, aire, secteur: { debut: (az0 + min + 360) % 360, fin: (az0 + max + 360) % 360, ouverture: max - min } };
}
const azimutDeg = (a: Point, b: Point) => ((Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI + 360) % 360;
