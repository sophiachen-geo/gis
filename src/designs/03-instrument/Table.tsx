/**
 * La table à tracer : un lit qui porte une FEUILLE (papier, dessin à l’encre), une règle
 * graduée en haut (abscisses), une à gauche (ordonnées), un chariot par règle. Les fils des
 * chariots se croisent sur la feuille : c’est l’aiguille. Une règle peut porter deux
 * graduations (gravure blanche et gravure jaune : une couleur par système de référence).
 *
 * Le métal est noir, la feuille est claire : c’est l’objet, pas un thème. Sur la feuille,
 * le second système ne se distingue jamais par la seule couleur : fil tireté, aiguille carrée.
 *
 * Tout est dessiné en pixels réels (pas de viewBox) : une graduation = une valeur vraie.
 */
import { useId, useRef, type KeyboardEvent as RKE, type PointerEvent as RPE, type ReactNode, type RefObject } from "react";
import { useTaille } from "../../core/hooks";
import { borne, type Pas } from "./outils";

export type Ton = "blanc" | "jaune";

export interface Echelle extends Pas {
  ton: Ton;
  titre: string;
  /** Titre abrégé quand la règle est courte. */
  court?: string;
  /** Mention rouge accolée au titre (« SYSTÈME ? »). */
  alerte?: string;
  /** Titre atténué (règle non montée). */
  sourd?: boolean;
  /** Valeur gravée à la coordonnée u du lit, et inverse. */
  de: (u: number) => number;
  vers: (v: number) => number;
  texte: (v: number) => string;
  /** Ne graduer que cet intervalle de valeurs. */
  domaine?: [number, number];
  /** Règle nue : aucun trait. */
  muette?: boolean;
  /** Étiquette abrégée, pour les tables étroites (téléphone). */
  texteCourt?: (v: number) => string;
}
export interface Curseur {
  /** Position, en coordonnée du lit. */
  u: number;
  /** Lecture gravée sur la plaquette du fil. */
  lecture: string;
  nom: string;
  valeurTexte: string;
  min: number;
  max: number;
  pas: number;
  grandPas?: number;
  /** Absent : chariot calé (non réglable). */
  surChange?: (u: number) => void;
}
export interface Rail {
  echelles: Echelle[];
  curseur?: Curseur;
  /** Index jaune : là où la seconde graduation lit la même valeur. */
  suiveur?: { u: number; lecture: string };
  /** La valeur est au-delà de la règle : flèche en bout de graduation jaune. */
  fuite?: { texte: string; sens: 1 | -1 };
}
export interface Geometrie {
  l: number;
  h: number;
  x: (u: number) => number;
  y: (u: number) => number;
  ux: (px: number) => number;
  uy: (px: number) => number;
}
export interface Lit {
  l: number;
  h: number;
  /** Épaisseur de la règle du haut, largeur de la règle de gauche. */
  ht: number;
  wl: number;
  /** Largeur d’une bande graduée de la règle de gauche (chiffres droits, jamais couchés). */
  bg: number;
  /** Table étroite : étiquettes abrégées. */
  compact: boolean;
}

const TITRE = 20, BANDE = 32;

/**
 * Mesure la table et en déduit la taille du lit pour des règles à n graduations.
 * `bandeGauche` : largeur (à l’échelle 1) d’une bande de la règle verticale, assez large
 * pour que ses chiffres se lisent droits depuis le fond d’une salle.
 */
export function useLit(e: number, nHaut: number, nGauche: number, bandeGauche = 96): [RefObject<HTMLDivElement | null>, Lit] {
  const [ref, t] = useTaille<HTMLDivElement>();
  const compact = t.largeur > 0 && t.largeur < 560;
  const ht = Math.round((TITRE + BANDE * nHaut) * e);
  const bg = Math.round((compact ? Math.min(bandeGauche, 58) : bandeGauche) * e);
  const wl = Math.round(TITRE * e) + bg * nGauche;
  return [ref, { l: Math.max(0, Math.floor(t.largeur) - wl - 1), h: Math.max(0, Math.floor(t.hauteur) - ht - 1), ht, wl, bg, compact }];
}

interface Props {
  refTable: RefObject<HTMLDivElement | null>;
  lit: Lit;
  e: number;
  axeX: [number, number];
  axeY: [number, number];
  haut: Rail;
  gauche: Rail;
  /** Seconde aiguille (second système), en coordonnées du lit ; `hors` : texte affiché si elle sort du lit. */
  second?: { ux: number; uy: number; hors: string } | null;
  /** Petites plaques accrochées aux aiguilles (« si NAD83 », « si NAD27 »). */
  marques?: { premier?: string; second?: string };
  /** Cote rouge entre les deux aiguilles. */
  cote?: string | null;
  /** Fils en pointillé : position non garantie. */
  pointille?: boolean;
  surLit?: (ux: number, uy: number) => void;
  /** Calque HTML sous le dessin (canevas du relief). */
  fond?: ReactNode;
  etiquette: string;
  children: (g: Geometrie) => ReactNode;
  /** Dessiné par-dessus les fils. */
  dessus?: (g: Geometrie) => ReactNode;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

export function Table(p: Props) {
  const { lit, e, haut, gauche } = p;
  const { l, h, ht, wl, bg } = lit;
  const svg = useRef<SVGSVGElement>(null);
  const refX = useRef<SVGGElement>(null);
  const refY = useRef<SVGGElement>(null);
  const actif = useRef<"x" | "y" | "lit" | null>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const pret = l > 60 && h > 60;
  const [x0, x1] = p.axeX, [y0, y1] = p.axeY;
  const g: Geometrie = {
    l,
    h,
    x: (u) => ((u - x0) / (x1 - x0)) * l,
    y: (u) => h - ((u - y0) / (y1 - y0)) * h,
    ux: (px) => x0 + (px / l) * (x1 - x0),
    uy: (py) => y0 + ((h - py) / h) * (y1 - y0),
  };

  const T = TITRE * e, B = BANDE * e, fs = 13 * e;
  /** Bord extérieur des bandes de la règle de gauche (à droite du bandeau de titre). */
  const Tg = wl - bg * gauche.echelles.length;
  const tMaj = 13 * e, tMoy = 9 * e, tMin = 5.5 * e;
  const cw = 46 * e;
  const cx = haut.curseur, cy = gauche.curseur;
  const nH = haut.echelles.length, nG = gauche.echelles.length;
  const large = (s: string) => s.length * fs * 0.62;

  // ── pointeur
  const appliquer = (mode: "x" | "y" | "lit", ev: RPE) => {
    const r = svg.current!.getBoundingClientRect();
    const px = ev.clientX - r.left - wl, py = ev.clientY - r.top - ht;
    if (mode === "x" && cx?.surChange) cx.surChange(borne(g.ux(px), cx.min, cx.max));
    else if (mode === "y" && cy?.surChange) cy.surChange(borne(g.uy(py), cy.min, cy.max));
    else if (mode === "lit" && p.surLit) p.surLit(g.ux(borne(px, 0, l)), g.uy(borne(py, 0, h)));
  };
  const prise = (mode: "x" | "y" | "lit") => ({
    onPointerDown: (ev: RPE) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      (ev.currentTarget as Element).setPointerCapture?.(ev.pointerId);
      actif.current = mode;
      appliquer(mode, ev);
      if (mode === "x") refX.current?.focus({ preventScroll: true });
      if (mode === "y") refY.current?.focus({ preventScroll: true });
      ev.preventDefault();
    },
    onPointerMove: (ev: RPE) => { if (actif.current === mode) appliquer(mode, ev); },
    onPointerUp: () => { actif.current = null; },
    onPointerCancel: () => { actif.current = null; },
  });
  const touche = (c: Curseur) => (ev: RKE) => {
    if (!c.surChange) return;
    const pas = ev.shiftKey ? c.pas * 10 : c.pas;
    const grand = c.grandPas ?? c.pas * 100;
    let v: number;
    switch (ev.key) {
      case "ArrowRight": case "ArrowUp": v = c.u + pas; break;
      case "ArrowLeft": case "ArrowDown": v = c.u - pas; break;
      case "PageUp": v = c.u + grand; break;
      case "PageDown": v = c.u - grand; break;
      case "Home": v = c.min; break;
      case "End": v = c.max; break;
      default: return;
    }
    ev.preventDefault();
    c.surChange(borne(v, c.min, c.max));
  };

  // ── graduations d’une règle
  function graduer(ech: Echelle, cote: "haut" | "gauche", i: number, n: number) {
    if (ech.muette) return { d: "", chiffres: null as ReactNode };
    const [a0, a1] = cote === "haut" ? p.axeX : p.axeY;
    let lo = Math.min(ech.de(a0), ech.de(a1)), hi = Math.max(ech.de(a0), ech.de(a1));
    if (ech.domaine) { lo = Math.max(lo, ech.domaine[0]); hi = Math.min(hi, ech.domaine[1]); }
    const eps = 1e-6;
    let k0 = Math.ceil(lo / ech.mineur - eps), k1 = Math.floor(hi / ech.mineur + eps);
    let saut = 1;
    if (k1 - k0 > 700) { saut = ech.parMajeur; k0 = Math.ceil(k0 / saut) * saut; }
    const exterieure = i === 0; // graduation côté extérieur (blanche) ; la jaune regarde le lit
    const base = n === 1 ? ht : T + B; // règle du haut
    let d = "";
    const chiffres: ReactNode[] = [];
    for (let k = k0; k <= k1; k += saut) {
      const v = k * ech.mineur;
      const maj = mod(k, ech.parMajeur) === 0;
      const len = maj ? tMaj : ech.parMoyen && mod(k, ech.parMoyen) === 0 ? tMoy : tMin;
      const u = ech.vers(v);
      if (cote === "haut") {
        const X = wl + g.x(u);
        if (X < wl - 0.5 || X > wl + l + 0.5) continue;
        d += exterieure ? `M${X.toFixed(1)} ${(base - len).toFixed(1)}V${base.toFixed(1)}` : `M${X.toFixed(1)} ${base.toFixed(1)}V${(base + len).toFixed(1)}`;
        if (maj) {
          const s = lit.compact && ech.texteCourt ? ech.texteCourt(v) : ech.texte(v), w = large(s);
          if (X - w / 2 > wl + 1 && X + w / 2 < wl + l - 1)
            chiffres.push(<text key={k} x={X} y={exterieure ? T + 14 * e : T + B + 27 * e} textAnchor="middle">{s}</text>);
        }
      } else {
        const Y = ht + g.y(u);
        if (Y < ht - 0.5 || Y > ht + h + 0.5) continue;
        // règle de gauche : l’arête commune aux deux bandes est à Tg + bg ; la bande intérieure regarde le lit
        const bx = n === 1 ? wl : Tg + bg;
        d += exterieure ? `M${(bx - len).toFixed(1)} ${Y.toFixed(1)}H${bx.toFixed(1)}` : `M${bx.toFixed(1)} ${Y.toFixed(1)}H${(bx + len).toFixed(1)}`;
        if (maj) {
          const s = lit.compact && ech.texteCourt ? ech.texteCourt(v) : ech.texte(v);
          if (Y > ht + fs * 0.55 && Y < ht + h - fs * 0.55)
            chiffres.push(
              exterieure
                ? <text key={k} x={bx - tMaj - 5 * e} y={Y + fs * 0.36} textAnchor="end">{s}</text>
                : <text key={k} x={bx + tMaj + 5 * e} y={Y + fs * 0.36} textAnchor="start">{s}</text>,
            );
        }
      }
    }
    return { d, chiffres };
  }

  const titreDe = (ech: Echelle, place: number) => {
    const plein = ech.titre + (ech.alerte ? ` · ${ech.alerte}` : "");
    return ech.court && plein.length * fs * 0.78 > place ? ech.court : ech.titre;
  };

  // ── positions à l’écran (repère du lit)
  const X = cx ? g.x(cx.u) : null, Y = cy ? g.y(cy.u) : null;
  const s2 = p.second ? { x: g.x(p.second.ux), y: g.y(p.second.uy) } : null;
  const s2Dedans = !!s2 && s2.x >= 0 && s2.x <= l && s2.y >= 0 && s2.y <= h;
  const hp = fs + 9 * e;
  const plaquette = (x: number, y: number, s: string, ton: Ton | "rouge", ancre: "debut" | "fin" | "milieu", cle: string) => {
    if (!s) return null;
    const w = large(s) + 12 * e;
    const xr = ancre === "debut" ? x : ancre === "fin" ? x - w : x - w / 2;
    const xc = borne(xr, 1, Math.max(1, l - w - 1)), yc = borne(y, 1, Math.max(1, h - hp - 1));
    return (
      <g key={cle} className={`i-plaquette i-plaquette--${ton}`}>
        <rect x={xc} y={yc} width={w} height={hp} />
        <text x={xc + w / 2} y={yc + hp / 2 + fs * 0.36} textAnchor="middle" fontSize={fs}>{s}</text>
      </g>
    );
  };

  // fils, aiguilles, plaquettes
  const fils: ReactNode[] = [];
  if (pret) {
    const pt = p.pointille ? " i-fil--pointille" : "";
    if (s2 && s2Dedans) {
      fils.push(<path key="j" className="i-fil i-fil--jaune" d={`M${s2.x.toFixed(1)} 0V${h}M0 ${s2.y.toFixed(1)}H${l}`} />);
    }
    if (X != null) fils.push(<line key="bx" className={"i-fil i-fil--blanc" + pt} x1={X} x2={X} y1={0} y2={h} />);
    if (Y != null) fils.push(<line key="by" className={"i-fil i-fil--blanc" + pt} x1={0} x2={l} y1={Y} y2={Y} />);
    if (X != null && Y != null && s2) {
      // cote rouge entre les deux aiguilles (ou vers le bord si la jaune est hors du lit)
      let ex = s2.x, ey = s2.y;
      if (!s2Dedans) {
        const dx = s2.x - X, dy = s2.y - Y, m = 20 * e;
        const tx = dx > 0 ? (l - m - X) / dx : dx < 0 ? (m - X) / dx : Infinity;
        const ty = dy > 0 ? (h - m - Y) / dy : dy < 0 ? (m - Y) / dy : Infinity;
        const t = Math.max(0, Math.min(tx, ty));
        ex = X + t * dx; ey = Y + t * dy;
        const a = (Math.atan2(dy, dx) * 180) / Math.PI;
        fils.push(<path key="fl" className="i-fleche" transform={`translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${a.toFixed(1)})`} d={`M${11 * e} 0L${-5 * e} ${-7 * e}V${7 * e}Z`} />);
        fils.push(plaquette(ex > l / 2 ? ex - 12 * e : ex + 12 * e, ey > h / 2 ? ey - hp - 12 * e : ey + 12 * e, p.second!.hors, "jaune", ex > l / 2 ? "fin" : "debut", "hors"));
      }
      fils.push(<line key="cote" className="i-cote" x1={X} y1={Y} x2={ex} y2={ey} />);
      if (p.cote && s2Dedans) {
        const mx = (X + ex) / 2, my = (Y + ey) / 2, d = Math.hypot(ex - X, ey - Y);
        const couche = Math.abs(ex - X) > Math.abs(ey - Y) * 1.5; // aiguilles côte à côte : la cote se pose au-dessus
        fils.push(
          couche
            ? plaquette(mx, my - hp - 13 * e, p.cote, "rouge", "milieu", "cote-t")
            : d > 44 * e
              ? plaquette(mx + 10 * e, my - hp / 2, p.cote, "rouge", "debut", "cote-t")
              : plaquette(Math.max(X, ex) + 16 * e, Math.min(Y, ey) - hp - 14 * e, p.cote, "rouge", "debut", "cote-t"),
        );
      }
    }
    // aiguille ronde : premier système ; aiguille carrée : second système (jamais la seule couleur)
    if (s2 && s2Dedans) fils.push(<g key="aj" className="i-aiguille i-aiguille--jaune"><rect x={s2.x - 7 * e} y={s2.y - 7 * e} width={14 * e} height={14 * e} /><circle cx={s2.x} cy={s2.y} r={1.8 * e} /></g>);
    if (X != null && Y != null) fils.push(<g key="ab" className="i-aiguille i-aiguille--blanc"><circle cx={X} cy={Y} r={7.5 * e} /><circle cx={X} cy={Y} r={1.8 * e} /></g>);
    if (p.marques && X != null && Y != null) {
      const aDroite = !!s2 && s2Dedans && s2.x < X; // la marque s’écarte de l’autre aiguille
      if (p.marques.premier) fils.push(plaquette(aDroite ? X + 13 * e : X - 13 * e, Y + 13 * e, p.marques.premier, "blanc", aDroite ? "debut" : "fin", "m1"));
      if (p.marques.second && s2 && s2Dedans) fils.push(plaquette(aDroite ? s2.x - 13 * e : s2.x + 13 * e, s2.y + 13 * e, p.marques.second, "jaune", aDroite ? "fin" : "debut", "m2"));
    }
    // plaquettes de lecture, accrochées aux fils, du côté opposé à l’autre aiguille
    const jauneADroite = !s2 || !s2Dedans || s2.x >= (X ?? 0);
    const jauneAuDessus = !!s2 && s2Dedans && s2.y < (Y ?? 0);
    if (X != null && cx) {
      const w = large(cx.lecture) + 12 * e;
      let aGauche = s2 && s2Dedans ? jauneADroite : false;
      if (aGauche && X - 6 * e - w < 0) aGauche = false;
      if (!aGauche && X + 6 * e + w > l) aGauche = true;
      fils.push(plaquette(aGauche ? X - 6 * e : X + 6 * e, 5 * e, cx.lecture, "blanc", aGauche ? "fin" : "debut", "pbx"));
      if (s2 && s2Dedans && haut.suiveur) fils.push(plaquette(aGauche ? s2.x + 6 * e : s2.x - 6 * e, 5 * e + hp + 4 * e, haut.suiveur.lecture, "jaune", aGauche ? "debut" : "fin", "pjx"));
    }
    if (Y != null && cy) {
      let dessous = jauneAuDessus;
      if (dessous && Y + 5 * e + hp > h) dessous = false;
      if (!dessous && Y - 5 * e - hp < 0) dessous = true;
      fils.push(plaquette(6 * e, dessous ? Y + 5 * e : Y - 5 * e - hp, cy.lecture, "blanc", "debut", "pby"));
      if (s2 && s2Dedans && gauche.suiveur) fils.push(plaquette(6 * e, dessous ? s2.y - 5 * e - hp : s2.y + 5 * e, gauche.suiveur.lecture, "jaune", "debut", "pjy"));
    }
  }

  // ── règle du haut
  const gh = haut.echelles.map((ech, i) => graduer(ech, "haut", i, nH));
  const gg = gauche.echelles.map((ech, i) => graduer(ech, "gauche", i, nG));
  const Xr = cx ? wl + g.x(cx.u) : 0, Yr = cy ? ht + g.y(cy.u) : 0;
  const slider = (c: Curseur, ech: Echelle, vertical: boolean) =>
    c.surChange
      ? {
          role: "slider",
          tabIndex: 0,
          "aria-label": c.nom,
          "aria-orientation": vertical ? ("vertical" as const) : ("horizontal" as const),
          "aria-valuemin": Math.min(ech.de(c.min), ech.de(c.max)),
          "aria-valuemax": Math.max(ech.de(c.min), ech.de(c.max)),
          "aria-valuenow": ech.de(c.u),
          "aria-valuetext": c.valeurTexte,
          onKeyDown: touche(c),
        }
      : { "aria-hidden": true };

  return (
    <div className="i-table" ref={p.refTable}>
      {pret && (
        <>
          <div className="i-lit" style={{ left: wl, top: ht, width: l, height: h }}>{p.fond}</div>
          <svg ref={svg} className="i-svg" width={wl + l + 1} height={ht + h + 1} role="group" aria-label="Table à tracer et règles graduées">
            <defs>
              <clipPath id={`c${id}`}><rect width={l} height={h} /></clipPath>
            </defs>
            <g transform={`translate(${wl} ${ht})`}>
              <g clipPath={`url(#c${id})`}>
                <g role="img" aria-label={p.etiquette}>{p.children(g)}</g>
                {fils}
                {p.dessus?.(g)}
              </g>
              {p.surLit && <rect className="i-prise i-prise--lit" width={l} height={h} {...prise("lit")} />}
              <rect className="i-cadre" x={0.5} y={0.5} width={l} height={h} />
            </g>

            {/* règle du haut */}
            <g className="i-regle">
              <rect className="i-regle__corps" x={wl} y={T} width={l} height={ht - T} />
              <line className="i-regle__bord" x1={wl} x2={wl + l} y1={T} y2={T} />
              {nH === 2 && <line className="i-regle__arete" x1={wl} x2={wl + l} y1={T + B} y2={T + B} />}
              {haut.echelles.map((ech, i) => {
                const titre = titreDe(ech, nH === 2 ? l / 2 - 10 : l - 10);
                return (
                  <g key={i} className={`i-ech i-ech--${ech.ton}${ech.sourd ? " i-ech--sourd" : ""}`}>
                    <path d={gh[i].d} />
                    <g className="i-chiffres" fontSize={fs}>{gh[i].chiffres}</g>
                    <text className="i-titre" fontSize={fs} x={i === 0 ? wl + 4 * e : wl + l - 4 * e} y={14 * e} textAnchor={i === 0 ? "start" : "end"}>
                      {titre}
                      {ech.alerte && <tspan className="i-alerte"> · {ech.alerte}</tspan>}
                    </text>
                  </g>
                );
              })}
              {cx?.surChange && <rect className="i-prise" x={wl} y={T} width={l} height={nH === 2 ? B : ht - T} {...prise("x")} />}
              {haut.suiveur && s2Dedans && (
                <g className="i-suiveur">
                  <line x1={wl + g.x(haut.suiveur.u)} x2={wl + g.x(haut.suiveur.u)} y1={T + B} y2={ht} />
                  <path d={`M${wl + g.x(haut.suiveur.u) - 5 * e} ${T + B}h${10 * e}l${-5 * e} ${7 * e}Z`} />
                </g>
              )}
              {haut.fuite && (
                <g className="i-fuite" fontSize={fs}>
                  <rect x={haut.fuite.sens > 0 ? wl + l - large(haut.fuite.texte) - 26 * e : wl + 2} y={T + B + 15 * e} width={large(haut.fuite.texte) + 24 * e} height={15 * e} />
                  <text x={haut.fuite.sens > 0 ? wl + l - 20 * e : wl + 20 * e} y={T + B + 27 * e} textAnchor={haut.fuite.sens > 0 ? "end" : "start"}>{haut.fuite.texte}</text>
                  <path transform={`translate(${haut.fuite.sens > 0 ? wl + l - 6 * e : wl + 6 * e} ${T + B + 22.5 * e}) scale(${haut.fuite.sens} 1)`} d={`M${4 * e} 0L${-6 * e} ${-5 * e}V${5 * e}Z`} />
                </g>
              )}
              {cx && (
                <g ref={refX} className={"i-chariot" + (cx.surChange ? "" : " i-chariot--cale")} {...slider(cx, haut.echelles[0], false)} {...(cx.surChange ? prise("x") : {})}>
                  <rect className="i-chariot__prise" x={Xr - 24 * e} y={T} width={48 * e} height={nH === 2 ? B : ht - T} />
                  <rect className="i-chariot__halo" x={Xr - cw / 2 - 4 * e} y={T - 3 * e} width={cw + 8 * e} height={(nH === 2 ? B : ht - T) + 2 * e} />
                  <rect className="i-chariot__cadre" x={Xr - cw / 2} y={T + 1.5} width={cw} height={(nH === 2 ? B : ht - T) - 3} />
                  {cx.surChange && <rect className="i-chariot__poignee" x={Xr - cw / 2} y={T + 1.5} width={cw} height={4 * e} />}
                  <line className="i-index" x1={Xr} x2={Xr} y1={T + 1.5} y2={nH === 2 ? T + B : ht} />
                </g>
              )}
            </g>

            {/* règle de gauche : chiffres droits ; seul le titre de l’axe court le long du bord */}
            <g className="i-regle">
              <rect className="i-regle__corps" x={Tg} y={ht} width={wl - Tg} height={h} />
              <line className="i-regle__bord" x1={Tg} x2={Tg} y1={ht} y2={ht + h} />
              {nG === 2 && <line className="i-regle__arete" x1={Tg + bg} x2={Tg + bg} y1={ht} y2={ht + h} />}
              {gauche.echelles.map((ech, i) => {
                const titre = titreDe(ech, nG === 2 ? h / 2 - 10 : h - 10);
                return (
                  <g key={i} className={`i-ech i-ech--${ech.ton}${ech.sourd ? " i-ech--sourd" : ""}`}>
                    <path d={gg[i].d} />
                    <g className="i-chiffres" fontSize={fs}>{gg[i].chiffres}</g>
                    <text className="i-titre" fontSize={fs} transform={`translate(${14 * e} ${i === 0 ? ht + h - 4 * e : ht + 4 * e}) rotate(-90)`} textAnchor={i === 0 ? "start" : "end"}>
                      {titre}
                      {ech.alerte && <tspan className="i-alerte"> · {ech.alerte}</tspan>}
                    </text>
                  </g>
                );
              })}
              {cy?.surChange && <rect className="i-prise" x={Tg} y={ht} width={nG === 2 ? bg : wl - Tg} height={h} {...prise("y")} />}
              {gauche.suiveur && s2Dedans && (
                <g className="i-suiveur">
                  <line y1={ht + g.y(gauche.suiveur.u)} y2={ht + g.y(gauche.suiveur.u)} x1={Tg + bg} x2={wl} />
                  <path d={`M${Tg + bg} ${ht + g.y(gauche.suiveur.u) - 5 * e}v${10 * e}l${7 * e} ${-5 * e}Z`} />
                </g>
              )}
              {gauche.fuite && (
                <g className="i-fuite" fontSize={fs}>
                  <path transform={`translate(${Tg + bg + 16 * e} ${gauche.fuite.sens > 0 ? ht + 7 * e : ht + h - 7 * e}) scale(1 ${-gauche.fuite.sens})`} d={`M0 ${-4 * e}L${-5 * e} ${6 * e}H${5 * e}Z`} />
                </g>
              )}
              {cy && (
                <g ref={refY} className={"i-chariot" + (cy.surChange ? "" : " i-chariot--cale")} {...slider(cy, gauche.echelles[0], true)} {...(cy.surChange ? prise("y") : {})}>
                  <rect className="i-chariot__prise" y={Yr - 24 * e} x={Tg} height={48 * e} width={nG === 2 ? bg : wl - Tg} />
                  <rect className="i-chariot__halo" y={Yr - cw / 2 - 4 * e} x={Tg - 3 * e} height={cw + 8 * e} width={(nG === 2 ? bg : wl - Tg) + 2 * e} />
                  <rect className="i-chariot__cadre" y={Yr - cw / 2} x={Tg + 1.5} height={cw} width={(nG === 2 ? bg : wl - Tg) - 3} />
                  {cy.surChange && <rect className="i-chariot__poignee" y={Yr - cw / 2} x={Tg + 1.5} height={cw} width={4 * e} />}
                  <line className="i-index" y1={Yr} y2={Yr} x1={Tg + 1.5} x2={nG === 2 ? Tg + bg : wl} />
                </g>
              )}
            </g>
          </svg>
        </>
      )}
    </div>
  );
}
