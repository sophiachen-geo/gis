/**
 * Direction 7 — « Grammaire de l’espace ».
 *
 * Une expérience abstraite fondée sur la géométrie : la composition matérialise
 * les relations spatiales. Le vocabulaire est celui des implantations de la
 * Sémiologie graphique de Jacques Bertin — le point, la ligne, la zone —
 * auquel s’ajoute la cellule du mode matriciel ; la morphologie, ce sont les
 * variables visuelles (position, taille, valeur, grain, orientation, forme) ;
 * la syntaxe, les relations spatiales (distance, direction, contenance,
 * proximité, superposition).
 *
 * Les trois chapitres SONT les trois mots : I le point, II la ligne, III la zone
 * et la cellule. (La version typographique « Hors registre » reste dans
 * l’historique git.)
 */
import "@fontsource-variable/archivo/wdth.css";
import "./registre.css";
import { useEffect, useRef, type KeyboardEvent } from "react";
import type { DesignProps } from "../../core/design";
import { EXPERIENCES, MODULE, type NumExperience } from "../../core/content";
import { ATTRIBUTION } from "../../core/geo";
import { useTaille } from "../../core/hooks";
import { corps } from "./util";
import { Exp1 } from "./Exp1";
import { Exp2 } from "./Exp2";
import { Exp3 } from "./Exp3";

const MOTS: { n: NumExperience; chiffre: string; mot: string }[] = [
  { n: 1, chiffre: "I", mot: "Le point" },
  { n: 2, chiffre: "II", mot: "La ligne" },
  { n: 3, chiffre: "III", mot: "La zone et la cellule" },
];

/** Les trois primitives, dessinées : elles servent de navigation. */
function Primitive({ n }: { n: NumExperience }) {
  return (
    <svg viewBox="0 0 64 34" aria-hidden="true" focusable="false">
      {n === 1 && <circle cx="32" cy="17" r="5.5" className="gr-plein" />}
      {n === 2 && (
        <>
          <line x1="9" y1="26" x2="55" y2="8" className="gr-trait gr-trait--fort" />
          <circle cx="9" cy="26" r="3.4" className="gr-plein" />
          <circle cx="55" cy="8" r="3.4" className="gr-creux" />
        </>
      )}
      {n === 3 && (
        <>
          <path d="M5 9L27 4L33 19L20 30L6 25Z" className="gr-trait" />
          <path d="M8 12H29M7 16H31M7 20H31M9 24H25" className="gr-trait gr-trait--fin" />
          <path d="M40 6H58V28H40ZM49 6V28M40 17H58" className="gr-trait" />
          <rect x="49" y="6" width="9" height="11" className="gr-plein" />
        </>
      )}
    </svg>
  );
}

const estControle = (el: Element | null) => !!el && !!el.closest("button, input, select, textarea, [role='slider'], [role='radio'], [role='application'], [tabindex]:not([tabindex='-1'])");

export default function Grammaire({ exp, surExp }: DesignProps) {
  const [ref, { largeur }] = useTaille<HTMLDivElement>();
  const fs = corps(largeur || 1440);
  const refNav = useRef<HTMLOListElement | null>(null);

  // ← → changent de mot quand le focus n’est dans aucun contrôle.
  useEffect(() => {
    const f = (e: globalThis.KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const a = document.activeElement;
      if (a && a !== document.body && estControle(a)) return;
      const n = exp + (e.key === "ArrowRight" ? 1 : -1);
      if (n >= 1 && n <= 3) { e.preventDefault(); surExp(n as NumExperience); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [exp, surExp]);

  const surNav = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const n = exp + (e.key === "ArrowRight" ? 1 : -1);
    if (n < 1 || n > 3) return;
    e.preventDefault();
    surExp(n as NumExperience);
    requestAnimationFrame(() => refNav.current?.querySelectorAll("button")[n - 1]?.focus());
  };

  return (
    <div ref={ref} className="d-registre" data-exp={exp}>
      <header className="gr-tete">
        <nav className="gr-nav" aria-label="Les trois mots de la grammaire (flèches gauche et droite)">
          <ol ref={refNav} onKeyDown={surNav}>
            {MOTS.map((m) => (
              <li key={m.n}>
                <button type="button" aria-current={exp === m.n ? "page" : undefined} onClick={() => surExp(m.n)} title={EXPERIENCES[m.n].titre}>
                  <Primitive n={m.n} />
                  <span>
                    <i>{m.chiffre}</i>
                    {m.mot}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="gr-titre">
          <h1>{EXPERIENCES[exp].titre}</h1>
          <p>{EXPERIENCES[exp].idee}</p>
        </div>
      </header>

      {exp === 1 ? <Exp1 fs={fs} /> : exp === 2 ? <Exp2 fs={fs} /> : <Exp3 fs={fs} />}

      <footer className="gr-pied">
        <p>{MODULE.avertissement}</p>
        <p>{ATTRIBUTION}</p>
      </footer>
    </div>
  );
}
