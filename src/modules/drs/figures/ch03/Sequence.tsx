/**
 * Fig. 3.1 — De la valeur à la donnée à référence spatiale :
 *   0  une valeur (25), hors du plan ;
 *   1  une mesure (25 m) : une longueur, sans direction ni point de départ ;
 *   2  une relation spatiale (25 m au nord) : la direction est fixée, mais le vecteur peut se
 *      dessiner N’IMPORTE OÙ — copies fantômes ;
 *   3  une référence spatiale (25 m au nord d’un point identifiable) : une seule position ;
 *   4  une donnée à référence spatiale : un objet à cette position, et ses coordonnées dans le
 *      repère dont ce point est l’origine (recalculées : encre d’accent).
 * Textes et positions : `donnees` (contenu/ch03.ts).
 */
import { useState } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Etapes } from "../../../../plateforme/ui";
import { Txt, sansBalises } from "../../../../plateforme/texte";
import { repere, Axes, Quadrillage, Echelle } from "../../../../plateforme/plan";
import { useTaille, corps } from "../../../../plateforme/interactions";
import { nbSouple, couple } from "../../../../plateforme/format";
import { coordonneesDans, positionDepuis, type Point, type Rect } from "../../../../geometrie/plan";
import "./ch03.css";

export interface SequenceDonnees {
  valeur: number;
  unite: string;
  /** Déplacement décrit par la relation (m) : (0 ; 25) pour « 25 m au nord ». */
  deplacement: Point;
  etapes: { nom: string; notion: string; phrase: string }[];
  emprise: Rect;
  /** Le point identifiable (origine du repère local). */
  borne: { id: string; position: Point };
  /** L’objet localisé au dernier état. */
  objet: { id: string; nom: string };
  /** Origine du vecteur « libre » (état 2) et des copies fantômes. */
  libre: Point;
  fantomes: Point[];
  libelles: { horsPlan: string; plan: string; nord: string; etapes: string; notion: string };
}

const tr = (x: number, y: number, rot = 0, s = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot}deg) scale(${s.toFixed(4)})`;

export function Sequence({ donnees: d, mode, revelation }: FigureProps<SequenceDonnees>) {
  const pres = mode === "presentation";
  const n = d.etapes.length;
  const [etape, setEtape] = useState(0);
  const e = pres ? Math.max(0, Math.min(n - 1, revelation)) : etape;
  const [ref, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  const E = d.etapes[e];
  return (
    <div className="ch03-sequence" data-mode={mode} data-etat={e}>
      <div className="ch03-sequence__plan" ref={ref}>
        {W > 60 && H > 60 && <Dessin d={d} e={e} W={W} H={H} pres={pres} />}
      </div>
      {!pres && <Etapes libelle={d.libelles.etapes} etapes={d.etapes.map((x) => x.nom)} courant={etape} onChange={(i) => setEtape(Math.max(0, Math.min(n - 1, i)))} />}
      <div className="ch03-sequence__fiche" aria-live="polite">
        <p className="pl-capitales">
          {d.libelles.notion} {e + 1} / {n} · {E.notion}
        </p>
        <p className="ch03-sequence__phrase">
          <Txt texte={E.phrase} />
        </p>
      </div>
    </div>
  );
}

function Dessin({ d, e, W, H, pres }: { d: SequenceDonnees; e: number; W: number; H: number; pres: boolean }) {
  const fs = pres ? Math.max(20, corps(W, "presentation")) : Math.max(16.5, corps(W, "exploration"));
  const fp = fs * 0.82;
  const large = W >= H * 1.15;
  const bx1 = large ? Math.round(W * 0.27) : W;
  const by1 = large ? H : Math.round(H * 0.3);
  const marges = large ? { g: bx1 + fs * 2.4, d: fs * 0.8, h: fs * 2.2, b: fs * 2.3 } : { g: fs * 2.4, d: fs * 0.8, h: by1 + fs * 2.2, b: fs * 2.3 };
  const r = repere(d.emprise, W, H, marges);
  const pas = r.k * 10 >= fs * 2.4 ? 10 : 20;

  // bande « hors du plan »
  const sx0 = fs * 0.6, sx1 = bx1 - fs * (large ? 1.2 : 0.8);
  const ys = large ? H * 0.5 : by1 * 0.62;
  const lng = Math.hypot(d.deplacement.x, d.deplacement.y);
  const Lk = lng * r.k; // longueur du vecteur dans le plan (px)
  const u = Math.min(r.k, (sx1 - sx0 - fs * 0.8) / lng); // même échelle que le plan si la bande le permet
  const s1 = u / r.k;
  const hx0 = (sx0 + sx1) / 2 - (lng * u) / 2;
  const rot = (-Math.atan2(d.deplacement.y, d.deplacement.x) * 180) / Math.PI; // nord : −90°

  const queue = e <= 1 ? null : e === 2 ? d.libre : d.borne.position;
  const [qx, qy] = queue ? r.pt(queue) : [0, 0];
  const posVecteur = e <= 1 ? tr(hx0, ys, 0, s1) : tr(qx, qy, rot);
  const tete = positionDepuis(d.deplacement, d.borne.position);
  const [hx, hy] = r.pt(tete);
  const c = coordonneesDans(tete, d.borne.position);
  const [bx, by] = r.pt(d.borne.position);
  const sb = fs * 0.6;

  const F0 = Math.min(fs * 5.4, (sx1 - sx0) * 0.46);
  const k1 = (fs * 1.35) / F0;
  const largeurNombre = 1.06 * fs * 1.35;
  const posValeur = e === 0 ? tr((sx0 + sx1) / 2 + 0.52 * F0, ys + 0.18 * F0) : e === 1 ? tr((sx0 + sx1) / 2 + fs * 0.2, ys - fs * 0.85, 0, k1) : tr(qx + fs * 0.7 + largeurNombre, qy - Lk / 2 + fs * 0.4, 0, k1);
  const fleche = fs * 0.75;
  const nordX = r.zone.d - fs * 1.4, nordY = r.zone.h + fs * 0.6;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={sansBalises(d.etapes[e].phrase)} style={{ fontSize: fs }}>
      <defs>
        <marker id="ch03s-fleche" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" className="ch03-gris-plein" />
        </marker>
      </defs>

      {/* le plan */}
      <text x={r.zone.g} y={marges.h - fs * 0.9} fontSize={fp} className="pl-capitales-svg pl-gris">
        {d.libelles.plan}
      </text>
      <g className="ch03-plan" data-etat={e}>
        <Quadrillage r={r} pas={10} />
      </g>
      {/* le nord : la direction existe dès que la relation est énoncée */}
      <g className="ch03-anime" opacity={e >= 2 ? 1 : 0} aria-hidden="true">
        <path d={`M${nordX} ${nordY + fs * 2.6}V${nordY}M${nordX - fs * 0.35} ${nordY + fs * 0.7}L${nordX} ${nordY}L${nordX + fs * 0.35} ${nordY + fs * 0.7}`} className="pl-trait pl-trait--fort" />
        <text x={nordX - fs * 0.6} y={nordY + fs * 1.7} textAnchor="end" fontSize={fs} className="pl-fort pl-masque">
          {d.libelles.nord}
        </text>
      </g>

      {/* état 2 : la même relation, dessinée n’importe où */}
      <g className="ch03-anime" opacity={e === 2 ? 1 : 0} aria-hidden="true">
        {d.fantomes.map((f, i) => {
          const [fx, fy] = r.pt(f);
          const [gx, gy] = r.pt(positionDepuis(d.deplacement, f));
          return (
            <g key={i} className="ch03-fantome">
              <path d={`M${fx} ${fy}L${gx} ${gy}`} className="ch03-fantome__trait" markerEnd="url(#ch03s-fleche)" />
              <circle cx={fx} cy={fy} r={fs * 0.26} className="ch03-fantome__queue" />
            </g>
          );
        })}
      </g>

      {/* états 3–4 : le point identifiable, le coin du terrain */}
      <g className="ch03-anime" opacity={e >= 3 ? 1 : 0} aria-hidden={e < 3 || undefined}>
        <path d={`M${bx} ${r.zone.h}V${by}H${r.zone.d}`} className="pl-contexte" />
        <path d={`M${bx} ${by - sb}L${bx + sb * 0.87} ${by + sb * 0.5}L${bx - sb * 0.87} ${by + sb * 0.5}Z`} className="pl-creux" />
        <circle cx={bx} cy={by} r={fs * 0.12} className="pl-plein" />
        <text x={bx - fs * 0.6} y={by + fs * 1.5} textAnchor="end" fontSize={fs} className="pl-fort pl-masque">
          {d.borne.id}
        </text>
      </g>
      {/* état 4 : le repère dont ce point est l’origine, l’objet, ses coordonnées */}
      <g className="ch03-anime" opacity={e >= 4 ? 1 : 0} aria-hidden={e < 4 || undefined}>
        <Axes r={r} origine={d.borne.position} pas={pas} fs={fs} />
      </g>

      {/* hors du plan */}
      {large ? <path d={`M${bx1} ${fs * 0.4}V${H - fs * 0.4}`} className="ch03-lisiere" /> : <path d={`M${fs * 0.4} ${by1}H${W - fs * 0.4}`} className="ch03-lisiere" />}
      <text x={sx0} y={fs * 1.1} fontSize={fp} className="pl-capitales-svg pl-gris">
        {d.libelles.horsPlan}
      </text>
      <g className="ch03-anime" opacity={e === 1 ? 1 : 0} aria-hidden="true">
        <Echelle r={{ ...r, k: u }} metres={10} x={hx0} y={ys + fs * 2.6} fs={fs} />
      </g>

      {/* le vecteur : une longueur, puis une relation orientée, puis rattachée */}
      <g className="ch03-anime" style={{ transform: posVecteur }} opacity={e >= 1 ? 1 : 0} aria-hidden="true">
        <line x1={0} y1={0} x2={Lk - (e >= 2 ? fleche * 0.6 : 0)} y2={0} className="ch03-vecteur" />
        <g className="ch03-anime" opacity={e === 1 ? 1 : 0}>
          <line x1={0} y1={-fs * 0.45 / s1} x2={0} y2={fs * 0.45 / s1} className="ch03-vecteur__bout" />
          <line x1={Lk} y1={-fs * 0.45 / s1} x2={Lk} y2={fs * 0.45 / s1} className="ch03-vecteur__bout" />
        </g>
        <path d={`M${Lk - fleche} ${-fleche * 0.5}L${Lk} 0L${Lk - fleche} ${fleche * 0.5}Z`} className="pl-plein ch03-anime" opacity={e >= 2 ? 1 : 0} />
        <circle cx={0} cy={0} r={fs * 0.3} className="pl-creux ch03-anime" opacity={e === 2 ? 1 : 0} />
      </g>
      <g className="ch03-anime" style={{ transform: posValeur }}>
        <text x={0} y={0} textAnchor="end" fontSize={F0} className="ch03-nombre pl-masque">
          {nbSouple(d.valeur)}
        </text>
        <text x={F0 * 0.2} y={0} fontSize={F0} className="ch03-nombre pl-masque ch03-anime" opacity={e >= 1 ? 1 : 0}>
          {d.unite}
        </text>
      </g>

      {/* état 4 : l’objet et ses coordonnées (recalculées dans le repère local : information) */}
      <g className="ch03-anime" opacity={e >= 4 ? 1 : 0} aria-hidden={e < 4 || undefined}>
        <rect x={hx - fs * 0.38} y={hy - fs * 0.38} width={fs * 0.76} height={fs * 0.76} className="pl-plein" />
        <text x={hx + fs * 0.8} y={hy - fs * 0.35} fontSize={fs} className="pl-masque">
          <tspan className="pl-fort">{d.objet.id}</tspan> {d.objet.nom}
        </text>
        <text x={hx + fs * 0.8} y={hy + fs * 1.05} fontSize={fs} className="pl-derive-texte pl-fort pl-masque ch03-seq-coord">
          {couple(c.x, c.y)}
        </text>
      </g>
      {/* état 3 : la seule position possible */}
      <circle cx={hx} cy={hy} r={fs * 0.55} className="pl-creux ch03-anime" opacity={e === 3 ? 1 : 0} />
    </svg>
  );
}
