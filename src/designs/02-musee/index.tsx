/**
 * Direction 2 — « Trois salles » : exposition scientifique.
 * Trois salles d’une seule couleur, une question au mur, un dispositif à gros boutons,
 * une ligne peinte au sol qui sert de navigation.
 */
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "./musee.css";
import { useEffect, useRef, useState } from "react";
import type { DesignProps } from "../../core/design";
import { EXPERIENCES, type NumExperience } from "../../core/content";
import { Salle1 } from "./Salle1";
import { Salle2 } from "./Salle2";
import { Salle3 } from "./Salle3";

const SALLES: NumExperience[] = [1, 2, 3];

export default function Musee({ exp, surExp }: DesignProps) {
  const racine = useRef<HTMLDivElement>(null);
  // Pas de travelling à l’ouverture : on n’anime que les changements de salle.
  const [pret, setPret] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setPret(true)));
    return () => cancelAnimationFrame(r);
  }, []);

  // ← → : marcher d’une salle à l’autre, quand le focus n’est pas dans un dispositif.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const a = document.activeElement as HTMLElement | null;
      const libre = !a || a === document.body || a === racine.current || !!a.closest(".d-musee__sol");
      if (!libre) return;
      const n = exp + (e.key === "ArrowRight" ? 1 : -1);
      if (n >= 1 && n <= 3) {
        surExp(n as NumExperience);
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [exp, surExp]);

  const suivante = (exp === 3 ? 1 : exp + 1) as NumExperience;

  return (
    <div ref={racine} className={"d-musee" + (pret ? " d-musee--pret" : "")} data-salle={exp} tabIndex={-1}>
      <div className="d-musee__camera">
      <div className="d-musee__ruban" style={{ transform: `translateX(${-(exp - 1) * 100}cqw)` }}>
        {SALLES.map((n) => (
          <section key={n} className={`d-musee__salle d-musee__salle--${n}`} aria-label={`Salle ${n} — ${EXPERIENCES[n].titre}`} inert={exp !== n}>
            {n === 1 ? <Salle1 /> : n === 2 ? <Salle2 /> : <Salle3 />}
          </section>
        ))}
      </div>
      </div>

      {/* La ligne au sol : c’est la navigation. */}
      <nav className="d-musee__sol" aria-label="Parcours de l’exposition">
        <ol className="d-musee__parcours">
          {SALLES.map((n) => (
            <li key={n}>
              <button className="d-musee__pastille" aria-current={exp === n ? "step" : undefined} onClick={() => surExp(n)} aria-label={`Salle ${n} : ${EXPERIENCES[n].titre}`}>
                <span aria-hidden="true">{n}</span>
              </button>
              <span className="d-musee__pastille-titre" aria-hidden="true">
                {EXPERIENCES[n].titre}
              </span>
            </li>
          ))}
        </ol>
        <button className={"d-musee__fleche" + (exp === 3 ? " d-musee__fleche--retour" : "")} onClick={() => surExp(suivante)}>
          <span className="d-musee__fleche-long">{exp === 3 ? "Revenir à la salle 1" : "Salle suivante"}</span>
          <span className="d-musee__fleche-court" aria-hidden="true">
            {exp === 3 ? "Salle 1" : "Suite"}
          </span>
        </button>
      </nav>
    </div>
  );
}
