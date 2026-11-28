/**
 * Pièces communes aux trois chapitres : le récit (phrases posées dans la scène), les notes
 * (les termes de la discipline, attachés par un filet à ce qui les rend nécessaires), l’encre
 * bicolore (sombre sur la terre, claire sur l’eau, la coupure suivant la rive), bouées,
 * stations, échelle graphique.
 */
import type { CSSProperties, ReactNode } from "react";
import { nb } from "../../core/content";
import { TEINTES, borne, pl, presence } from "./outils";

/** Espaces insécables de la typographie française (fine avant ? ! ; — pleine avant : et dans les guillemets). */
export const typo = (s: string) =>
  s
    .replace(/ ([?!;])/g, " $1")
    .replace(/ :/g, " :")
    .replace(/« /g, "« ")
    .replace(/ »/g, " »")
    .replace(/'/g, "’")
    // un nombre ne se sépare ni de son unité ni du signe « × »
    .replace(/(\d) (m|km|h)(?![\wÀ-ÿ])/g, "$1\u00a0$2")
    .replace(/ × /g, "\u00a0×\u00a0");
const soigner = (n: ReactNode) => (typeof n === "string" ? typo(n) : n);

export interface Pose {
  /** Coin haut-gauche et largeur de la phrase, en fractions de la scène. */
  x: number;
  y: number;
  l?: number;
  /** Encre claire quand la phrase repose sur l’eau. */
  clair?: boolean;
}

export interface PasDef {
  /** La phrase adressée au lecteur. */
  dit: ReactNode;
  /** La notion de géomatique. En paysage elle vit dans la scène (voir Note) ; en portrait, sous la phrase. */
  notion?: string;
  /** L’explication : même règle. */
  texte?: ReactNode;
  /** L’explication reste sous la phrase même en paysage (quand rien, dans la scène, ne la porte). */
  garder?: boolean;
  /** Où la phrase se pose en paysage : près de ce dont elle parle, sur un fond calme. */
  ou?: Pose;
}

const POSE_DEFAUT: Pose = { x: 0.084, y: 0.13, l: 0.32 };

/**
 * Le récit. Chaque phrase se pose à sa place dans la scène quand le défilement atteint son pas,
 * puis s’efface : sa présence est une fonction de t, dans les deux sens (rien n’est déclenché).
 * Toutes les phrases restent dans le document, dans l’ordre, pour les lecteurs d’écran.
 */
export function Recit({
  pas,
  t,
  W,
  H,
  portrait,
  reduit,
  numero,
  titre,
  idTitre,
  fin,
  finOu,
  surFocusFin,
}: {
  pas: PasDef[];
  t: number;
  W: number;
  H: number;
  portrait: boolean;
  reduit: boolean;
  numero: string;
  titre: string;
  idTitre: string;
  /** Dernier pas, « à vous » : il reste en place pendant que le lecteur manipule la scène. */
  fin?: ReactNode;
  finOu?: Pose;
  /** Un contrôle du dernier pas reçoit le focus (au clavier, il peut ne pas être encore à l’écran). */
  surFocusFin?: () => void;
}) {
  // Présence et place d’une phrase. L’opacité seule : le texte reste lisible par les lecteurs d’écran.
  const style = (i: number, o: number, ou: Pose | undefined, l0: number, fixe = false): CSSProperties => {
    // En portrait, la phrase occupe une bande de brume en tête de scène (voir .d-essai__pas-i--bande).
    if (portrait) return { left: 0, top: 0, width: W, opacity: o };
    const p = ou ?? POSE_DEFAUT;
    // Un léger déplacement lié au défilement garde la phrase solidaire du geste.
    const derive = reduit || fixe ? 0 : borne(i - t, -1, 1) * 0.035 * H;
    return { left: p.x * W, top: p.y * H, width: (p.l ?? l0) * W, opacity: o, transform: derive ? `translate3d(0, ${derive.toFixed(1)}px, 0)` : undefined };
  };
  const oFin = pl(t, pas.length - 0.46, pas.length - 0.2);
  return (
    <>
    {portrait && <div className="d-essai__bande" aria-hidden="true" />}
    <ol className="d-essai__recit">
      {pas.map((p, i) => {
        const o = presence(t, i, { premier: i === 0, dernier: !fin && i === pas.length - 1 });
        const clair = !portrait && p.ou?.clair;
        return (
          <li key={i} className={"d-essai__pas-i" + (clair ? " d-essai__pas-i--clair" : "") + (portrait ? " d-essai__pas-i--bande" : "")} style={style(i, o, p.ou, 0.32)}>
            {i === 0 && (
              <h2 className="d-essai__chapitre" id={idTitre}>
                <span>{numero}</span> {titre}
              </h2>
            )}
            <p className="d-essai__dit">{soigner(p.dit)}</p>
            {(portrait || p.garder) && p.notion && <p className="d-essai__notion">{typo(p.notion)}</p>}
            {(portrait || p.garder) && p.texte && <p className="d-essai__expl">{soigner(p.texte)}</p>}
          </li>
        );
      })}
      {fin && (
        <li
          className={"d-essai__pas-i d-essai__pas-fin" + (!portrait && finOu?.clair ? " d-essai__pas-i--clair" : "") + (portrait ? " d-essai__pas-i--bande" : "") + (oFin > 0.5 ? " d-essai__pas-fin--actif" : "")}
          style={style(pas.length, oFin, finOu, 0.34, true)}
          onFocus={surFocusFin}
        >
          {fin}
        </li>
      )}
    </ol>
    </>
  );
}

/**
 * Encre bicolore : le contenu est tracé deux fois — sombre partout, puis clair là où il y a de l’eau.
 * La coupure suit exactement la rive (ou la ligne d’eau) : c’est la règle de l’essai, sans cerne.
 */
export function Bi({ clip, children }: { clip: string; children: ReactNode }) {
  return (
    <>
      <g className="d-essai__sur-terre">{children}</g>
      <g className="d-essai__sur-eau" clipPath={`url(#${clip})`} aria-hidden="true">
        {children}
      </g>
    </>
  );
}

/**
 * Une note : un terme de la discipline et sa définition, posés là où le graphique les rend
 * nécessaires. Un filet la coiffe ; un fil le relie à l’élément désigné (petit cercle).
 * Positions en pixels de la scène. `pied` : la note s’élève au-dessus de y (le filet est en bas).
 */
export function Note({
  W,
  H,
  x,
  y,
  l,
  vers,
  terme,
  children,
  op = 1,
  clair = false,
  pied = false,
  clip,
  sansCible = false,
}: {
  W: number;
  H: number;
  x: number;
  y: number;
  l: number;
  /** Le fil s’arrête sur un symbole déjà dessiné : pas de petit cercle. */
  sansCible?: boolean;
  /** Ce que la note désigne ; sans cible, la note n’a que son filet. */
  vers?: [number, number];
  terme?: string;
  children?: ReactNode;
  op?: number;
  clair?: boolean;
  pied?: boolean;
  /** Identifiant d’un clipPath « eau » : le fil change d’encre à la rive. */
  clip?: string;
}) {
  if (op <= 0.004) return null;
  const xr = vers ? borne(vers[0], x, x + l) : x;
  const d = `M${x.toFixed(1)} ${y.toFixed(1)} H${(x + l).toFixed(1)}` + (vers ? ` M${xr.toFixed(1)} ${y.toFixed(1)} L${vers[0].toFixed(1)} ${vers[1].toFixed(1)}` : "");
  const trait = (
    <>
      <path d={d} className="d-essai__fil-trait d-essai__bi" />
      {vers && !sansCible && <circle cx={vers[0]} cy={vers[1]} r={3.2} className="d-essai__fil-cible d-essai__bi" />}
    </>
  );
  return (
    <>
      <svg className={"d-essai__svg d-essai__fil" + (clair ? " d-essai__fil--clair" : "")} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ opacity: op }} aria-hidden="true">
        {clip ? <Bi clip={clip}>{trait}</Bi> : trait}
      </svg>
      <p className={"d-essai__note" + (clair ? " d-essai__note--clair" : "") + (pied ? " d-essai__note--pied" : "")} style={{ left: x, width: l, opacity: op, ...(pied ? { bottom: H - y } : { top: y }) }}>
        {terme && <b>{typo(terme)}</b>}
        {children && <span>{soigner(children)}</span>}
      </p>
    </>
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
      <path d={corps} fill={c} stroke={TEINTES.ecume} strokeWidth={1.8} strokeLinejoin="round" />
      <circle r={0.12 * s} fill={TEINTES.ecume} stroke={TEINTES.encre} strokeWidth={1.6} />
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
export type Place = { pos: "haut" | "bas" | "cote"; a: "start" | "end" };
/** Position de la ligne de base de la valeur d’une station, selon sa place. */
export function placeValeur(id: string, x: number, y: number, uR: number, _niveau: number, taille: number, tailleNom: number, r: number, place?: Place) {
  const p = place ?? PLACE[id] ?? { pos: "cote", a: "start" };
  const dx = (p.a === "end" ? 1 : -1) * r;
  // « cote » : à hauteur du point (et non de son niveau), pour rester sur la terre ferme au sud de l’estuaire de la Saint-Charles.
  if (p.pos === "cote") return { x: x + (p.a === "end" ? -1 : 1) * r * 4.8, y: y + 0.3 * taille, a: p.a };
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
  place,
}: {
  id: string;
  /** Où écrire la valeur, si la place par défaut ne convient pas à l’échelle. */
  place?: Place;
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
  const e = placeValeur(id, x, y, uR, niveau, taille, nom ? tailleNom : tailleNom * 0.2, r, place);
  return (
    <>
      <line x1={x} y1={y} x2={x} y2={y - 6 * uR} className="d-essai__mire d-essai__bi" />
      <line x1={x} y1={y} x2={x} y2={y - niveau * uR} className="d-essai__mire d-essai__mire--eau d-essai__bi" />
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

/** Échelle graphique, toujours juste : elle suit le zoom. À placer dans <Bi> si elle peut chevaucher la rive. */
export function Echelle({ x, y, px, texte, taille }: { x: number; y: number; px: number; texte: string; taille: number }) {
  return (
    <g className="d-essai__echelle" transform={`translate(${(x - px).toFixed(1)} ${y.toFixed(1)})`}>
      <path d={`M0 -6 V0 H${px.toFixed(1)} V-6`} className="d-essai__trait d-essai__bi" />
      <text x={px / 2} y={-taille * 0.6} textAnchor="middle" fontSize={taille} className="d-essai__etq">
        {texte}
      </text>
    </g>
  );
}
