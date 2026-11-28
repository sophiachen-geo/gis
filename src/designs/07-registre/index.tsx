/**
 * Direction 7 — « Hors registre ».
 * Une publication typographique : tout est caractère, la place d’un mot est sa
 * place sur le territoire, et le changement de système de référence est un
 * défaut de repérage entre deux encres.
 *
 * Les trois pages sont imposées sur UNE feuille (I en haut à gauche, II en haut
 * à droite, III en bas à droite) ; la fenêtre se déplace sur la feuille.
 */
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/archivo/wdth-italic.css";
import "./registre.css";
import { useEffect, useRef, type CSSProperties } from "react";
import type { DesignProps } from "../../core/design";
import { EXPERIENCES, MODULE, type NumExperience } from "../../core/content";
import { ATTRIBUTION } from "../../core/geo";
import { useMouvementReduit, useTaille } from "../../core/hooks";
import { Exp1 } from "./Exp1";
import { Exp2 } from "./Exp2";
import { Exp3 } from "./Exp3";

/** Position de chaque page sur la feuille (colonne, rangée). */
const IMPOSITION: Record<NumExperience, { col: number; rang: number }> = { 1: { col: 0, rang: 0 }, 2: { col: 1, rang: 0 }, 3: { col: 1, rang: 1 } };
const ROMAIN: Record<NumExperience, string> = { 1: "I", 2: "II", 3: "III" };
const PAGES: NumExperience[] = [1, 2, 3];

export default function Registre({ exp, surExp }: DesignProps) {
  const reduit = useMouvementReduit();
  const [ref, { largeur }] = useTaille<HTMLDivElement>();
  const u = largeur / 100;
  const pos = IMPOSITION[exp];
  // quand on se déplace au clavier depuis le plan, le focus suit la page courante
  const suivreFocus = useRef(false);
  const plan = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!suivreFocus.current) return;
    suivreFocus.current = false;
    plan.current?.querySelector<HTMLButtonElement>('button[aria-current="page"]')?.focus();
  }, [exp]);

  // Les flèches déplacent la fenêtre sur la feuille, sauf quand un contrôle a le focus.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const cible = e.target as Element | null;
      const dansPlan = !!cible?.closest?.(".d-registre__plan");
      if (!dansPlan && cible?.closest?.("button, a, input, select, textarea, [data-clavier]")) return;
      const d = e.key === "ArrowRight" ? [1, 0] : e.key === "ArrowLeft" ? [-1, 0] : e.key === "ArrowDown" ? [0, 1] : e.key === "ArrowUp" ? [0, -1] : null;
      if (!d) return;
      const voisine = PAGES.find((p) => IMPOSITION[p].col === pos.col + d[0] && IMPOSITION[p].rang === pos.rang + d[1]);
      if (voisine) { e.preventDefault(); suivreFocus.current = dansPlan; surExp(voisine); }
      else if (dansPlan) e.preventDefault();
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [pos.col, pos.rang, surExp]);

  return (
    <div className="d-registre" ref={ref} data-reduit={reduit ? "" : undefined} style={{ "--u": `${u || 14.4}px` } as CSSProperties}>
      <nav className="d-registre__plan" aria-label="Plan de la feuille : trois pages ; les flèches déplacent la fenêtre" ref={plan}>
        <div className="d-registre__plan-grille">
          {[0, 1].map((rang) =>
            [0, 1].map((col) => {
              const p = PAGES.find((q) => IMPOSITION[q].col === col && IMPOSITION[q].rang === rang);
              return p ? (
                <button key={`${col}${rang}`} type="button" aria-current={p === exp ? "page" : undefined} aria-label={`Page ${ROMAIN[p]} — ${EXPERIENCES[p].titre}`} onClick={() => surExp(p)}>
                  {ROMAIN[p]}
                </button>
              ) : (
                <span key={`${col}${rang}`} aria-hidden="true">
                  ·
                </span>
              );
            }),
          )}
        </div>
        <p className="d-registre__folio">
          feuillet {ROMAIN[exp]} / III
        </p>
      </nav>
      <div className="d-registre__fenetre">
      <div className="d-registre__feuille" style={{ transform: `translate(${-pos.col * 100}cqw, ${-pos.rang * 100}cqh)` }}>
        <section className="d-registre__page" data-p="1" inert={exp !== 1} aria-label={`Page I — ${EXPERIENCES[1].titre}`}>
          {u > 0 && <Exp1 u={u} actif={exp === 1} reduit={reduit} />}
        </section>
        <section className="d-registre__page" data-p="2" inert={exp !== 2} aria-label={`Page II — ${EXPERIENCES[2].titre}`}>
          {u > 0 && <Exp2 u={u} actif={exp === 2} reduit={reduit} />}
        </section>
        <section className="d-registre__page" data-p="3" inert={exp !== 3} aria-label={`Page III — ${EXPERIENCES[3].titre}`}>
          {u > 0 && <Exp3 u={u} actif={exp === 3} reduit={reduit} />}
        </section>
        {/* le quatrième quart de la feuille : l’ours */}
        <div className="d-registre__page d-registre__ours" data-p="0" aria-hidden="true">
          <p className="d-registre__ours-titre">{MODULE.titre}</p>
          <p>{MODULE.sousTitre}</p>
          <p>
            {MODULE.avertissement} {ATTRIBUTION}
          </p>
        </div>
      </div>
      </div>

    </div>
  );
}
