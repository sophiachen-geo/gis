/** Petits outils d'interaction partagés (aucun style). */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent, type KeyboardEvent as RKeyboardEvent, type RefObject } from "react";
import { COUCHES, type CoucheId } from "../contenu/content";

/** Taille (px CSS) d'un élément, suivie par ResizeObserver. */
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
 * Glisser-déposer au pointeur (souris, doigt, stylet) avec capture.
 * `surDeplacement` reçoit la position client et le déplacement depuis le début.
 * Penser à `touch-action: none` sur l'élément et à un équivalent clavier.
 */
export function useGlisser(
  surDeplacement: (p: { x: number; y: number; dx: number; dy: number; e: RPointerEvent }) => void,
  options: { surDebut?: (e: RPointerEvent) => void; surFin?: (e: RPointerEvent) => void } = {},
): Glisser & { actif: boolean } {
  const depart = useRef<{ x: number; y: number } | null>(null);
  const [actif, setActif] = useState(false);
  const cb = useRef(surDeplacement);
  cb.current = surDeplacement;
  const opt = useRef(options);
  opt.current = options;
  return {
    actif,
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
  };
}

/** Déplacement (dx, dy) demandé par les flèches du clavier ; Maj = ×10. Renvoie null pour les autres touches. */
export function pasClavier(e: RKeyboardEvent | KeyboardEvent, pas = 1): { dx: number; dy: number } | null {
  const k = e.shiftKey ? pas * 10 : pas;
  switch (e.key) {
    case "ArrowLeft": return { dx: -k, dy: 0 };
    case "ArrowRight": return { dx: k, dy: 0 };
    case "ArrowUp": return { dx: 0, dy: -k };
    case "ArrowDown": return { dx: 0, dy: k };
    default: return null;
  }
}

/** Vrai si l'utilisateur demande moins d'animation. */
export function useMouvementReduit(): boolean {
  const [r, setR] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    const f = () => setR(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

/** Valeur animée vers une cible (interpolation exponentielle, désactivée si mouvement réduit). */
export function useAnime(cible: number, raideur = 0.18): number {
  const reduit = useMouvementReduit();
  const [v, setV] = useState(cible);
  const ref = useRef(cible);
  useEffect(() => {
    if (reduit) { ref.current = cible; setV(cible); return; }
    let raf = 0;
    const pas = () => {
      const d = cible - ref.current;
      if (Math.abs(d) < 0.0005) { ref.current = cible; setV(cible); return; }
      ref.current += d * raideur;
      setV(ref.current);
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [cible, raideur, reduit]);
  return v;
}

export interface EtatCouche {
  visible: boolean;
  /** 0 – 1 */
  opacite: number;
}
/** État des cinq couches : visibilité, opacité, ordre d'affichage (du bas vers le haut). */
export function useCouches(initial?: Partial<Record<CoucheId, boolean>>) {
  const [etat, setEtat] = useState<Record<CoucheId, EtatCouche>>(() =>
    Object.fromEntries(COUCHES.map((c) => [c.id, { visible: initial?.[c.id] ?? true, opacite: 1 }])) as Record<CoucheId, EtatCouche>,
  );
  const [ordre, setOrdre] = useState<CoucheId[]>(() => COUCHES.map((c) => c.id));
  const basculer = useCallback((id: CoucheId) => setEtat((e) => ({ ...e, [id]: { ...e[id], visible: !e[id].visible } })), []);
  const definir = useCallback((id: CoucheId, visible: boolean) => setEtat((e) => ({ ...e, [id]: { ...e[id], visible } })), []);
  const opacite = useCallback((id: CoucheId, o: number) => setEtat((e) => ({ ...e, [id]: { ...e[id], opacite: Math.max(0, Math.min(1, o)) } })), []);
  /** Déplace une couche d'un cran : +1 vers le haut de la pile, −1 vers le bas. */
  const deplacer = useCallback((id: CoucheId, sens: 1 | -1) => setOrdre((o) => {
    const i = o.indexOf(id), j = i + sens;
    if (j < 0 || j >= o.length) return o;
    const n = o.slice();
    [n[i], n[j]] = [n[j], n[i]];
    return n;
  }), []);
  const tout = useCallback((visible: boolean) => setEtat((e) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, { ...v, visible }])) as Record<CoucheId, EtatCouche>), []);
  return { etat, ordre, basculer, definir, opacite, deplacer, tout };
}
