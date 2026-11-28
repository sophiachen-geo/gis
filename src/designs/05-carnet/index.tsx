/**
 * Direction 5 — « Carnet de terrain ».
 * Le carnet de notes de l’arpenteur : tableau de mesures à gauche, croquis à droite.
 */
import { useEffect } from "react";
import "@fontsource/kalam/300.css";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import "@fontsource/courier-prime/400.css";
import "@fontsource/courier-prime/700.css";
import "./carnet.css";
import type { DesignProps } from "../../core/design";
import type { NumExperience } from "../../core/content";
import { EXPERIENCES } from "../../core/content";
import { Exp1 } from "./Exp1";
import { Exp2 } from "./Exp2";
import { Exp3 } from "./Exp3";

const ONGLETS: { n: NumExperience; chiffre: string; court: string }[] = [
  { n: 1, chiffre: "I", court: "La valeur" },
  { n: 2, chiffre: "II", court: "Les systèmes" },
  { n: 3, chiffre: "III", court: "Les couches" },
];

export default function Carnet({ exp, surExp }: DesignProps) {
  // ← → tournent les pages, sauf quand le focus est dans un contrôle qui se sert des flèches.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const a = document.activeElement as HTMLElement | null;
      if (a && a.matches?.("[data-fleches], input, select, textarea, [role='slider'], [role='radio']")) return;
      if (e.key === "ArrowRight" && exp < 3) { surExp((exp + 1) as NumExperience); e.preventDefault(); }
      else if (e.key === "ArrowLeft" && exp > 1) { surExp((exp - 1) as NumExperience); e.preventDefault(); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [exp, surExp]);

  return (
    <div className="d-carnet">
      <div className="d-carnet__bureau">
        <div className="d-carnet__livre" data-exp={exp}>
          {exp === 1 ? <Exp1 /> : exp === 2 ? <Exp2 /> : <Exp3 />}
          <nav className="d-carnet__onglets" aria-label="Pages du carnet">
            {ONGLETS.map((o) => (
              <button key={o.n} className="d-carnet__onglet" aria-current={exp === o.n ? "page" : undefined} onClick={() => surExp(o.n)} title={EXPERIENCES[o.n].titre}>
                <b>{o.chiffre}</b>
                <span>{o.court}</span>
              </button>
            ))}
          </nav>
          {exp > 1 && (
            <button className="d-carnet__coin d-carnet__coin--g" onClick={() => surExp((exp - 1) as NumExperience)} aria-label={`Page précédente : ${EXPERIENCES[(exp - 1) as NumExperience].titre}`}>
              <span aria-hidden="true">←</span>
            </button>
          )}
          {exp < 3 && (
            <button className="d-carnet__coin d-carnet__coin--d" onClick={() => surExp((exp + 1) as NumExperience)} aria-label={`Page suivante : ${EXPERIENCES[(exp + 1) as NumExperience].titre}`}>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
