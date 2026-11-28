import "@fontsource-variable/jost";
import "./geometral.css";
import { useEffect, type CSSProperties } from "react";
import type { DesignProps } from "../moteur/design";
import { EXPERIENCES, MODULE, type NumExperience } from "../contenu/content";
import { FEUILLES, JEU_DE_DESSINS } from "../contenu/textes";
import { useTaille } from "../moteur/hooks";
import { tailles } from "./outils";
import { Exp1 } from "./Exp1";
import { Exp2 } from "./Exp2";
import { Exp3 } from "./Exp3";

const VUES: { n: NumExperience; nom: string; axes: string; dessin: string; feuille: string; note: string }[] = [
  { n: 1, nom: "Coupe", axes: "Z", dessin: FEUILLES[1].dessin, feuille: FEUILLES[1].numero, note: "Plan orienté au nord." },
  { n: 2, nom: "Plan", axes: "XY", dessin: FEUILLES[2].dessin, feuille: FEUILLES[2].numero, note: "Plan orienté au nord." },
  { n: 3, nom: "Axonométrie", axes: "XYZ", dessin: FEUILLES[3].dessin, feuille: FEUILLES[3].numero, note: "Axonométrie : plan tourné de 30°." },
];
const JEU = JEU_DE_DESSINS;

/** Trièdre : la même origine, trois façons de regarder. */
function Triedre({ vue }: { vue: NumExperience }) {
  // O au centre ; Z vers le haut, X vers la droite, Y vers la gauche (axonométrie).
  const O = [22, 27], Z = [22, 5], X = [41, 37], Y = [3, 37];
  const trait = (a: number[], b: number[], fort: boolean) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="currentColor" strokeWidth={fort ? 2.6 : 1} strokeLinecap="square" />;
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" className="geo-triedre">
      {vue === 1 && <polygon points={`${O} ${Z} ${X[0]},${X[1] - 22} ${X}`} fill="currentColor" opacity={0.28} />}
      {vue === 2 && <polygon points={`${O} ${X} 22,43 ${Y}`} fill="currentColor" />}
      {vue === 3 && (
        <>
          <polygon points={`${O} ${X} 22,43 ${Y}`} fill="currentColor" opacity={0.28} />
          <path d={`M${Z} L${X[0]},${X[1] - 22} L${X} M${Z} L${Y[0]},${Y[1] - 22} L${Y} M${X[0]},${X[1] - 22} L22,21 L${Y[0]},${Y[1] - 22} M22,21 L22,43`} fill="none" stroke="currentColor" strokeWidth={1} />
        </>
      )}
      {trait(O, Z, vue !== 2)}
      {trait(O, X, true)}
      {trait(O, Y, vue !== 1)}
    </svg>
  );
}

export default function Geometral({ exp, surExp }: DesignProps) {
  const [ref, taille] = useTaille<HTMLDivElement>();
  const t = tailles(taille.largeur || 1440, taille.hauteur || 900);
  const vue = VUES[exp - 1];

  // ← → : changer de vue, sauf si un contrôle a le focus.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const c = e.target as HTMLElement | null;
      if (c?.closest?.("input, select, textarea, [role='slider'], [role='radio'], [contenteditable='true']")) return;
      const n = exp + (e.key === "ArrowRight" ? 1 : -1);
      if (n >= 1 && n <= 3) {
        surExp(n as NumExperience);
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [exp, surExp]);

  return (
    <div ref={ref} className={"d-geometral" + (t.compact ? " d-geometral--compact" : "")} style={{ "--ep": t.ep } as CSSProperties} role="region" aria-label={`${JEU} — feuille ${vue.feuille} : ${vue.dessin}`}>
      <div className="geo-feuille">
        <div className="geo-corps">
          {exp === 1 && <Exp1 t={t} />}
          {exp === 2 && <Exp2 t={t} />}
          {exp === 3 && <Exp3 t={t} />}
        </div>
        <footer className="geo-cartouche">
          <div className="geo-case geo-case--projet">
            <span className="geo-case__champ">Jeu de dessins</span>
            <strong>{JEU}</strong>
            <span className="geo-case__fin">
              {MODULE.titre} {MODULE.sousTitre}
            </span>
          </div>
          <div className="geo-case geo-case--dessin">
            <span className="geo-case__champ">Dessin</span>
            <h1>{vue.dessin}</h1>
            <span className="geo-case__fin">{EXPERIENCES[exp].titre}</span>
          </div>
          <div className="geo-case geo-case--echelle">
            <span className="geo-case__champ">Échelles · orientation</span>
            <span className="geo-case__ligne">
              <svg viewBox="-14 -20 28 36" className="geo-nord" aria-hidden="true">
                <g transform={exp === 3 ? "rotate(-30)" : undefined}>
                  <circle r={9} fill="none" stroke="currentColor" strokeWidth={1} />
                  <path d="M0 -15 L4.5 6 L0 2 Z" fill="currentColor" />
                  <path d="M0 -15 L-4.5 6 L0 2 Z" fill="#f6f4ec" stroke="currentColor" strokeWidth={0.8} />
                </g>
              </svg>
              <span>
                Échelles graphiques sur les dessins.
                <br />
                {vue.note}
              </span>
            </span>
          </div>
          <div className="geo-case geo-case--feuille">
            <span className="geo-case__champ">Feuille</span>
            <strong className="geo-feuille__num">{vue.feuille}</strong>
            <span className="geo-case__fin">{exp} / 3</span>
          </div>
          <nav className="geo-case geo-case--vues" aria-label="Vues (flèches gauche et droite)">
            <span className="geo-case__champ">Vues ← →</span>
            <ol>
              {VUES.map((v) => (
                <li key={v.n}>
                  <button type="button" aria-current={exp === v.n ? "true" : undefined} onClick={() => surExp(v.n)} title={EXPERIENCES[v.n].titre}>
                    <Triedre vue={v.n} />
                    <span>
                      {v.nom} <i>{v.axes}</i>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </footer>
      </div>
    </div>
  );
}
