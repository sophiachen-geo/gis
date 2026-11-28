/**
 * Outils de dessin partagés par les figures des chapitres 9 et 10 (aucun texte pédagogique).
 * — ligne de rappel entre un élément HTML (ligne de table, champ) et un point du plan ;
 * — identifiant SVG sûr ; grain d’accent ; marque de conclusion ; anneau.
 */
import { useId, useLayoutEffect, useState, type RefObject } from "react";
import type { Conclusion } from "./qualite";
import { graduations, type Repere } from "../../../../plateforme/plan";
import { nbSouple } from "../../../../plateforme/format";

/** Identifiant utilisable dans url(#…) (useId peut contenir « : » ou « « »). */
export function useIdSvg(prefixe: string): string {
  return prefixe + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Ligne de rappel : une polyligne en pixels, dans le repère de la racine (premier point = l’enregistrement). */
export type Ligne = [number, number][];

/**
 * Ligne de rappel calculée dans le repère de `racine` (qui doit être en position relative).
 * `calc` reçoit le rectangle de la racine et rend la polyligne (ou null) ; recalculée à chaque
 * changement de `deps` et quand la racine change de taille.
 */
export function useRappel(racine: RefObject<HTMLElement | null>, calc: (r: DOMRect) => Ligne | null, deps: unknown[]): Ligne | null {
  const [l, setL] = useState<Ligne | null>(null);
  useLayoutEffect(() => {
    const el = racine.current;
    if (!el) return;
    const maj = () => {
      const n = calc(el.getBoundingClientRect());
      setL((p) => (p && n && p.length === n.length && p.every((q, i) => Math.abs(q[0] - n[i][0]) + Math.abs(q[1] - n[i][1]) < 0.5) ? p : n));
    };
    maj();
    const ro = new ResizeObserver(maj);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return l;
}

/** Superposition SVG (pleine taille de la racine, sans interaction) qui trace la ligne de rappel. */
export function TraitRappel({ ligne }: { ligne: Ligne | null }) {
  if (!ligne || ligne.length < 2) return null;
  return (
    <svg className="ch09-rappel" aria-hidden="true">
      <path d={ligne.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")} className="pl-rappel" />
      <circle cx={ligne[0][0]} cy={ligne[0][1]} r={2.5} className="pl-plein" />
    </svg>
  );
}

/** Motif de grain à l’encre d’accent : une zone produite par l’analyse (jamais un aplat). */
export function GrainInfo({ id, pas = 6, angle = -45, leger }: { id: string; pas?: number; angle?: number; leger?: boolean }) {
  return (
    <pattern id={id} width={pas} height={pas} patternUnits="userSpaceOnUse" patternTransform={`rotate(${angle})`}>
      <path d={`M0 0V${pas}`} className={"ch09-grain-info" + (leger ? " ch09-grain-info--leger" : "")} />
    </pattern>
  );
}

/**
 * Marque de conclusion posée au point de contact : losange plein = atteinte possible (certaine),
 * losange creux = incertaine, rien = exclue. Toujours accompagnée du mot dans la table.
 */
export function MarqueConclusion({ x, y, conclusion, taille }: { x: number; y: number; conclusion: Conclusion; taille: number }) {
  if (conclusion === "exclue") return null;
  const t = taille;
  const d = `M${x} ${y - t}L${x + t} ${y}L${x} ${y + t}L${x - t} ${y}Z`;
  return <path d={d} className={conclusion === "certaine" ? "pl-derive-plein ch09-marque" : "ch09-marque ch09-marque--creuse"} />;
}

/** Chemin d’un anneau (deux cercles, règle pair-impair) en pixels. */
export function anneau(cx: number, cy: number, rIn: number, rOut: number): string {
  const c = (r: number) => (r <= 0 ? "" : `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`);
  return c(rOut) + c(rIn);
}

/** Remplace {cle} dans un gabarit de texte du contenu. */
export function gabarit(t: string, valeurs: Record<string, string | number>): string {
  return t.replace(/\{(\w+)\}/g, (_, k) => String(valeurs[k] ?? `{${k}}`));
}

/** Plus petit corps permis pour le texte dessiné, selon le mode. */
export const corpsMin = (mode: "exploration" | "presentation") => (mode === "presentation" ? 16 : 13.5);

/**
 * Cadre gradué d’un plan dont l’origine du repère est hors champ : un filet autour de la zone,
 * des graduations en coordonnées ABSOLUES du repère sur les bords bas et gauche, les noms d’axes.
 * `fs` : corps des chiffres (déjà au minimum lisible).
 */
export function Cadre({ r, pas, fs, nom }: { r: Repere; pas: number; fs: number; nom?: string }) {
  const z = r.zone, e = r.emprise;
  const xs = graduations(e.xmin, e.xmax, pas).filter((v) => r.x(v) > z.g + 2 && r.x(v) < z.d - 2);
  const ys = graduations(e.ymin, e.ymax, pas).filter((v) => r.y(v) > z.h + 2 && r.y(v) < z.b - 2);
  const tg = fs * 0.45;
  return (
    <g className="ch09-cadre">
      <rect x={z.g} y={z.h} width={z.d - z.g} height={z.b - z.h} className="pl-axe" />
      {xs.map((v) => (
        <g key={"x" + v}>
          <path d={`M${r.x(v)} ${z.b}v${tg}`} className="pl-axe" />
          <text x={r.x(v)} y={z.b + tg + fs * 0.95} textAnchor="middle" fontSize={fs}>
            {nbSouple(v, 1)}
          </text>
        </g>
      ))}
      {ys.map((v) => (
        <g key={"y" + v}>
          <path d={`M${z.g} ${r.y(v)}h${-tg}`} className="pl-axe" />
          <text x={z.g - tg - fs * 0.3} y={r.y(v) + fs * 0.32} textAnchor="end" fontSize={fs}>
            {nbSouple(v, 1)}
          </text>
        </g>
      ))}
      <text x={z.d} y={z.b + tg + fs * 2.1} textAnchor="end" fontSize={fs} className="pl-gris">
        x (m){nom ? ` · ${nom}` : ""}
      </text>
      <text x={z.g} y={z.h - fs * 0.45} fontSize={fs} className="pl-gris">
        y (m)
      </text>
    </g>
  );
}
