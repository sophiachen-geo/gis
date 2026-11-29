/**
 * Chapitre 7 — outils communs aux figures : ancres mesurées pour les lignes de rappel
 * (table ↔ géométrie), dessin des entités du site, gabarits de texte.
 */
import { corps } from "../../../../plateforme/interactions";
import { useCallback, useEffect, useLayoutEffect, useState, type RefObject, type ReactNode, type KeyboardEvent } from "react";
import type { Repere } from "../../../../plateforme/plan";
import type { Point, Rect } from "../../../../geometrie/plan.ts";

/** Remplace {cle} par la valeur correspondante (les textes viennent du contenu, les valeurs du calcul). */
export function remplir(gabarit: string, valeurs: Record<string, string | number>): string {
  return gabarit.replace(/\{(\w+)\}/g, (t, k) => (k in valeurs ? String(valeurs[k]) : t));
}

// ───────────────────────────────────────────── ancres (lignes de rappel entre HTML et SVG)

export interface Boite {
  x: number;
  y: number;
  l: number;
  h: number;
}
/**
 * Position, relative à `racine`, de chaque élément marqué `data-ancre="…"` (lignes de table,
 * points et emprises du plan). Remesurée après chaque rendu et à chaque changement de taille ;
 * l’état ne change que si une position a bougé (pas de boucle).
 */
export function useAncres(racine: RefObject<HTMLElement | null>, actif = true): Record<string, Boite> {
  const [ancres, setAncres] = useState<Record<string, Boite>>({});
  const mesurer = useCallback(() => {
    const el = racine.current;
    if (!el || !actif) return;
    const o = el.getBoundingClientRect();
    const res: Record<string, Boite> = {};
    el.querySelectorAll("[data-ancre]").forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;
      const arr = (v: number) => Math.round(v * 2) / 2;
      const b = { x: arr(r.left - o.left), y: arr(r.top - o.top), l: arr(r.width), h: arr(r.height) };
      const cle = n.getAttribute("data-ancre")!;
      const p = res[cle];
      // plusieurs éléments de même ancre (cellules d’une colonne) : boîte englobante
      res[cle] = p ? { x: Math.min(p.x, b.x), y: Math.min(p.y, b.y), l: Math.max(p.x + p.l, b.x + b.l) - Math.min(p.x, b.x), h: Math.max(p.y + p.h, b.y + b.h) - Math.min(p.y, b.y) } : b;
    });
    setAncres((p) => (JSON.stringify(p) === JSON.stringify(res) ? p : res));
  }, [racine, actif]);
  useLayoutEffect(() => {
    mesurer();
  });
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const ro = new ResizeObserver(() => mesurer());
    ro.observe(el);
    document.fonts?.ready.then(() => mesurer());
    return () => ro.disconnect();
  }, [racine, mesurer]);
  return ancres;
}
export const centre = (b: Boite): [number, number] => [b.x + b.l / 2, b.y + b.h / 2];

// ───────────────────────────────────────────── entités du site

/** Emprise d’un rectangle dans le repère d’écran. */
export function RectPlan({ r, rect, className, motif, ancre, ...rest }: { r: Repere; rect: Rect; className?: string; motif?: string; ancre?: string } & Record<string, unknown>) {
  const x = r.x(rect.xmin), y = r.y(rect.ymax);
  const l = (rect.xmax - rect.xmin) * r.k, h = (rect.ymax - rect.ymin) * r.k;
  return (
    <g>
      {motif && <rect x={x} y={y} width={l} height={h} fill={`url(#${motif})`} stroke="none" />}
      <rect x={x} y={y} width={l} height={h} className={className ?? "pl-trait"} data-ancre={ancre} {...rest} />
    </g>
  );
}

/** Étiquette avec halo blanc. */
export function Etiquette({ x, y, children, fs, ancre = "start", className = "pl-fort" }: { x: number; y: number; children: ReactNode; fs: number; ancre?: "start" | "middle" | "end"; className?: string }) {
  return (
    <text x={x} y={y} fontSize={fs} textAnchor={ancre} className={className + " pl-masque"}>
      {children}
    </text>
  );
}

/**
 * Position d’une étiquette ponctuelle selon une direction (rose des vents) : par défaut à l’est
 * du point. Les directions par entité sont des choix de placement cartographique (donnees.ts).
 */
export function placeEtiquette(r: Repere, p: Point, fs: number, dir: string = "e"): { x: number; y: number; ancre: "start" | "middle" | "end" } {
  const [x, y] = r.pt(p);
  const dx = dir.includes("e") ? 1 : dir.includes("o") ? -1 : 0;
  const dy = dir.startsWith("n") ? -1 : dir.startsWith("s") ? 1 : 0;
  const ancre = dx > 0 ? "start" : dx < 0 ? "end" : "middle";
  const ox = dx * fs * (dy ? 0.45 : 0.62);
  const oy = dy < 0 ? -fs * 0.55 : dy > 0 ? fs * 1.15 : fs * 0.36;
  return { x: x + ox, y: y + oy, ancre };
}

/** Rend une marque SVG activable au clavier (Entrée, Espace) comme un bouton. */
export function activable(action: () => void, libelle: string, presse?: boolean) {
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": libelle,
    "aria-pressed": presse,
    onClick: action,
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        action();
      }
    },
  } as const;
}

/** Chemin SVG d’un polygone (liste de points du repère local). */
export const cheminPolygone = (r: Repere, pts: Point[]) => "M" + pts.map((p) => r.pt(p).map((v) => v.toFixed(1)).join(" ")).join("L") + "Z";

/**
 * Corps des libellés de plan du chapitre 7 : celui de la plateforme, avec un plancher en
 * exploration pour que les libellés réduits (0,86 à 0,9 du corps) restent à 13,5 px au moins
 * sur téléphone.
 */
export function corps7(largeur: number, mode: "exploration" | "presentation"): number {
  return mode === "presentation" ? corps(largeur, mode) : Math.max(corps(largeur, mode), 15.7);
}
