/**
 * Vocabulaire du dessin géométral : cotes, lignes de rappel, hachures, repères,
 * titres de vue, échelles graphiques. Tout est en SVG, en pixels écran.
 */
import type { ReactNode } from "react";
import type { Emprise, Vue } from "../../core/geo";

export const borne = (a: number, x: number, b: number) => Math.max(a, Math.min(b, x));

/** Vrai si l’événement clavier vient d’un contrôle qui utilise lui-même la touche. */
export function dansControle(e: KeyboardEvent): boolean {
  const c = e.target as HTMLElement | null;
  if (!c || !c.closest) return false;
  return !!c.closest("input, select, textarea, button, a, [role='slider'], [contenteditable='true']");
}

/** Tailles de texte (px) et épaisseur de trait, déduites de la largeur de la scène. */
export interface Tailles {
  W: number;
  H: number;
  compact: boolean;
  /** Plus petit texte admis. */
  min: number;
  /** Étiquettes en capitales. */
  lab: number;
  /** Cotes et titres de vue. */
  cote: number;
  /** Cote principale (le 4,38). */
  hero: number;
  /** Multiplicateur d’épaisseur de trait. */
  ep: number;
}
export function tailles(W: number, H: number): Tailles {
  return {
    W,
    H,
    // Sous 1100 px de large (tablette, vue en duo), trois vues liées ne tiennent plus côte à côte : elles s’empilent.
    compact: W < 1100,
    min: borne(13, W * 0.0086, 17.5),
    lab: borne(13, W * 0.0092, 18.5),
    cote: borne(15, W * 0.0115, 23),
    hero: borne(30, W * 0.03, 60),
    ep: borne(1, W / 1440, 1.45),
  };
}

/** Vue plan → écran définie par un point d’ancrage (E0, N0) ↔ (x0, y0) et une échelle k (px/m). */
export function vueLibre(k: number, E0: number, N0: number, x0: number, y0: number, largeur: number, hauteur: number, xg = 0, yh = 0): Vue {
  const x = (E: number) => x0 + (E - E0) * k;
  const y = (N: number) => y0 - (N - N0) * k;
  const emprise: Emprise = { xmin: E0 + (xg - x0) / k, xmax: E0 + (xg + largeur - x0) / k, ymax: N0 + (y0 - yh) / k, ymin: N0 + (y0 - yh - hauteur) / k };
  return { emprise, largeur, hauteur, k, x, y, pt: (E, N) => [x(E), y(N)], inv: (px, py) => ({ E: E0 + (px - x0) / k, N: N0 - (py - y0) / k }), denominateur: 1 / (k * (0.0254 / 96)) };
}

/** Motif de hachures à 45° (terrain coupé). */
export function Hachures({ id, pas = 7, ep = 0.7 }: { id: string; pas?: number; ep?: number }) {
  return (
    <pattern id={id} width={pas} height={pas} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1={0} y1={0} x2={0} y2={pas} stroke="#111110" strokeWidth={ep} />
    </pattern>
  );
}

/** Étiquette en capitales espacées. */
export function Cap({ x, y, children, taille, ancre = "start", gras = 500, fond, rot }: { x: number; y: number; children: ReactNode; taille: number; ancre?: "start" | "middle" | "end"; gras?: number; fond?: boolean | "eau"; rot?: number }) {
  return (
    <text
      x={x}
      y={y}
      fontSize={taille}
      textAnchor={ancre}
      fontWeight={gras}
      className={"geo-cap" + (fond === "eau" ? " geo-halo-eau" : fond ? " geo-halo" : "")}
      transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
    >
      {children}
    </text>
  );
}

/** Texte courant (bas de casse). */
export function Txt({ x, y, children, taille, ancre = "start", gras = 400, fond, chiffres }: { x: number; y: number; children: ReactNode; taille: number; ancre?: "start" | "middle" | "end"; gras?: number; fond?: boolean | "eau"; chiffres?: boolean }) {
  return (
    <text x={x} y={y} fontSize={taille} textAnchor={ancre} fontWeight={gras} className={(chiffres ? "geo-chiffres " : "") + (fond === "eau" ? "geo-halo-eau" : fond ? "geo-halo" : "")}>
      {children}
    </text>
  );
}

/**
 * Cote : ligne de cote terminée par deux barres obliques (usage d’architecte),
 * avec ses lignes d’attache facultatives.
 */
export function Cote({
  x1, y1, x2, y2, texte, t, taille, gras = 500, cote = 1, ecartTexte = 8, sansBouts = false, attache = 0, lourd = false, halo = "carton",
}: {
  x1: number; y1: number; x2: number; y2: number; texte?: ReactNode; t: Tailles; taille?: number; gras?: number;
  /** +1 : texte à droite / au-dessus ; −1 : à gauche / au-dessous. */
  cote?: 1 | -1;
  ecartTexte?: number;
  /** Ligne sans extrémités : une cote qui ne sait pas encore ce qu’elle mesure. */
  sansBouts?: boolean;
  /** Longueur des lignes d’attache, perpendiculaires, du côté opposé au texte (px). */
  attache?: number;
  lourd?: boolean;
  /** Liseré sous le texte : couleur du carton, de l’eau, ou aucun. */
  halo?: "carton" | "eau" | false;
}) {
  const dx = x2 - x1, dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L;
  // normale « côté texte »
  const vertical = Math.abs(dy) > Math.abs(dx);
  let nx = -uy, ny = ux;
  if (vertical ? nx * cote < 0 : ny * cote > 0) { nx = -nx; ny = -ny; }
  const b = 5.5 * t.ep;
  const ep = (lourd ? 1.5 : 0.9) * t.ep;
  const barre = (x: number, y: number, k: number) => (
    <line key={k} x1={x - (ux + nx) * b * 0.72} y1={y - (uy + ny) * b * 0.72} x2={x + (ux + nx) * b * 0.72} y2={y + (uy + ny) * b * 0.72} stroke="#111110" strokeWidth={1.9 * t.ep} />
  );
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const fs = taille ?? t.cote;
  return (
    <g>
      {attache > 0 && (
        <>
          <line x1={x1 + nx * 4} y1={y1 + ny * 4} x2={x1 - nx * attache} y2={y1 - ny * attache} stroke="#111110" strokeWidth={0.6 * t.ep} />
          <line x1={x2 + nx * 4} y1={y2 + ny * 4} x2={x2 - nx * attache} y2={y2 - ny * attache} stroke="#111110" strokeWidth={0.6 * t.ep} />
        </>
      )}
      {sansBouts ? (
        <>
          <line x1={x1 - ux * L * 0.22} y1={y1 - uy * L * 0.22} x2={x1 + ux * L * 0.1} y2={y1 + uy * L * 0.1} stroke="#111110" strokeWidth={ep} strokeDasharray="2 5" />
          <line x1={x1 + ux * L * 0.1} y1={y1 + uy * L * 0.1} x2={x2 - ux * L * 0.1} y2={y2 - uy * L * 0.1} stroke="#111110" strokeWidth={ep} />
          <line x1={x2 - ux * L * 0.1} y1={y2 - uy * L * 0.1} x2={x2 + ux * L * 0.22} y2={y2 + uy * L * 0.22} stroke="#111110" strokeWidth={ep} strokeDasharray="2 5" />
        </>
      ) : (
        <>
          <line x1={x1 - ux * b} y1={y1 - uy * b} x2={x2 + ux * b} y2={y2 + uy * b} stroke="#111110" strokeWidth={ep} />
          {barre(x1, y1, 1)}
          {barre(x2, y2, 2)}
        </>
      )}
      {texte != null && (
        <text
          x={mx + nx * ecartTexte}
          y={my + ny * ecartTexte + (vertical ? fs * 0.35 : ny > 0 ? fs * 0.8 : 0)}
          fontSize={fs}
          fontWeight={gras}
          textAnchor={vertical ? (nx > 0 ? "start" : "end") : "middle"}
          className={"geo-chiffres" + (halo === "eau" ? " geo-halo-eau" : halo ? " geo-halo" : "")}
        >
          {texte}
        </text>
      )}
    </g>
  );
}

/** Repère numéroté (renvoi aux notes). */
export function Bulle({ x, y, n, t, actif }: { x: number; y: number; n: number; t: Tailles; actif?: boolean }) {
  const r = t.min * 0.86;
  return (
    <g aria-hidden="true">
      <circle cx={x} cy={y} r={r} fill={actif ? "#111110" : "#b9b7af"} stroke="#111110" strokeWidth={1.1 * t.ep} />
      <text x={x} y={y + t.min * 0.35} fontSize={t.min} fontWeight={600} textAnchor="middle" style={{ fill: actif ? "#f6f4ec" : "#111110" }} className="geo-chiffres">
        {n}
      </text>
    </g>
  );
}

/** Titre de vue : capitales soulignées d’un trait fort, précision dessous. */
export function TitreVue({ x, y, titre, sous, t, largeur }: { x: number; y: number; titre: string; sous?: string; t: Tailles; largeur?: number }) {
  const l = largeur ?? titre.length * t.cote * 0.78;
  return (
    <g>
      <text x={x} y={y} fontSize={t.cote} fontWeight={600} className="geo-cap">
        {titre}
      </text>
      <line x1={x} y1={y + 6} x2={x + l} y2={y + 6} stroke="#111110" strokeWidth={2.2 * t.ep} />
      {sous && (
        <text x={x} y={y + 8 + t.min * 1.25} fontSize={t.min} fontWeight={400} className="geo-halo">
          {sous}
        </text>
      )}
    </g>
  );
}

/** Échelle graphique : barre alternée noire et blanche. */
export function EchelleGraphique({ x, y, pxParUnite, pas, n, unite, t, droite = false }: { x: number; y: number; pxParUnite: number; pas: number; n: number; unite: string; t: Tailles; droite?: boolean }) {
  const l = pxParUnite * pas;
  const x0 = droite ? x - l * n - t.min * (1.4 + unite.length * 0.36) : x;
  const h = 5 * t.ep;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x0 + i * l} y={y} width={l} height={h} fill={i % 2 ? "#f6f4ec" : "#111110"} stroke="#111110" strokeWidth={0.9} />
      ))}
      <text x={x0} y={y - 5} fontSize={t.min} textAnchor="middle" className="geo-chiffres">
        0
      </text>
      <text x={x0 + l * n} y={y - 5} fontSize={t.min} textAnchor="middle" className="geo-chiffres">
        {(pas * n).toLocaleString("fr-CA")} {unite}
      </text>
    </g>
  );
}

/** Flèche du nord ; `angle` en degrés, sens horaire à partir du haut de la feuille. */
export function Nord({ x, y, r, angle = 0, t }: { x: number; y: number; r: number; angle?: number; t: Tailles }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`} aria-hidden="true">
      <circle r={r} fill="none" stroke="#111110" strokeWidth={0.9 * t.ep} />
      <path d={`M0 ${-r * 1.25} L${r * 0.42} ${r * 0.55} L0 ${r * 0.18} Z`} fill="#111110" />
      <path d={`M0 ${-r * 1.25} L${-r * 0.42} ${r * 0.55} L0 ${r * 0.18} Z`} fill="#f6f4ec" stroke="#111110" strokeWidth={0.9} />
      <text y={-r * 1.45} fontSize={t.min} fontWeight={600} textAnchor="middle">
        N
      </text>
    </g>
  );
}

/** Repère de coupe : cercle lettré et trait fort indiquant le sens du regard. */
export function RepereCoupe({ x, y, lettre, t, vers = -1 }: { x: number; y: number; lettre: string; t: Tailles; vers?: 1 | -1 }) {
  const r = t.min * 0.95;
  return (
    <g aria-hidden="true">
      <line x1={x} y1={y} x2={x} y2={y + vers * r * 1.5} stroke="#b3261a" strokeWidth={3 * t.ep} />
      <circle cx={x} cy={y + vers * r * 2.5} r={r} fill="#b9b7af" stroke="#b3261a" strokeWidth={1.6 * t.ep} />
      <text x={x} y={y + vers * r * 2.5 + t.min * 0.36} fontSize={t.min} fontWeight={600} textAnchor="middle">
        {lettre}
      </text>
    </g>
  );
}

/** Plaque : une étiquette courte sur fond de carton, lisible par-dessus le dessin. */
export function Plaque({ x, y, texte, t, ancre = "start", gras = 600 }: { x: number; y: number; texte: string; t: Tailles; ancre?: "start" | "end"; gras?: number }) {
  const fs = t.lab;
  const l = texte.length * fs * 0.54 + 14;
  const x0 = ancre === "end" ? x - l : x;
  return (
    <g>
      <rect x={x0} y={y - fs * 0.95} width={l} height={fs * 1.5} fill="#b9b7af" stroke="#111110" strokeWidth={0.9} />
      <text x={x0 + l / 2} y={y + fs * 0.14} fontSize={fs} fontWeight={gras} textAnchor="middle" className="geo-chiffres">
        {texte}
      </text>
    </g>
  );
}

/** Étiquette encadrée (note de dessin). */
export function Note({ x, y, lignes, t, ancre = "start", gras, n, actif }: { x: number; y: number; lignes: string[]; t: Tailles; ancre?: "start" | "end"; gras?: boolean; n?: number; actif?: boolean }) {
  const fs = t.min;
  const l = Math.max(...lignes.map((s, i) => s.length * fs * (i === 0 ? 0.76 : 0.56))) + 20;
  const h = lignes.length * fs * 1.3 + 10;
  const x0 = ancre === "end" ? x - l : x;
  return (
    <g>
      <rect x={x0} y={y} width={l} height={h} fill="#b9b7af" stroke="#111110" strokeWidth={1} />
      {lignes.map((s, i) => (
        <text key={i} x={x0 + 8} y={y + 5 + fs * (1 + i * 1.3)} fontSize={fs} fontWeight={i === 0 && gras !== false ? 600 : 400} className={i === 0 ? "geo-cap" : undefined}>
          {s}
        </text>
      ))}
      {n != null && <Bulle x={x0 + l} y={y + h / 2} n={n} t={t} actif={actif} />}
    </g>
  );
}

/** Matrice SVG d’une axonométrie : plan tourné de `theta` (sens antihoraire), aplati de `q`, soulevé de `z` px. */
export function matriceAxo(theta: number, q: number, cx: number, cy: number, u0: number, v0: number, z: number) {
  const c = Math.cos(theta), s = Math.sin(theta);
  const a = c, cc = s, b = -q * s, d = q * c;
  const e = cx - a * u0 - cc * v0, f = cy - z - b * u0 - d * v0;
  return {
    a, b, c: cc, d, e, f,
    css: `matrix(${a} ${b} ${cc} ${d} ${e} ${f})`,
    pt: (u: number, v: number): [number, number] => [a * u + cc * v + e, b * u + d * v + f],
    inv: (x: number, y: number): [number, number] => {
      const det = a * d - b * cc;
      const X = x - e, Y = y - f;
      return [(d * X - cc * Y) / det, (-b * X + a * Y) / det];
    },
  };
}
