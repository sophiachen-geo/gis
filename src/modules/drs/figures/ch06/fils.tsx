/**
 * Lignes de rappel (pl-rappel) entre les vues d’une même entité : fiche (texte), table et
 * géométrie. Chaque élément à relier s’enregistre sous une clé (`ancre(cle)`) ; le calque
 * mesure les éléments et trace, pour chaque paire active, une ligne tiretée coudée.
 */
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";

export function useAncres() {
  const carte = useRef(new Map<string, Element>());
  const fonctions = useRef(new Map<string, (el: Element | null) => void>());
  const ancre = useCallback((cle: string) => {
    let f = fonctions.current.get(cle);
    if (!f) {
      f = (el: Element | null) => {
        if (el) carte.current.set(cle, el);
        else carte.current.delete(cle);
      };
      fonctions.current.set(cle, f);
    }
    return f;
  }, []);
  return { carte, ancre };
}

interface Trace {
  d: string;
  bouts: [number, number][];
}

/** Paire à relier ; « dessous » : partir sous un mot (jeton de texte) et longer la ligne de texte, sans la barrer. */
export type Paire = [string, string] | [string, string, "dessous"];

function relier(a: DOMRect, b: DOMRect, o: DOMRect, mode?: "dessous"): Trace {
  const A = { g: a.left - o.left, d: a.right - o.left, h: a.top - o.top, b: a.bottom - o.top };
  const B = { g: b.left - o.left, d: b.right - o.left, h: b.top - o.top, b: b.bottom - o.top };
  const chevH = Math.min(A.d, B.d) - Math.max(A.g, B.g);
  if (mode === "dessous" && chevH <= 8 && A.d <= B.g) {
    const x1 = (A.g + A.d) / 2, y1 = A.b + 1.5, y2 = (B.h + B.b) / 2, mx = B.g - 14;
    return { d: `M${x1} ${y1}H${mx}V${y2}H${B.g}`, bouts: [[x1, y1], [B.g, y2]] };
  }
  if (chevH > 8) {
    // l’un au-dessus de l’autre : trait vertical dans la zone commune
    // vers la droite de la zone commune : on évite de barrer les titres alignés à gauche
    const x = Math.min(A.d, B.d) - Math.min(16, chevH / 2);
    const [y1, y2] = A.b <= B.h ? [A.b, B.h] : B.b <= A.h ? [A.h, B.b] : [(A.h + A.b) / 2, (B.h + B.b) / 2];
    return { d: `M${x} ${y1}V${y2}`, bouts: [[x, y1], [x, y2]] };
  }
  const aGauche = A.d <= B.g;
  const x1 = aGauche ? A.d : A.g, x2 = aGauche ? B.g : B.d;
  const y1 = (A.h + A.b) / 2, y2 = (B.h + B.b) / 2;
  const mx = (x1 + x2) / 2;
  return { d: `M${x1} ${y1}H${mx}V${y2}H${x2}`, bouts: [[x1, y1], [x2, y2]] };
}

/**
 * Calque des lignes de rappel, à placer en dernier enfant d’une racine `position: relative`.
 * Il mesure par rapport à son propre parent : la référence de la racine n’est pas encore
 * attachée quand les effets de ses enfants s’exécutent.
 */
export function Fils({ carte, paires, version }: { carte: RefObject<Map<string, Element>>; paires: Paire[]; version?: unknown }) {
  const [traces, setTraces] = useState<Trace[]>([]);
  const svg = useRef<SVGSVGElement>(null);
  const cle = JSON.stringify(paires);
  const mesurer = useCallback(() => {
    const r = svg.current?.parentElement;
    if (!r) return;
    const o = r.getBoundingClientRect();
    const t: Trace[] = [];
    for (const [a, b, mode] of JSON.parse(cle) as Paire[]) {
      const ea = carte.current?.get(a), eb = carte.current?.get(b);
      if (!ea || !eb || !ea.isConnected || !eb.isConnected) continue;
      const ra = ea.getBoundingClientRect(), rb = eb.getBoundingClientRect();
      if ((ra.width === 0 && ra.height === 0) || (rb.width === 0 && rb.height === 0)) continue;
      t.push(relier(ra, rb, o, mode));
    }
    setTraces((avant) => (JSON.stringify(avant) === JSON.stringify(t) ? avant : t));
  }, [cle, carte]);
  const rafRef = useRef(0);
  useLayoutEffect(() => {
    mesurer();
    rafRef.current = requestAnimationFrame(mesurer);
    return () => cancelAnimationFrame(rafRef.current);
  }, [mesurer, version]);
  useLayoutEffect(() => {
    const r = svg.current?.parentElement;
    if (!r) return;
    let raf = 0;
    const planifier = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(mesurer);
    };
    const ro = new ResizeObserver(planifier);
    ro.observe(r);
    r.addEventListener("scroll", planifier, true);
    window.addEventListener("resize", planifier);
    return () => {
      ro.disconnect();
      r.removeEventListener("scroll", planifier, true);
      window.removeEventListener("resize", planifier);
      cancelAnimationFrame(raf);
    };
  }, [mesurer]);
  return (
    <svg className="ch06-fils" aria-hidden="true" ref={svg}>
      {traces.map((t, i) => (
        <g key={i}>
          <path d={t.d} className="pl-rappel" />
          {t.bouts.map(([x, y], j) => (
            <rect key={j} x={x - 2.5} y={y - 2.5} width={5} height={5} className="pl-plein" />
          ))}
        </g>
      ))}
    </svg>
  );
}
