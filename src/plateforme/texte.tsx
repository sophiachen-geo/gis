/**
 * Texte enrichi minimal des contenus :
 *   **gras**   *italique*   [[id-du-terme]] ou [[id-du-terme|texte affiché]]   [ref:id]
 * Les termes renvoient au glossaire (définition en infobulle) ; [ref:id] renvoie à la référence.
 * En présentation, les liens sont rendus comme du texte simple.
 */
import { Fragment, type ReactNode } from "react";
import { useMode, useModule } from "./contexte";

const MOTIF = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[\[[^\]]+\]\]|\[ref:[^\]]+\])/g;

export function Txt({ texte }: { texte: string }) {
  const module = useModule();
  const mode = useMode();
  const morceaux = texte.split(MOTIF);
  const out: ReactNode[] = [];
  morceaux.forEach((m, i) => {
    if (!m) return;
    if (m.startsWith("**")) out.push(<strong key={i}>{m.slice(2, -2)}</strong>);
    else if (m.startsWith("[[")) {
      const [id, affiche] = m.slice(2, -2).split("|");
      const terme = module.glossaire.find((t) => t.id === id);
      const libelle = affiche ?? terme?.terme ?? id;
      if (!terme || mode === "presentation") out.push(<Fragment key={i}>{libelle}</Fragment>);
      else
        out.push(
          <a key={i} className="pl-terme" href={`#/glossaire/${id}`} title={`${terme.terme} — ${terme.definition.replace(/\*\*|\*|\[\[|\]\]|\[ref:[^\]]+\]/g, "")}`}>
            {libelle}
          </a>,
        );
    } else if (m.startsWith("[ref:")) {
      const id = m.slice(5, -1);
      const n = module.references.findIndex((r) => r.id === id);
      if (n < 0 || mode === "presentation") return;
      out.push(
        <a key={i} className="pl-ref" href={`#/references/${id}`} aria-label={`Référence ${n + 1}`}>
          [{n + 1}]
        </a>,
      );
    } else if (m.startsWith("*") && m.length > 2) out.push(<em key={i}>{m.slice(1, -1)}</em>);
    else out.push(<Fragment key={i}>{m}</Fragment>);
  });
  return <>{out}</>;
}

/** Retire le balisage (pour les attributs, les titres de page, les aria-label). */
export const sansBalises = (t: string) =>
  t.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\[ref:[^\]]+\]/g, "").replace(/\*\*|\*/g, "");
