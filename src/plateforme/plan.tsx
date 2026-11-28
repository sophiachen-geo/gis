/**
 * Le plan de coordonnées : transformation repère local (mètres, y vers le nord) → écran SVG,
 * et les éléments de dessin communs (axes gradués, quadrillage, origine, cotes, échelle).
 * Même échelle sur les deux axes : une distance mesurée à l’écran est juste dans les deux sens.
 */
import type { ReactNode } from "react";
import type { Point, Rect } from "../geometrie/plan";
import { nbSouple, INSEC } from "./format";

export interface Repere {
  /** Emprise effectivement affichée (m). */
  emprise: Rect;
  largeur: number;
  hauteur: number;
  /** Pixels par mètre. */
  k: number;
  x: (m: number) => number;
  y: (m: number) => number;
  pt: (p: Point) => [number, number];
  /** Écran → repère local. */
  inv: (px: number, py: number) => Point;
  /** Zone de dessin (px). */
  zone: { g: number; d: number; h: number; b: number };
}

/** Repère qui contient `emprise` dans la zone de dessin (largeur × hauteur moins les marges), centré. */
export function repere(emprise: Rect, largeur: number, hauteur: number, marges = { g: 0, d: 0, h: 0, b: 0 }): Repere {
  const lz = Math.max(1, largeur - marges.g - marges.d), hz = Math.max(1, hauteur - marges.h - marges.b);
  const k = Math.min(lz / (emprise.xmax - emprise.xmin), hz / (emprise.ymax - emprise.ymin));
  const cx = (emprise.xmin + emprise.xmax) / 2, cy = (emprise.ymin + emprise.ymax) / 2;
  const ox = marges.g + lz / 2, oy = marges.h + hz / 2;
  const x = (m: number) => ox + (m - cx) * k;
  const y = (m: number) => oy - (m - cy) * k;
  const visible: Rect = { xmin: cx - lz / 2 / k, xmax: cx + lz / 2 / k, ymin: cy - hz / 2 / k, ymax: cy + hz / 2 / k };
  return {
    emprise: visible,
    largeur,
    hauteur,
    k,
    x,
    y,
    pt: (p) => [x(p.x), y(p.y)],
    inv: (px, py) => ({ x: cx + (px - ox) / k, y: cy - (py - oy) / k }),
    zone: { g: marges.g, d: largeur - marges.d, h: marges.h, b: hauteur - marges.b },
  };
}

/** Pas « rond » (1, 2, 5 × 10ⁿ) donnant environ `cible` intervalles sur l’étendue. */
export function pasRond(etendue: number, cible = 6): number {
  const brut = etendue / cible;
  const p = Math.pow(10, Math.floor(Math.log10(brut)));
  for (const f of [1, 2, 5, 10]) if (brut <= f * p) return f * p;
  return 10 * p;
}
export const graduations = (min: number, max: number, pas: number): number[] => {
  const out: number[] = [];
  for (let v = Math.ceil(min / pas - 1e-9) * pas; v <= max + 1e-9; v += pas) out.push(Math.round(v / pas) * pas);
  return out;
};

/** Quadrillage du repère (lignes fines). `tirete` pour un second repère. */
export function Quadrillage({ r, pas, origine = { x: 0, y: 0 }, classe = "pl-quadrillage", tirete }: { r: Repere; pas: number; origine?: Point; classe?: string; tirete?: boolean }) {
  const e = r.emprise;
  const xs = graduations(e.xmin - origine.x, e.xmax - origine.x, pas).map((v) => v + origine.x);
  const ys = graduations(e.ymin - origine.y, e.ymax - origine.y, pas).map((v) => v + origine.y);
  const d = xs.map((x) => `M${r.x(x)} ${r.zone.h}V${r.zone.b}`).join("") + ys.map((y) => `M${r.zone.g} ${r.y(y)}H${r.zone.d}`).join("");
  return <path d={d} className={classe} strokeDasharray={tirete ? "6 5" : undefined} />;
}

/**
 * Axes gradués d’un repère d’origine `origine` (exprimée dans le repère de dessin) :
 * deux demi-droites depuis l’origine, flèches, graduations et chiffres en mètres.
 */
export function Axes({ r, origine = { x: 0, y: 0 }, pas, fs, nom, tirete, etiquettes = true, longueurX, longueurY }: {
  r: Repere;
  origine?: Point;
  pas: number;
  /** Corps des étiquettes (px). */
  fs: number;
  /** Nom du repère, écrit près de l’origine. */
  nom?: ReactNode;
  tirete?: boolean;
  etiquettes?: boolean;
  longueurX?: number;
  longueurY?: number;
}) {
  const [ox, oy] = r.pt(origine);
  const lx = longueurX ?? r.emprise.xmax - origine.x;
  const ly = longueurY ?? r.emprise.ymax - origine.y;
  const xEnd = r.x(origine.x + lx), yEnd = r.y(origine.y + ly);
  const ticks = (n: number) => graduations(pas, n - pas * 0.4, pas);
  const tg = fs * 0.4;
  return (
    <g className={"pl-axes" + (tirete ? " pl-axes--tirete" : "")}>
      <path d={`M${ox} ${oy}H${xEnd}M${ox} ${oy}V${yEnd}`} className="pl-axe" />
      <path d={`M${xEnd - fs * 0.55} ${oy - fs * 0.32}L${xEnd} ${oy}L${xEnd - fs * 0.55} ${oy + fs * 0.32}M${ox - fs * 0.32} ${yEnd + fs * 0.55}L${ox} ${yEnd}L${ox + fs * 0.32} ${yEnd + fs * 0.55}`} className="pl-axe pl-axe--fleche" />
      <circle cx={ox} cy={oy} r={fs * 0.22} className="pl-plein" />
      {ticks(lx).map((v) => (
        <g key={"x" + v}>
          <path d={`M${r.x(origine.x + v)} ${oy}v${tg}`} className="pl-axe" />
          {etiquettes && (
            <text x={r.x(origine.x + v)} y={oy + tg + fs * 0.95} textAnchor="middle" fontSize={fs * 0.82}>
              {nbSouple(v, 1)}
            </text>
          )}
        </g>
      ))}
      {ticks(ly).map((v) => (
        <g key={"y" + v}>
          <path d={`M${ox} ${r.y(origine.y + v)}h${-tg}`} className="pl-axe" />
          {etiquettes && (
            <text x={ox - tg - fs * 0.3} y={r.y(origine.y + v) + fs * 0.3} textAnchor="end" fontSize={fs * 0.82}>
              {nbSouple(v, 1)}
            </text>
          )}
        </g>
      ))}
      <text x={xEnd} y={oy - fs * 0.7} textAnchor="end" fontSize={fs * 0.82} className="pl-gris">
        x (m)
      </text>
      <text x={ox + fs * 0.6} y={yEnd + fs * 0.3} fontSize={fs * 0.82} className="pl-gris">
        y (m)
      </text>
      {nom && (
        <text x={ox - fs * 0.4} y={oy + tg + fs * 2.1} textAnchor="end" fontSize={fs * 0.82} className="pl-capitales-svg">
          {nom}
        </text>
      )}
    </g>
  );
}

/** Cote : segment de mesure entre deux points, avec sa valeur. `derivee` : résultat calculé (encre d’accent). */
export function Cote({ r, a, b, texte, fs, derivee, decalage = 0, cote = "gauche" }: { r: Repere; a: Point; b: Point; texte: string; fs: number; derivee?: boolean; decalage?: number; cote?: "gauche" | "droite" }) {
  const [x1, y1] = r.pt(a), [x2, y2] = r.pt(b);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(ang) * decalage, ny = Math.cos(ang) * decalage;
  const mx = (x1 + x2) / 2 + nx, my = (y1 + y2) / 2 + ny;
  const sens = cote === "gauche" ? -1 : 1;
  const lx = mx + -Math.sin(ang) * fs * 0.9 * sens, ly = my + Math.cos(ang) * fs * 0.9 * sens + fs * 0.32;
  return (
    <g className={"pl-cote" + (derivee ? " pl-derive" : "")}>
      <path d={`M${x1 + nx} ${y1 + ny}L${x2 + nx} ${y2 + ny}`} className="pl-cote__trait" />
      <path d={`M${x1 + nx - Math.sin(ang) * 5} ${y1 + ny + Math.cos(ang) * 5}l${Math.sin(ang) * 10} ${-Math.cos(ang) * 10}M${x2 + nx - Math.sin(ang) * 5} ${y2 + ny + Math.cos(ang) * 5}l${Math.sin(ang) * 10} ${-Math.cos(ang) * 10}`} className="pl-cote__trait" />
      <text x={lx} y={ly} textAnchor="middle" fontSize={fs} className="pl-fort pl-masque">
        {texte}
      </text>
    </g>
  );
}

/** Échelle graphique : barre de `metres` mètres. */
export function Echelle({ r, metres, x, y, fs }: { r: Repere; metres: number; x: number; y: number; fs: number }) {
  const l = metres * r.k;
  return (
    <g className="pl-echelle">
      <path d={`M${x} ${y - 5}V${y}H${x + l}V${y - 5}`} className="pl-axe" />
      <text x={x + l / 2} y={y - fs * 0.45} textAnchor="middle" fontSize={fs * 0.82}>
        {nbSouple(metres)}
        {INSEC}m
      </text>
    </g>
  );
}

/** Définitions SVG partagées (grains, flèches) à placer une fois par figure. */
export function Motifs({ id }: { id: string }) {
  return (
    <defs>
      {/* grain de lignes horizontales : l’eau, une zone */}
      <pattern id={`${id}-grain-h`} width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 3H6" className="pl-grain" />
      </pattern>
      {/* hachures obliques : un bâtiment, une emprise construite */}
      <pattern id={`${id}-hachures`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0V7" className="pl-grain pl-grain--fort" />
      </pattern>
      {/* grain de points : une zone désignée par un nom */}
      <pattern id={`${id}-points`} width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="3.5" cy="3.5" r="0.9" className="pl-plein" opacity="0.6" />
      </pattern>
      <marker id={`${id}-fleche`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" className="pl-plein" />
      </marker>
      <marker id={`${id}-fleche-derive`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" className="pl-derive-plein" />
      </marker>
    </defs>
  );
}
