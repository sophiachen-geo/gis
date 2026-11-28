/**
 * Direction 1 — « Planche ». Chaque expérience est une planche d’atlas topographique :
 * le filet d’encadrement gradué, la légende, l’échelle et les notes de marge sont l’interface.
 */
import "@fontsource-variable/bodoni-moda/opsz.css";
import "@fontsource-variable/bodoni-moda/opsz-italic.css";
import "@fontsource-variable/libre-franklin/index.css";
import "@fontsource-variable/libre-franklin/wght-italic.css";
import "./atlas.css";
import { useEffect, useMemo, type CSSProperties } from "react";
import type { DesignProps } from "../../core/design";
import type { NumExperience } from "../../core/content";
import { useTaille } from "../../core/hooks";
import { AtlasCtx } from "./commun";
import { Exp1 } from "./Exp1";
import { Exp2 } from "./Exp2";
import { Exp3 } from "./Exp3";

export default function Atlas({ exp, surExp }: DesignProps) {
  const [ref, t] = useTaille<HTMLDivElement>();
  const etroit = t.largeur > 0 && (t.largeur < 1180 || t.hauteur < 640);
  // Corps de base : 13 px à 1440 × 900, ≈ 16,5 px à 1920 × 1080 (le texte de lecture vaut 1,385 u).
  const u = etroit ? Math.min(14.5, Math.max(13, t.largeur * 0.018)) : Math.min(17.4, Math.max(13, Math.min(t.largeur * 0.00906, t.hauteur * 0.0155)));
  const ctx = useMemo(() => ({ u, etroit, exp, surExp }), [u, etroit, exp, surExp]);

  // ← / → tournent les planches, sauf quand un contrôle a le focus.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const c = e.target as HTMLElement | null;
      if (c && c.closest("button, a, input, select, textarea, [tabindex]") && !c.closest(".at-assemblage")) return;
      const n = exp + (e.key === "ArrowRight" ? 1 : -1);
      if (n < 1 || n > 3) return;
      e.preventDefault();
      surExp(n as NumExperience);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [exp, surExp]);

  return (
    <div ref={ref} className={"d-atlas" + (etroit ? " d-atlas--etroit" : "")} style={{ "--u": `${u}px` } as CSSProperties}>
      <AtlasCtx.Provider value={ctx}>{t.largeur > 0 && (exp === 1 ? <Exp1 /> : exp === 2 ? <Exp2 /> : <Exp3 />)}</AtlasCtx.Provider>
    </div>
  );
}
