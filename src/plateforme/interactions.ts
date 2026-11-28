/** Outils d’interaction génériques (aucun style, aucun contenu). */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent, type KeyboardEvent as RKeyboardEvent, type RefObject } from "react";

/** Taille (px CSS) d’un élément, suivie par ResizeObserver. */
export function useTaille<T extends Element>(): [RefObject<T | null>, { largeur: number; hauteur: number }] {
  const ref = useRef<T | null>(null);
  const [t, setT] = useState({ largeur: 0, hauteur: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const maj = () => {
      const r = el.getBoundingClientRect();
      setT((p) => (Math.abs(p.largeur - r.width) < 0.5 && Math.abs(p.hauteur - r.height) < 0.5 ? p : { largeur: r.width, hauteur: r.height }));
    };
    maj();
    const ro = new ResizeObserver(maj);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, t];
}

export interface Glisser {
  onPointerDown: (e: RPointerEvent) => void;
  onPointerMove: (e: RPointerEvent) => void;
  onPointerUp: (e: RPointerEvent) => void;
  onPointerCancel: (e: RPointerEvent) => void;
}
/**
 * Glisser-déposer au pointeur (souris, doigt, stylet) avec capture. Mettre `touch-action: none`
 * sur l’élément et prévoir un équivalent clavier (pasClavier).
 * Ne pas étaler l’objet renvoyé tel quel sur un élément : il contient `actif`.
 */
export function useGlisser(
  surDeplacement: (p: { x: number; y: number; dx: number; dy: number; e: RPointerEvent }) => void,
  options: { surDebut?: (e: RPointerEvent) => void; surFin?: (e: RPointerEvent) => void } = {},
): { gestes: Glisser; actif: boolean } {
  const depart = useRef<{ x: number; y: number } | null>(null);
  const [actif, setActif] = useState(false);
  const cb = useRef(surDeplacement);
  cb.current = surDeplacement;
  const opt = useRef(options);
  opt.current = options;
  return {
    actif,
    gestes: {
      onPointerDown: (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
        depart.current = { x: e.clientX, y: e.clientY };
        setActif(true);
        opt.current.surDebut?.(e);
        cb.current({ x: e.clientX, y: e.clientY, dx: 0, dy: 0, e });
      },
      onPointerMove: (e) => {
        if (!depart.current) return;
        cb.current({ x: e.clientX, y: e.clientY, dx: e.clientX - depart.current.x, dy: e.clientY - depart.current.y, e });
      },
      onPointerUp: (e) => {
        if (!depart.current) return;
        depart.current = null;
        setActif(false);
        opt.current.surFin?.(e);
      },
      onPointerCancel: (e) => {
        depart.current = null;
        setActif(false);
        opt.current.surFin?.(e);
      },
    },
  };
}

/** Déplacement demandé par les flèches du clavier ; Maj = ×10. Null pour les autres touches. */
export function pasClavier(e: RKeyboardEvent | KeyboardEvent, pas = 1): { dx: number; dy: number } | null {
  const k = e.shiftKey ? pas * 10 : pas;
  switch (e.key) {
    case "ArrowLeft": return { dx: -k, dy: 0 };
    case "ArrowRight": return { dx: k, dy: 0 };
    case "ArrowUp": return { dx: 0, dy: k };
    case "ArrowDown": return { dx: 0, dy: -k };
    default: return null;
  }
}

/** Vrai si l’utilisateur demande moins d’animation. */
export function useMouvementReduit(): boolean {
  const [r, setR] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setR(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return r;
}

/**
 * Corps des étiquettes dessinées dans une figure SVG, selon sa largeur et le mode.
 * Exploration : 13,5 à 17 px. Présentation : 17 à 30 px (projection : rien sous 16 px à 1920).
 */
export function corps(largeur: number, mode: "exploration" | "presentation"): number {
  return mode === "presentation" ? Math.max(17, Math.min(30, largeur * 0.0135)) : Math.max(13.5, Math.min(17, largeur * 0.0155));
}
