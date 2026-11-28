/** Pièces communes aux trois expériences de la direction « Anatomie ». */
import { useId, useLayoutEffect, useState, type ReactNode, type RefObject, type SVGProps } from "react";
import type { Vue } from "../../core/geo";
import type { Nature } from "./fil";

export const NOM_NATURE: Record<Nature, string> = {
  D: "descriptif",
  T: "temporel",
  G: "géométrie",
  S: "système de référence",
};

/** La lettre qui double toujours la couleur : D, T, G ou S. */
export function Marque({ n }: { n: Nature }) {
  return (
    <span className="an-marque" data-n={n} title={NOM_NATURE[n]}>
      <span aria-hidden="true">{n}</span>
      <span className="an-sr">{NOM_NATURE[n]} : </span>
    </span>
  );
}

/** Une des trois colonnes : source, table, rendu. */
export function Col({ i, titre, sous, children }: { i: 0 | 1 | 2; titre: string; sous?: ReactNode; children: ReactNode }) {
  return (
    <section className="an-col" data-col={i} aria-label={titre}>
      <h2 className="an-col__titre">
        <span>// {titre}</span>
        {sous && <small>{sous}</small>}
      </h2>
      <div className="an-col__corps">{children}</div>
    </section>
  );
}

const PIPELINE = ["données", "SCR", "projection", "symbologie", "écran"];
/** Ligne d'état : la chaîne de traitement d'un SIG, et le verdict du moment. */
export function Etat({ maillons, niveau = "info", children }: { maillons: number[]; niveau?: "info" | "ok" | "alerte"; children: ReactNode }) {
  return (
    <footer className="an-etat">
      <ol className="an-etat__chaine" aria-label="Chaîne de traitement">
        {PIPELINE.map((p, i) => (
          <li key={p} data-actif={maillons.includes(i) ? "" : undefined}>
            {p}
          </li>
        ))}
      </ol>
      <p className="an-etat__verdict" data-niveau={niveau} role="status">
        {children}
      </p>
    </footer>
  );
}

/** Bandeau d'énoncé : le titre de l'expérience, puis le résultat nommé (à la manière d'une cellule de carnet). */
export function Enonce({ titre, nom, corps, children }: { titre: string; nom: string; corps?: "geant" | "grand"; children: ReactNode }) {
  return (
    <div className="an-enonce" data-corps={corps}>
      <h1>{titre}</h1>
      <p aria-live="polite">
        <code>{nom} =</code> <span>{children}</span>
      </p>
    </div>
  );
}

/** Hachure d'eau (convention de dessin au trait). */
export function Hachure({ id, pas = 6 }: { id: string; pas?: number }) {
  return (
    <pattern id={id} width={pas} height={pas} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2={pas} y2="0" className="an-hachure" />
    </pattern>
  );
}

const RONDS = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
/** Échelle graphique juste : la plus grande longueur ronde qui tient dans ~28 % de la largeur. */
export function BarreEchelle({ v, x, y }: { v: Vue; x: number; y: number }) {
  const cible = (v.largeur * 0.28) / v.k;
  const L = [...RONDS].reverse().find((r) => r <= cible) ?? RONDS[0];
  const w = L * v.k;
  return (
    <g className="an-echelle" transform={`translate(${x} ${y})`}>
      <path d={`M0 -5V0H${w}V-5M${w / 2} -3V0`} />
      <text x={w + 6} y={0}>
        {L >= 1000 ? `${L / 1000}\u00a0km` : `${L}\u00a0m`}
      </text>
    </g>
  );
}

/** Carré centré (symbole ponctuel structurel). */
export function Carre({ x, y, c, ...p }: { x: number; y: number; c: number } & SVGProps<SVGRectElement>) {
  return <rect x={x - c / 2} y={y - c / 2} width={c} height={c} {...p} />;
}

/** Corps (px) de la police d'un élément : les étiquettes SVG se placent en multiples de ce corps. */
export function usePolice(ref: RefObject<Element | null>, dep: unknown): number {
  const [fs, setFs] = useState(14);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const f = parseFloat(getComputedStyle(ref.current).fontSize);
    if (f && Math.abs(f - fs) > 0.2) setFs(f);
  }, [dep, ref, fs]);
  return fs;
}

/** Identifiant sûr pour une référence `url(#…)` dans un SVG. */
export function useIdSvg(prefixe: string): string {
  return prefixe + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}
