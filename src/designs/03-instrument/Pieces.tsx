/** Pièces communes : bague à crans, lignes de lecture, échelle graphique. */
import { useRef, type KeyboardEvent as RKE, type ReactNode } from "react";
import type { Vue } from "../../core/geo";
import { longueurRonde, pasMetres } from "./outils";

export interface Cran<T> {
  cle: T;
  label: ReactNode;
  aria?: string;
}

/** Bague à crans : une échelle gravée, un index rouge sur le cran choisi (groupe de boutons radio). */
export function Crans<T extends string | number>({ titre, options, valeur, surChange, ton, large }: { titre: string; options: Cran<T>[]; valeur: T; surChange: (c: T) => void; ton?: "jaune"; large?: boolean }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const i = options.findIndex((o) => o.cle === valeur);
  const touche = (ev: RKE) => {
    let j = i;
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") j = Math.min(options.length - 1, i + 1);
    else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") j = Math.max(0, i - 1);
    else if (ev.key === "Home") j = 0;
    else if (ev.key === "End") j = options.length - 1;
    else return;
    ev.preventDefault();
    if (j !== i) { surChange(options[j].cle); refs.current[j]?.focus(); }
  };
  return (
    <div className={"i-crans" + (ton ? ` i-crans--${ton}` : "") + (large ? " i-crans--large" : "")} role="radiogroup" aria-label={titre}>
      <span className="i-cap i-crans__titre" aria-hidden="true">{titre}</span>
      <div className="i-crans__regle">
        {options.map((o, j) => (
          <button key={String(o.cle)} ref={(el) => { refs.current[j] = el; }} type="button" role="radio" aria-checked={j === i} aria-label={o.aria} tabIndex={j === i ? 0 : -1} onClick={() => surChange(o.cle)} onKeyDown={touche}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Une plaque de lecture : nom gravé (précédé d’un repère carré à la couleur de la graduation),
 * valeur, note facultative. À placer dans un <dl className="i-lectures">.
 * `courant` : la plaque que l’on vient de monter (repère rouge). `petit` : lecture secondaire.
 */
export function Lecture({ nom, ton = "blanc", grand, mono, petit, courant, children, note }: { nom: ReactNode; ton?: "blanc" | "jaune" | "rouge"; grand?: boolean; mono?: boolean; petit?: boolean; courant?: boolean; children: ReactNode; note?: ReactNode }) {
  return (
    <div className={`i-lecture i-lecture--${ton}${grand ? " i-lecture--grand" : ""}${mono ? " i-lecture--mono" : ""}${petit ? " i-lecture--petit" : ""}`} data-courant={courant || undefined}>
      <dt className="i-cap">{nom}</dt>
      <dd>
        <span className="i-lecture__val">{children}</span>
        {note && <span className="i-lecture__note">{note}</span>}
      </dd>
    </div>
  );
}

/** Échelle graphique tracée dans l’angle de la feuille : toujours juste, quelle que soit la taille de l’écran. */
export function EchelleGraphique({ v, e }: { v: Vue; e: number }) {
  const p = pasMetres(v.k, 90 * e);
  const m = p.mineur * p.parMajeur;
  const L = m * v.k;
  const x1 = v.largeur - 14 * e, x0 = x1 - L, y = v.hauteur - 14 * e;
  const s = longueurRonde(m);
  const fs = 13 * e;
  return (
    <g className="i-echelle-graphique">
      <rect x={x0 - 8 * e} y={y - 26 * e} width={L + 16 * e} height={34 * e} />
      <path d={`M${x0} ${y - 7 * e}V${y}H${x1}V${y - 7 * e}M${(x0 + x1) / 2} ${y - 4 * e}V${y}`} />
      <text x={(x0 + x1) / 2} y={y - 11 * e} textAnchor="middle" fontSize={fs}>{s}</text>
    </g>
  );
}
