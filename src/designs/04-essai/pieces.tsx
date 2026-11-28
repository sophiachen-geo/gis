/** Pièces communes aux trois chapitres : pas de texte, bouées, petites échelles de station, échelle graphique. */
import type { CSSProperties, ReactNode } from "react";
import { nb } from "../../core/content";
import { TEINTES } from "./outils";

/** Espaces insécables de la typographie française (fine avant ? ! ; — pleine avant : et dans les guillemets). */
export const typo = (s: string) =>
  s
    .replace(/ ([?!;])/g, " $1")
    .replace(/ :/g, " :")
    .replace(/« /g, "« ")
    .replace(/ »/g, " »")
    .replace(/'/g, "’");
const soigner = (n: ReactNode) => (typeof n === "string" ? typo(n) : n);

export interface PasDef {
  /** La phrase adressée au lecteur. */
  dit: ReactNode;
  /** La notion de géomatique (ETAPES[].concept, etc.). */
  notion?: string;
  /** L’explication. */
  texte?: ReactNode;
  /** Variante typographique : « grand » pour un chiffre-clé. */
  ton?: "grand";
}

/**
 * Les pas de texte défilent par-dessus la scène collante.
 * mode « immerge » : l’encre change à la ligne d’eau (--ligne, en px depuis le haut du pas) ;
 * mode « halo » : encre sombre cernée de brume, comme une étiquette de carte.
 */
export function ListePas({
  pas,
  numero,
  titre,
  idTitre,
  mode,
  ligne,
  fin,
  surFocusFin,
}: {
  pas: PasDef[];
  numero: string;
  titre: string;
  idTitre: string;
  mode: (i: number) => "immerge" | "halo";
  ligne?: (i: number) => number;
  /** Dernier pas, « à vous » : il reste en place (collant) pendant que le lecteur manipule la scène. */
  fin?: ReactNode;
  /** Un contrôle du dernier pas reçoit le focus (au clavier, il peut être hors de l’écran). */
  surFocusFin?: () => void;
}) {
  return (
    <ol className="d-essai__pas">
      {pas.map((p, i) => {
        const m = mode(i);
        const style = { "--i": i, ...(m === "immerge" && ligne ? { "--ligne": `${Math.round(ligne(i))}px` } : {}) } as CSSProperties;
        return (
          <li key={i} className={`d-essai__pas-i d-essai__pas-i--${m}`} style={style}>
            {i === 0 && (
              <h2 className="d-essai__chapitre" id={idTitre}>
                <span>{numero}</span> {titre}
              </h2>
            )}
            <p className={"d-essai__dit" + (p.ton === "grand" ? " d-essai__dit--grand" : "")}>{soigner(p.dit)}</p>
            {p.notion && <p className="d-essai__notion">{typo(p.notion)}</p>}
            {p.texte && <p className="d-essai__expl">{soigner(p.texte)}</p>}
          </li>
        );
      })}
      {fin && (
        <li className="d-essai__pas-fin d-essai__pas-i--halo" style={{ "--i": pas.length } as CSSProperties} onFocus={surFocusFin}>
          {fin}
        </li>
      )}
    </ol>
  );
}

/**
 * Bouée du balisage latéral (région B) dessinée comme sur une carte marine : le petit cercle
 * marque la position exacte. Verte = cylindrique (sommet plat), rouge = conique (sommet pointu).
 */
export function Bouee({ x, y, s, genre }: { x: number; y: number; s: number; genre: "verte" | "rouge" }) {
  const c = genre === "verte" ? TEINTES.vert : TEINTES.rouge;
  const corps =
    genre === "verte"
      ? `M${-0.3 * s} ${-0.3 * s} L${-0.2 * s} ${-1.06 * s} L${0.34 * s} ${-1.12 * s} L${0.32 * s} ${-0.3 * s} Z`
      : `M${-0.36 * s} ${-0.3 * s} L${0.1 * s} ${-1.36 * s} L${0.38 * s} ${-0.3 * s} Z`;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <path d={`M0 ${-0.1 * s} V${-0.34 * s}`} stroke={TEINTES.encre} strokeWidth={1.6} />
      <path d={corps} fill={c} stroke={TEINTES.brume} strokeWidth={1.8} strokeLinejoin="round" />
      <circle r={0.12 * s} fill={TEINTES.brume} stroke={TEINTES.encre} strokeWidth={1.6} />
    </g>
  );
}

/** Où écrire la valeur de chaque station à l’échelle de la région (côté terre, hors du fleuve). */
const PLACE: Record<string, { pos: "haut" | "bas" | "cote"; a: "start" | "end" }> = {
  neuville: { pos: "haut", a: "start" },
  "saint-nicolas": { pos: "bas", a: "start" },
  "vieux-quebec": { pos: "cote", a: "end" },
  lauzon: { pos: "bas", a: "start" },
  "saint-francois": { pos: "bas", a: "end" },
};
/** Position de la ligne de base de la valeur d’une station, selon sa place. */
export function placeValeur(id: string, x: number, y: number, uR: number, niveau: number, taille: number, tailleNom: number, r: number) {
  const p = PLACE[id] ?? { pos: "cote", a: "start" };
  const dx = (p.a === "end" ? 1 : -1) * r;
  if (p.pos === "cote") return { x: x + (p.a === "end" ? -1 : 1) * r * 2.6, y: y - niveau * uR + 0.34 * taille, a: p.a };
  if (p.pos === "haut") return { x: x + dx, y: y - 6 * uR - tailleNom * 1.75, a: p.a };
  return { x: x + dx, y: y + r + taille * 0.98, a: p.a };
}

/** Une station à petite échelle : une mire de 6 m, remplie jusqu’à son niveau, et sa valeur. */
export function StationValeur({
  id,
  nom,
  niveau,
  x,
  y,
  uR,
  r,
  taille,
  tailleNom,
  vu = false,
  sansValeur = false,
}: {
  id: string;
  nom?: string;
  niveau: number;
  x: number;
  y: number;
  uR: number;
  r: number;
  taille: number;
  tailleNom: number;
  vu?: boolean;
  sansValeur?: boolean;
}) {
  const e = placeValeur(id, x, y, uR, niveau, taille, nom ? tailleNom : tailleNom * 0.2, r);
  return (
    <>
      <line x1={x} y1={y} x2={x} y2={y - 6 * uR} className="d-essai__mire" />
      <line x1={x} y1={y} x2={x} y2={y - niveau * uR} className="d-essai__mire d-essai__mire--eau" />
      <circle cx={x} cy={y} r={r} className={"d-essai__point" + (vu ? " d-essai__point--vu" : "")} />
      {!sansValeur && (
        <>
          <text x={e.x} y={e.y} textAnchor={e.a} fontSize={taille} className="d-essai__etq d-essai__etq--valeur">
            {nb(niveau, 2)}
            <tspan className="d-essai__etq--unite" dx={taille * 0.22}>
              m
            </tspan>
          </text>
          {nom && (
            <text x={e.x} y={e.y + tailleNom * 1.25} textAnchor={e.a} fontSize={tailleNom} className="d-essai__etq d-essai__etq--it">
              {typo(nom)}
            </text>
          )}
        </>
      )}
    </>
  );
}

/** Échelle graphique, toujours juste : elle suit le zoom. */
export function Echelle({ x, y, px, texte, taille }: { x: number; y: number; px: number; texte: string; taille: number }) {
  return (
    <g className="d-essai__echelle" transform={`translate(${(x - px).toFixed(1)} ${y.toFixed(1)})`}>
      <path d={`M0 -6 V0 H${px.toFixed(1)} V-6`} className="d-essai__cerne" />
      <path d={`M0 -6 V0 H${px.toFixed(1)} V-6`} className="d-essai__trait" />
      <text x={px / 2} y={-taille * 0.6} textAnchor="middle" fontSize={taille} className="d-essai__etq">
        {texte}
      </text>
    </g>
  );
}
