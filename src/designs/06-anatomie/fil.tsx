/**
 * Le fil : relie, d'une colonne à l'autre, les éléments qui représentent la même
 * chose (une ligne de texte, une cellule de table, un symbole de carte).
 *
 * Chaque élément lié porte `data-fil="<clé>"`. Le survol ou le focus rend la clé
 * active ; un calque SVG trace alors le fil entre les éléments de même clé, dans
 * l'ordre des colonnes (`data-col`). À défaut de survol, la clé « épinglée »
 * (dernière action) reste tracée : le lien se lit sans rien toucher.
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

export type Nature = "D" | "T" | "G" | "S";
export type Ancre = "ligne" | "colonne" | "centre";

interface Ctx {
  actif: string | null;
  /** Clé survolée ou atteinte au clavier (prioritaire sur la clé épinglée). */
  survol: string | null;
  survoler: (c: string | null) => void;
  epingler: (c: string | null) => void;
}
const FilCtx = createContext<Ctx>({ actif: null, survol: null, survoler: () => {}, epingler: () => {} });

export function FilProvider({ children }: { children: ReactNode }) {
  const [survol, setSurvol] = useState<string | null>(null);
  const [epingle, setEpingle] = useState<string | null>(null);
  const v = useMemo(() => ({ actif: survol ?? epingle, survol, survoler: setSurvol, epingler: setEpingle }), [survol, epingle]);
  return <FilCtx.Provider value={v}>{children}</FilCtx.Provider>;
}

export function useFil() {
  const { actif, survoler, epingler } = useContext(FilCtx);
  /** Attributs à étaler sur un élément pour le lier à une clé. */
  const lier = useCallback(
    (cle: string, o: { ancre?: Ancre; nature?: Nature; xy?: [number, number] } = {}) => ({
      "data-fil": cle,
      "data-fil-ancre": o.ancre ?? "ligne",
      "data-fil-nature": o.nature,
      "data-fil-xy": o.xy ? `${o.xy[0].toFixed(1)},${o.xy[1].toFixed(1)}` : undefined,
      "data-fil-on": actif === cle ? "" : undefined,
      onPointerEnter: () => survoler(cle),
      onPointerLeave: () => survoler(null),
      onFocus: () => survoler(cle),
      onBlur: () => survoler(null),
    }),
    [actif, survoler],
  );
  /** Pour un élément qui répond à toute une famille de clés (ex. la ligne d'une couche pour toutes ses entités). */
  const lierPrefixe = useCallback(
    (prefixe: string, nature?: Nature) => ({
      "data-fil-prefixe": prefixe,
      "data-fil-ancre": "ligne" as Ancre,
      "data-fil-nature": nature,
      "data-fil-on": actif?.startsWith(prefixe) ? "" : undefined,
    }),
    [actif],
  );
  return { actif, lier, lierPrefixe, epingler, survoler };
}

interface Boite {
  col: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  ancre: Ancre;
  nature: string | null;
  point: [number, number] | null;
}
interface Trace {
  d: string;
  bouts: [number, number][];
  nature: string | null;
}

/** Calque du fil. `racine` : l'élément `.d-anatomie` ; `corps` : le sous-arbre observé. */
export function Fil({ racine, corps }: { racine: RefObject<HTMLDivElement | null>; corps: RefObject<HTMLDivElement | null> }) {
  const { actif, survol, survoler } = useContext(FilCtx);
  const [trace, setTrace] = useState<Trace | null>(null);
  const dernier = useRef("");

  const calculer = useCallback(() => {
    const el = racine.current;
    const poser = (t: Trace | null) => {
      const sig = t ? t.d + t.nature : "";
      if (sig !== dernier.current) {
        dernier.current = sig;
        setTrace(t);
      }
    };
    // Un élément survolé a pu disparaître sans émettre « pointerleave » (changement d'expérience,
    // clé retirée) : on rend alors la main à la clé épinglée.
    if (el && survol && !el.querySelector(`[data-fil="${CSS.escape(survol)}"]`)) {
      survoler(null);
      return;
    }
    if (!el || !actif || el.clientWidth <= 1180) return poser(null);
    const r0 = el.getBoundingClientRect();
    const candidats: Element[] = Array.from(el.querySelectorAll(`[data-fil="${CSS.escape(actif)}"]`));
    el.querySelectorAll("[data-fil-prefixe]").forEach((e) => {
      if (actif.startsWith(e.getAttribute("data-fil-prefixe")!)) candidats.push(e);
    });
    const groupes = new Map<number, Boite>();
    for (const e of candidats) {
      const colEl = e.closest("[data-col]");
      if (!colEl) continue;
      const col = Number(colEl.getAttribute("data-col"));
      const r = e.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      // Élément sorti de la zone visible d'un tableau défilant : on ne le relie pas.
      const def = e.closest(".an-defile");
      if (def) {
        const rd = def.getBoundingClientRect();
        if (r.bottom < rd.top + 4 || r.top > rd.bottom - 4) continue;
      }
      let point: [number, number] | null = null;
      const xy = e.getAttribute("data-fil-xy");
      const svg = (e as SVGElement).ownerSVGElement;
      if (xy && svg) {
        const rs = svg.getBoundingClientRect();
        const [px, py] = xy.split(",").map(Number);
        point = [rs.left + px - r0.left, rs.top + py - r0.top];
      }
      const b: Boite = {
        col,
        x0: r.left - r0.left,
        y0: r.top - r0.top,
        x1: r.right - r0.left,
        y1: r.bottom - r0.top,
        ancre: (e.getAttribute("data-fil-ancre") as Ancre) ?? "ligne",
        nature: e.getAttribute("data-fil-nature"),
        point,
      };
      const g = groupes.get(col);
      if (!g) groupes.set(col, b);
      else {
        g.x0 = Math.min(g.x0, b.x0);
        g.y0 = Math.min(g.y0, b.y0);
        g.x1 = Math.max(g.x1, b.x1);
        g.y1 = Math.max(g.y1, b.y1);
        g.point = g.point ?? b.point;
        g.nature = g.nature ?? b.nature;
      }
    }
    const arrets = [...groupes.values()].sort((a, b) => a.col - b.col);
    if (arrets.length < 2) return poser(null);
    const g = Math.max(8, Math.min(15, el.clientWidth * 0.008));
    const f = (n: number) => n.toFixed(1);
    const cx = (b: Boite) => (b.point ? b.point[0] : (b.x0 + b.x1) / 2);
    const cy = (b: Boite) => (b.point ? b.point[1] : (b.y0 + b.y1) / 2);
    let d = "";
    const bouts: [number, number][] = [];
    for (let i = 0; i < arrets.length - 1; i++) {
      const a = arrets[i], b = arrets[i + 1];
      // sortie de a
      const versSud = a.ancre === "colonne";
      const sx = a.ancre === "ligne" ? a.x1 : cx(a);
      const sy = versSud ? a.y1 : cy(a);
      // entrée de b
      const parNord = b.ancre === "colonne";
      const ex = b.ancre === "ligne" ? b.x0 : cx(b);
      const ey = parNord ? b.y0 : cy(b);
      bouts.push([sx, sy], [ex, ey]);
      if (!versSud && !parNord) d += `M${f(sx)} ${f(sy)}H${f(sx + g)}V${f(ey)}H${f(ex)}`;
      else if (!versSud && parNord) d += `M${f(sx)} ${f(sy)}H${f(sx + g)}V${f(ey - g)}H${f(ex)}V${f(ey)}`;
      else if (versSud && b.ancre === "centre") d += `M${f(sx)} ${f(sy)}V${f(sy + g)}H${f(ex)}V${f(ey)}`;
      else d += `M${f(sx)} ${f(sy)}V${f(sy + g)}H${f(ex - g)}V${f(ey)}H${f(ex)}`;
    }
    poser({ d, bouts, nature: arrets.find((a) => a.nature)?.nature ?? null });
  }, [actif, survol, survoler, racine]);

  useLayoutEffect(() => {
    calculer();
  });

  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    let raf = 0;
    const plusTard = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(calculer);
    };
    const ro = new ResizeObserver(plusTard);
    ro.observe(el);
    const mo = new MutationObserver(plusTard);
    if (corps.current) mo.observe(corps.current, { subtree: true, childList: true, attributes: true, characterData: true });
    el.addEventListener("scroll", plusTard, true);
    document.fonts?.ready.then(plusTard).catch(() => {});
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("scroll", plusTard, true);
    };
  }, [calculer, racine, corps]);

  return (
    <svg className="an-fil" aria-hidden="true" data-n={trace?.nature ?? undefined}>
      {trace && (
        <>
          <path className="an-fil__halo" d={trace.d} />
          <path className="an-fil__trait" d={trace.d} />
          {trace.bouts.map(([x, y], i) => (
            <rect key={i} className="an-fil__bout" x={x - 3} y={y - 3} width={6} height={6} />
          ))}
        </>
      )}
    </svg>
  );
}
