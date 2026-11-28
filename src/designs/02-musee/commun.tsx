import type { ReactNode } from "react";
import { typo } from "./plan";

/** Le cartel : rectangle blanc, numéro, titre, quarante mots au plus. */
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

/** Voyant : un disque qui se remplit ET qui dit OUI ou NON. */
export function Voyant({ allume, children }: { allume: boolean; children: ReactNode }) {
  return (
    <li className={"d-musee__voyant" + (allume ? " d-musee__voyant--oui" : "")}>
      <span className="d-musee__voyant-disque" aria-hidden="true">
        {allume ? "OUI" : "NON"}
      </span>
      <span className="d-musee__voyant-txt">
        {children}
        <span className="d-musee__sr"> : {allume ? "oui" : "non"}</span>
      </span>
    </li>
  );
}
