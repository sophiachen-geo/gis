/**
 * Direction 3 — « Laboratoire spatial » : un coordinatographe.
 * Une table à tracer : des règles de métal noir, gravées, et une feuille de papier sur le lit.
 * On règle des coordonnées, on ne clique pas sur une carte.
 * Gravure blanche et gravure jaune : une couleur par système de référence. Rouge : l’index.
 */
import { useRef, type CSSProperties, type KeyboardEvent as RKE } from "react";
import "@fontsource/b612/400.css";
import "@fontsource/b612/400-italic.css";
import "@fontsource/b612/700.css";
import "@fontsource/b612-mono/400.css";
import "@fontsource/b612-mono/700.css";
import "./instrument.css";
import type { DesignProps } from "../../core/design";
import { EXPERIENCES, type NumExperience } from "../../core/content";
import { useTaille } from "../../core/hooks";
import { Exp1 } from "./Exp1";
import { Exp2 } from "./Exp2";
import { Exp3 } from "./Exp3";

const CRANS: { n: NumExperience; chiffre: string; nom: string }[] = [
  { n: 1, chiffre: "I", nom: "Valeur" },
  { n: 2, chiffre: "II", nom: "Systèmes" },
  { n: 3, chiffre: "III", nom: "Couches" },
];

export default function Instrument({ exp, surExp }: DesignProps) {
  const [ref, t] = useTaille<HTMLDivElement>();
  // Facteur d’échelle de la gravure : 1 au bureau (1440 × 900), 1,3 en projection (1920 × 1080),
  // 0,9 sur un projecteur 1280 × 720 (même taille relative). En colonne unique (écran étroit) : 1.
  const e = t.largeur > 860 ? Math.min(1.3, Math.max(0.9, Math.min(Math.max(1, t.largeur / 1440), t.hauteur / 800))) : 1;
  return (
    <div className="d-instrument" ref={ref} style={{ "--e": e } as CSSProperties}>
      <Bague exp={exp} surExp={surExp} />
      {exp === 1 ? <Exp1 e={e} /> : exp === 2 ? <Exp2 e={e} /> : <Exp3 e={e} />}
    </div>
  );
}

/** La bague à trois crans : navigation entre les expériences. */
function Bague({ exp, surExp }: DesignProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const touche = (ev: RKE) => {
    const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const n = Math.min(3, Math.max(1, exp + d)) as NumExperience;
    ev.preventDefault();
    if (n !== exp) { surExp(n); refs.current[n - 1]?.focus(); }
  };
  return (
    <nav className="i-nav" aria-label="Expériences">
      <div className="i-crans">
        <span className="i-cap i-crans__titre" aria-hidden="true">Montage {CRANS[exp - 1].chiffre} sur III · {EXPERIENCES[exp].titre.toLowerCase()}</span>
        <div className="i-crans__regle" onKeyDown={touche}>
          {CRANS.map((c) => (
            <button key={c.n} ref={(el) => { refs.current[c.n - 1] = el; }} type="button" aria-current={exp === c.n ? "true" : undefined} aria-label={`${c.chiffre} ${c.nom} — ${EXPERIENCES[c.n].titre}`} onClick={() => surExp(c.n)}>
              <b>{c.chiffre}</b>
              <span>{c.nom}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
