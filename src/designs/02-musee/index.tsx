/**
 * Direction 2 — « Cabinet de géomatique » : une exposition de mesures, de documents et de représentations.
 *
 * Trois vitrines, une par salle. Chaque vitrine montre des OBJETS de la discipline que l’on manipule
 * depuis un pupitre : une échelle limnimétrique et ses documents, une carte et un récepteur,
 * une pile de plaques. Les teintes sont celles des cartes marines canadiennes — chamois pour la
 * terre, vert pour l’estran, bleu pour l’eau — sur les murs comme dans toutes les cartes.
 * La ligne incrustée dans le sol est le méridien de la station ; ses trois médaillons sont la navigation.
 */
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "./musee.css";
import { useEffect, useRef, useState } from "react";
import type { DesignProps } from "../../core/design";
import { EXPERIENCES, dms, type NumExperience } from "../../core/content";
import { stationVQ } from "../../core/geo";
import { Salle1 } from "./Salle1";
import { Salle2 } from "./Salle2";
import { Salle3 } from "./Salle3";

const SALLES: NumExperience[] = [1, 2, 3];
const VITRINE: Record<NumExperience, string> = { 1: "Mesures", 2: "Documents", 3: "Représentations" };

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
  const meridien = dms(stationVQ.lon, "lon");

  return (
    <div ref={racine} className={"d-musee" + (pret ? " d-musee--pret" : "")} data-salle={exp} tabIndex={-1}>
      <div className="d-musee__camera">
        <div className="d-musee__ruban" style={{ transform: `translateX(${-(exp - 1) * 100}cqw)` }}>
          {SALLES.map((n) => (
            <section key={n} className={`d-musee__salle d-musee__salle--${n}`} aria-label={`Salle ${n}, vitrine « ${VITRINE[n]} » — ${EXPERIENCES[n].titre}`} inert={exp !== n}>
              {n === 1 ? <Salle1 /> : n === 2 ? <Salle2 /> : <Salle3 />}
            </section>
          ))}
        </div>
      </div>

      {/* Le méridien de la station, incrusté dans le sol : c’est la navigation. */}
      <nav className="d-musee__sol" aria-label={`Parcours de l’exposition, le long du méridien de la station (${meridien})`}>
        <p className="d-musee__meridien">
          <span>Méridien de la station</span>
          <b>{meridien}</b>
        </p>
        <ol className="d-musee__parcours">
          {SALLES.map((n) => (
            <li key={n}>
              <button className="d-musee__medaillon" aria-current={exp === n ? "step" : undefined} onClick={() => surExp(n)} aria-label={`Salle ${n}, ${VITRINE[n]} : ${EXPERIENCES[n].titre}`}>
                <span aria-hidden="true">{n}</span>
              </button>
              <span className="d-musee__medaillon-titre" aria-hidden="true">
                {VITRINE[n]}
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
