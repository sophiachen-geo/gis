/**
 * Fig. 3.2 — Six notions dans un même plan : position physique, coordonnées, repère spatial,
 * système de référence de coordonnées, géométrie, relation spatiale. Chaque notion est
 * désignée par un renvoi numéroté (trait de rappel), comme une nomenclature de dessin
 * technique ; choisir une notion dans la liste la fait ressortir dans le plan.
 * Le cadre porte deux graduations : en bas et à gauche, le repère local ; en haut et à
 * droite, MTM fuseau 7 (NAD83 (SCRS)) — les mêmes lignes, d’autres nombres.
 */
import { useState, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Txt } from "../../../../plateforme/texte";
import { repere, Axes, Quadrillage, Cote, Motifs, graduations } from "../../../../plateforme/plan";
import { useTaille, corps } from "../../../../plateforme/interactions";
import { nb, m, couple } from "../../../../plateforme/format";
import { azimut, directionCardinale, distance, type Point, type Rect } from "../../../../geometrie/plan";
import "./ch03.css";

export type NotionId = "position" | "coordonnees" | "repere" | "src" | "geometrie" | "relation";

/** Notions qui restent visibles avec une autre : des coordonnées se lisent sur les axes d’un repère ; une relation lie des positions. */
const LIEES: Partial<Record<NotionId, NotionId[]>> = { coordonnees: ["repere"], relation: ["position"] };

export interface NotionsDonnees {
  emprise: Rect;
  ecole: Rect;
  borne: { id: string; position: Point };
  arbres: { id: string; position: Point }[];
  /** L’arbre dont on montre les coordonnées, et la paire d’arbres de la relation. */
  sujet: string;
  relation: [string, string];
  /** Coordonnées MTM 7 de l’origine du repère local (axes parallèles au quadrillage MTM). */
  mtm: { E: number; N: number };
  notions: { id: NotionId; terme: string; texte: string }[];
  libelles: { src: string; repere: string; ecole: string; liste: string; plan: string };
}

export function Notions({ donnees: d, mode }: FigureProps<NotionsDonnees>) {
  const [epingle, setEpingle] = useState<NotionId | null>(null);
  const [survol, setSurvol] = useState<NotionId | null>(null);
  const actif = survol ?? epingle;
  const [ref, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  return (
    <div className="ch03-notions" data-mode={mode} data-actif={actif ?? undefined}>
      <div className="ch03-notions__plan" ref={ref}>
        {W > 60 && H > 60 && <Dessin d={d} W={W} H={H} actif={actif} pres={mode === "presentation"} />}
      </div>
      <ol className="ch03-notions__liste" aria-label={d.libelles.liste} onMouseLeave={() => setSurvol(null)}>
        {d.notions.map((n, i) => (
          <li key={n.id} data-actif={actif === n.id || undefined} onMouseEnter={() => setSurvol(n.id)}>
            <button type="button" aria-pressed={epingle === n.id} onClick={() => setEpingle((x) => (x === n.id ? null : n.id))} onFocus={() => setSurvol(n.id)} onBlur={() => setSurvol(null)} data-notion={n.id}>
              <i>{i + 1}</i>
              <b>{n.terme}</b>
            </button>
            <p>
              <Txt texte={n.texte} />
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Dessin({ d, W, H, actif, pres }: { d: NotionsDonnees; W: number; H: number; actif: NotionId | null; pres: boolean }) {
  const fs = pres ? Math.max(20, corps(W, "presentation")) : Math.max(16.5, corps(W, "exploration"));
  const fp = fs * 0.82;
  const em = d.emprise;
  const r = repere(em, W, H, { g: fs * 2.4, d: fs * 5.2, h: fs * 3.2, b: fs * 2.4 });
  const pas = r.k * 10 >= fs * 2.4 ? 10 : 20;
  const pasM = r.k * 20 >= fs * 5.2 ? 20 : 40;
  const ve = r.emprise;
  const [ox, oy] = r.pt(d.borne.position);
  const sujet = d.arbres.find((a) => a.id === d.sujet) ?? d.arbres[0];
  const [ax, ay] = r.pt(sujet.position);
  const a1 = d.arbres.find((a) => a.id === d.relation[0])!, a2 = d.arbres.find((a) => a.id === d.relation[1])!;
  const rel = `${m(distance(a1.position, a2.position))} · ${directionCardinale(azimut(a1.position, a2.position))}`;
  const E = d.ecole;
  const sb = fs * 0.6;
  const yHaut = r.y(ve.ymax), xDroite = r.x(ve.xmax);
  const xs = graduations(Math.ceil(ve.xmin / pasM) * pasM, ve.xmax - 4, pasM).filter((x) => x >= 0);
  const ys = graduations(Math.ceil(ve.ymin / pasM) * pasM, ve.ymax - 2, pasM).filter((y) => y >= 0);

  /** Un groupe lié à une notion : ressort quand elle est active, s’efface quand une autre l’est. */
  const N = (id: NotionId, children: ReactNode) => (
    <g className="ch03-n" data-notion={id} data-eteint={(actif && actif !== id && !LIEES[actif]?.includes(id)) || undefined} data-allume={actif === id || undefined}>
      {children}
    </g>
  );
  /**
   * Renvoi numéroté : un chiffre et un trait de rappel vers l’objet désigné. La cible est en
   * pixels ; le chiffre est placé à (dx, dy) corps de la cible, pour rester lisible à toute échelle.
   */
  const renvoi = (i: number, [x2, y2]: [number, number], dx: number, dy: number) => {
    const x1 = x2 + dx * fs, y1 = y2 + dy * fs;
    const lg = Math.hypot(x2 - x1, y2 - y1) || 1;
    const ux = (x2 - x1) / lg, uy = (y2 - y1) / lg;
    const depart = fs * 0.75, arret = fs * 0.3;
    return (
      <g className="ch03-renvoi">
        <path d={`M${x1 + ux * depart} ${y1 + uy * depart}L${x2 - ux * arret} ${y2 - uy * arret}`} className="ch03-renvoi__trait" />
        <text x={x1} y={y1 + fs * 0.42} textAnchor="middle" fontSize={fs * 1.15} className="ch03-renvoi__num pl-masque">
          {i}
        </text>
      </g>
    );
  };
  const P = sujet.position;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={d.libelles.plan} style={{ fontSize: fs }}>
      <Motifs id="ch03n" />
      <Quadrillage r={r} pas={10} />

      {/* 4 · système de référence de coordonnées : graduations MTM 7 du cadre (haut, droite) */}
      {N("src", <>
        <path d={`M${r.zone.g} ${yHaut}H${xDroite}V${r.zone.b}`} className="ch03-cadre" />
        {xs.map((x) => (
          <g key={"e" + x}>
            <path d={`M${r.x(x)} ${yHaut}v${-fs * 0.4}`} className="pl-axe" />
            <text x={r.x(x)} y={yHaut - fs * 0.6} textAnchor="middle" fontSize={fp} className="pl-gris">
              {nb(d.mtm.E + x)}
            </text>
          </g>
        ))}
        {ys.map((y) => (
          <g key={"n" + y}>
            <path d={`M${xDroite} ${r.y(y)}h${fs * 0.4}`} className="pl-axe" />
            <text x={xDroite + fs * 0.55} y={r.y(y) + fp * 0.35} fontSize={fp} className="pl-gris">
              {nb(d.mtm.N + y)}
            </text>
          </g>
        ))}
        <text x={r.zone.g} y={yHaut - fs * 1.9} fontSize={fp} className="pl-capitales-svg">
          {d.libelles.src}
        </text>
      </>)}

      {/* 5 · géométrie : un polygone (ses sommets) et des points */}
      {N("geometrie", <>
        <rect x={r.x(E.xmin)} y={r.y(E.ymax)} width={(E.xmax - E.xmin) * r.k} height={(E.ymax - E.ymin) * r.k} fill="url(#ch03n-hachures)" className="ch03-ecole ch03-ecole--donnee" />
        {[[E.xmin, E.ymin], [E.xmax, E.ymin], [E.xmax, E.ymax], [E.xmin, E.ymax]].map(([x, y], i) => (
          <rect key={i} x={r.x(x) - fs * 0.18} y={r.y(y) - fs * 0.18} width={fs * 0.36} height={fs * 0.36} className="pl-plein" />
        ))}
        <text x={r.x((E.xmin + E.xmax) / 2)} y={r.y((E.ymin + E.ymax) / 2) + fp * 0.35} textAnchor="middle" fontSize={fp} className="pl-capitales-svg pl-masque">
          {d.libelles.ecole}
        </text>
      </>)}

      {/* 3 · repère spatial : origine, axes orientés, unité */}
      {N("repere", <>
        <Axes r={r} origine={d.borne.position} pas={pas} fs={fs} longueurX={ve.xmax - 2} longueurY={ve.ymax - 2} />
        <path d={`M${ox} ${oy - sb}L${ox + sb * 0.87} ${oy + sb * 0.5}L${ox - sb * 0.87} ${oy + sb * 0.5}Z`} className="pl-creux" />
        <circle cx={ox} cy={oy} r={fs * 0.12} className="pl-plein" />
        <text x={ox - fs * 0.6} y={oy + fs * 1.5} textAnchor="end" fontSize={fp} className="pl-fort pl-masque">
          {d.borne.id}
        </text>
      </>)}

      {/* 2 · coordonnées : deux nombres lus sur les axes */}
      {N("coordonnees", <>
        <path d={`M${ax} ${ay}V${oy}M${ax} ${ay}H${ox}`} className="pl-rappel" />
        <text x={ax - fs * 0.7} y={ay - fs * 0.6} textAnchor="end" fontSize={fs} className="pl-fort pl-masque">
          {couple(P.x, P.y)}
        </text>
      </>)}

      {/* 6 · relation spatiale : calculée à partir des positions (information) */}
      {N("relation", <>
        <Cote r={r} a={a1.position} b={a2.position} texte={rel} fs={fs} derivee decalage={fs * 1.3} cote="droite" />
      </>)}

      {/* 1 · position physique : les arbres eux-mêmes */}
      {N("position", <>
        {d.arbres.map((a) => {
          const [x, y] = r.pt(a.position);
          return (
            <g key={a.id}>
              <circle cx={x} cy={y} r={fs * 0.36} className="pl-plein" />
              <text x={x - fs * 0.7} y={y + fs * 1.25} textAnchor="end" fontSize={fs} className="pl-fort pl-masque">
                {a.id}
              </text>
            </g>
          );
        })}
      </>)}

      {/* renvois numérotés, dans l’ordre de la liste */}
      <g className="ch03-renvois">
        {N("position", <>{renvoi(1, [ax, ay], 2.4, 1.3)}</>)}
        {N("coordonnees", <>{renvoi(2, [ax - fs * 4.5, ay - fs * 1], -1.7, -1.3)}</>)}
        {N("repere", <>{renvoi(3, [ox, oy], 2.2, -2.2)}</>)}
        {N("src", <>{renvoi(4, [r.x(40), yHaut], -1.6, 2.6)}</>)}
        {N("geometrie", <>{renvoi(5, r.pt({ x: E.xmax, y: E.ymin }), 2.4, 1.6)}</>)}
        {N("relation", <>{renvoi(6, [r.x(a2.position.x) + fs * 1.3, r.y(a2.position.y)], 2.2, -1.2)}</>)}
      </g>
    </svg>
  );
}
