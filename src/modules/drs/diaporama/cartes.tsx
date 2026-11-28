/** Cartes du diaporama : une vue (plan UTM 19N → pixels) qui remplit sa boîte, et l’imagerie géoréférencée. */
import type { ReactNode } from "react";
import { useTaille } from "../../../plateforme/interactions";
import { vue, type Emprise, type Vue } from "../../../core/geo";
import type { ImageCarte } from "./images";

export function CarteSvg({
  emprise,
  className = "",
  titre,
  mode = "cover",
  children,
  surcouche,
  cadrer,
}: {
  emprise: Emprise;
  /** Calcule l’emprise d’après la taille de la boîte (prioritaire sur `emprise`). */
  cadrer?: (largeur: number, hauteur: number) => Emprise;
  className?: string;
  titre: string;
  mode?: "cover" | "contain";
  children: (v: Vue) => ReactNode;
  /** Éléments HTML placés par-dessus (étiquettes), en pixels de la vue. */
  surcouche?: (v: Vue) => ReactNode;
}) {
  const [ref, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  const v = largeur > 0 && hauteur > 0 ? vue(cadrer ? cadrer(largeur, hauteur) : emprise, largeur, hauteur, mode) : null;
  return (
    <div className={`dpm-carte ${className}`} ref={ref}>
      {v && (
        <svg width={largeur} height={hauteur} viewBox={`0 0 ${largeur} ${hauteur}`} role="img" aria-label={titre}>
          {children(v)}
        </svg>
      )}
      {v && surcouche?.(v)}
    </div>
  );
}

/** Une image géoréférencée (même plan que les données vectorielles), placée dans la vue. */
export function ImageGeo({ carte, v, className }: { carte: ImageCarte; v: Vue; className?: string }) {
  const e = carte.emprise;
  const [x, y] = v.pt(e.xmin, e.ymax);
  return <image className={className} href={carte.src} x={x} y={y} width={(e.xmax - e.xmin) * v.k} height={(e.ymax - e.ymin) * v.k} preserveAspectRatio="none" />;
}

/** Repère « où » : une épingle posée sur un point de la carte. */
export function EpingleCarte({ x, y, taille = 30, className = "" }: { x: number; y: number; taille?: number; className?: string }) {
  const s = taille / 20;
  return (
    <g className={`dpm-epingle-carte ${className}`} transform={`translate(${x} ${y}) scale(${s}) translate(-8 -19.2)`}>
      <path d="M8 19.2s6.2-6.6 6.2-11A6.2 6.2 0 0 0 1.8 8.2c0 4.4 6.2 11 6.2 11z" />
      <circle cx="8" cy="8" r="2.4" />
    </g>
  );
}
