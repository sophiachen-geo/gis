import type { ReactNode } from "react";
import { typo } from "./plan";

/** Le cartel : même format dans les trois salles — numéro d’objet, titre, quarante mots au plus. */
export function Cartel({ numero, titre, children, note }: { numero: string; titre: string; children: ReactNode; note?: ReactNode }) {
  return (
    <aside className="d-musee__cartel" aria-live="polite">
      <p className="d-musee__cartel-num">{numero}</p>
      <h3 className="d-musee__cartel-titre">{typo(titre)}</h3>
      <p className="d-musee__cartel-txt">{typeof children === "string" ? typo(children) : children}</p>
      {note && <p className="d-musee__cartel-note">{note}</p>}
    </aside>
  );
}

/** Un objet de la vitrine : sa planche, puis son étiquette (nom en gras, état en clair). */
export function Objet({ nom, etat, children, className }: { nom: string; etat?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <figure className={"d-musee__objet" + (className ? " " + className : "")}>
      <div className="d-musee__planche">{children}</div>
      <figcaption className="d-musee__etiquette">
        <b>{nom}</b>
        {etat && <span> {etat}</span>}
      </figcaption>
    </figure>
  );
}

/** Pastille numérotée (SVG) : le même numéro sur le bouton, dans la phrase et sur la pièce de l’objet. */
export function Repere({ x, y, n, pose }: { x: number; y: number; n: number; pose: boolean }) {
  return (
    <g className={"d-musee__repere" + (pose ? " d-musee__repere--pose" : "")} aria-hidden="true">
      <circle cx={x} cy={y} r="16" />
      <text x={x} y={y + 7.5} textAnchor="middle">
        {n}
      </text>
    </g>
  );
}

/** Verdict : un carré plein ou vide ET le mot OUI ou NON (jamais la couleur seule). */
export function Verdict({ oui, children }: { oui: boolean; children: ReactNode }) {
  return (
    <li className={"d-musee__verdict-item" + (oui ? " d-musee__verdict-item--oui" : "")}>
      <span className="d-musee__verdict-mot">{oui ? "OUI" : "NON"}</span>
      <span>{children}</span>
    </li>
  );
}

/** Légende commune aux trois salles : les teintes des cartes marines, celles des murs et de toutes les cartes. */
export function Teintes() {
  return (
    <p className="d-musee__teintes">
      <span>Teintes des cartes marines</span>
      <span className="d-musee__teinte d-musee__teinte--terre">terre</span>
      <span className="d-musee__teinte d-musee__teinte--estran">estran</span>
      <span className="d-musee__teinte d-musee__teinte--eau">eau</span>
    </p>
  );
}
