/**
 * Le fil : relie, d'une colonne à l'autre, les éléments qui représentent la même
 * chose (une ligne de texte, une cellule de table, un symbole de carte).
 *
 * Chaque élément lié porte `data-fil="<clé>"`. Le survol ou le focus rend la clé
 * active ; un calque SVG trace alors le fil entre les éléments de même clé, dans
 * l'ordre des colonnes (`data-col`). À défaut de survol, la clé « épinglée »
 * (dernière action) reste tracée : le lien se lit sans rien toucher.
 *
 * Le fil descend aussi vers la chaîne de rendu : un étage (`data-fil-etage`) est relié
 * à l'élément de l'interface qui porte son information — à gauche (la source), à droite
 * (le symbole sur le canevas) ou en bas (la barre d'état). Il longe alors les filets.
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
    (cle: string, o: { ancre?: Ancre; nature?: Nature; xy?: [number, number]; sortie?: "bas" | "droite" } = {}) => ({
      "data-fil": cle,
      "data-fil-ancre": o.ancre ?? "ligne",
      "data-fil-nature": o.nature,
      "data-fil-xy": o.xy ? `${o.xy[0].toFixed(1)},${o.xy[1].toFixed(1)}` : undefined,
      "data-fil-sortie": o.sortie,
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
  /** Bord bas du canevas qui contient le point (pour contourner les étiquettes). */
  bas: number | null;
  /** Bord droit du canevas qui contient le point. */
  droite: number | null;
  /** Par où le fil quitte le symbole pour rejoindre la chaîne : par le bas (défaut) ou par la droite. */
  sortie: string | null;
}
interface Trace {
  d: string;
  /** Tronçons tracés en pointillé fin, sans réserve blanche : dans le canevas, le fil ne doit rien effacer. */
  rappel: string;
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
      const sig = t ? t.d + t.rappel + t.nature : "";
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
      let bas: number | null = null;
      let droite: number | null = null;
      const xy = e.getAttribute("data-fil-xy");
      const svg = (e as SVGElement).ownerSVGElement;
      if (xy && svg) {
        const rs = svg.getBoundingClientRect();
        const [px, py] = xy.split(",").map(Number);
        point = [rs.left + px - r0.left, rs.top + py - r0.top];
        bas = rs.bottom - r0.top;
        droite = rs.right - r0.left;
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
        bas,
        droite,
        sortie: e.getAttribute("data-fil-sortie"),
      };
      const g = groupes.get(col);
      if (!g) groupes.set(col, b);
      else {
        g.x0 = Math.min(g.x0, b.x0);
        g.y0 = Math.min(g.y0, b.y0);
        g.x1 = Math.max(g.x1, b.x1);
        g.y1 = Math.max(g.y1, b.y1);
        g.point = g.point ?? b.point;
        g.bas = g.bas ?? b.bas;
        g.droite = g.droite ?? b.droite;
        g.sortie = g.sortie ?? b.sortie;
        g.nature = g.nature ?? b.nature;
      }
    }
    const arrets = [...groupes.values()].sort((a, b) => a.col - b.col);
    const g = Math.max(8, Math.min(15, el.clientWidth * 0.008));
    const f = (n: number) => n.toFixed(1);
    const cx = (b: Boite) => (b.point ? b.point[0] : (b.x0 + b.x1) / 2);
    const cy = (b: Boite) => (b.point ? b.point[1] : (b.y0 + b.y1) / 2);
    let d = "", rappel = "";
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

    // ── la chaîne de rendu : chaque étage actif rejoint l'élément qui porte son information
    const chaine = el.querySelector(".an-chaine");
    if (chaine) {
      const rc = chaine.getBoundingClientRect();
      const yHaut = rc.top - r0.top, yBas = rc.bottom - r0.top;
      for (const e of candidats) {
        const sens = e.getAttribute("data-fil-etage");
        if (!sens) continue;
        const r = e.getBoundingClientRect();
        const tx = (r.left + r.right) / 2 - r0.left;
        if (sens === "bas") {
          // vers la barre d'état, juste dessous : le fil suit le filet qui les sépare
          const cible = candidats.find((c) => c.closest(".an-barre"));
          if (!cible) continue;
          const rb = cible.getBoundingClientRect();
          const bx = Math.min(rb.right - r0.left - 10, Math.max(rb.left - r0.left + 10, tx));
          d += `M${f(tx)} ${f(yBas - g)}V${f(yBas)}H${f(bx)}V${f(rb.top - r0.top + 3)}`;
          bouts.push([tx, yBas - g], [bx, rb.top - r0.top + 3]);
        } else if (sens === "gauche") {
          // depuis la source (la partie la plus à gauche qui porte la clé), par la marge gauche
          const a = arrets[0];
          if (!a || a.col > 1) continue;
          const ay = a.ancre === "colonne" ? a.y1 : (a.y0 + a.y1) / 2;
          const ax = a.ancre === "colonne" ? (a.x0 + a.x1) / 2 : a.x0;
          const colEl = el.querySelector(`[data-col="${a.col}"]`)!.getBoundingClientRect();
          const xg = Math.max(colEl.left - r0.left + 3.5, a.x0 - 7);
          d += a.ancre === "colonne" ? `M${f(ax)} ${f(ay)}V${f(yHaut)}H${f(tx)}` : `M${f(ax)} ${f(ay)}H${f(xg)}V${f(yHaut)}H${f(tx)}`;
          bouts.push([ax, ay], [tx, yHaut]);
        } else {
          // depuis le symbole sur le canevas : tout droit jusqu'au bord bas de la carte, puis par la marge droite
          const a = arrets[arrets.length - 1];
          if (!a || a.col !== 2) continue;
          const colEl = el.querySelector('[data-col="2"]')!.getBoundingClientRect();
          const xd = colEl.right - r0.left - 5;
          const sx = cx(a), sy = cy(a);
          // Dans le canevas : une ligne de rappel fine (vers le bas, ou vers la droite si le bas est occupé).
          if (a.sortie === "droite" && a.droite != null) {
            const bord = Math.min(a.droite, xd);
            rappel += `M${f(sx)} ${f(sy)}H${f(bord)}`;
            d += `M${f(bord)} ${f(sy)}H${f(xd)}V${f(yHaut)}H${f(tx)}`;
          } else {
            const bas = a.bas != null ? Math.min(a.bas, yHaut) : sy;
            if (bas > sy) rappel += `M${f(sx)} ${f(sy)}V${f(bas)}`;
            d += `M${f(sx)} ${f(bas)}H${f(xd)}V${f(yHaut)}H${f(tx)}`;
          }
          if (arrets.length < 2) bouts.push([sx, sy]);
          bouts.push([tx, yHaut]);
        }
      }
    }
    if (!d) return poser(null);
    poser({ d, rappel, bouts, nature: arrets.find((a) => a.nature)?.nature ?? candidats.map((c) => c.getAttribute("data-fil-nature")).find(Boolean) ?? null });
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
    // Les coordonnées sous le curseur changent sans cesse : elles ne déplacent rien.
    const vivant = (n: Node) => !!(n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest(".an-vivant");
    const mo = new MutationObserver((ms) => {
      if (!ms.every((m) => vivant(m.target))) plusTard();
    });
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
          {trace.rappel && <path className="an-fil__rappel" d={trace.rappel} />}
          {trace.bouts.map(([x, y], i) => (
            <rect key={i} className="an-fil__bout" x={x - 3} y={y - 3} width={6} height={6} />
          ))}
        </>
      )}
    </svg>
  );
}
