/**
 * Fig. 2.1 — Une valeur prend son sens.
 *
 * La même valeur, 12, reçoit son contexte état par état, et chaque ajout se lit comme une
 * variable visuelle de Bertin :
 *   0  hors du plan, la valeur n’a ni unité ni place ;
 *   1  l’unité en fait une LONGUEUR, posée sur une règle graduée (taille) ;
 *   2  la grandeur la redresse en HAUTEUR (orientation) ;
 *   3  l’objet la rattache à une entité : un point (implantation ponctuelle) et sa hauteur ;
 *   4  l’identifiant et la date en font une observation : une place sur l’axe du temps ;
 *   5  la localisation fait ENTRER l’entité dans le plan du site, à ses coordonnées ;
 *   6  une question, et l’information qui y répond (encre d’accent).
 * À côté, l’enregistrement tel qu’il s’écrit : une ligne de table qui gagne ses champs.
 * Textes et valeurs : `donnees` (contenu/ch02.ts). Données à l’encre noire ; information à l’accent.
 */
import { useState } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Etapes } from "../../../../plateforme/ui";
import { Txt, sansBalises } from "../../../../plateforme/texte";
import { repere, Axes, Quadrillage, Cote, Motifs } from "../../../../plateforme/plan";
import { useTaille, corps } from "../../../../plateforme/interactions";
import { nbSouple, m, couple } from "../../../../plateforme/format";
import { pointLePlusProcheRect, distance, type Point, type Rect } from "../../../../geometrie/plan";
import "./ch02.css";

export interface ValeurDonnees {
  /** La valeur numérique de départ (12) et son unité (« m »). */
  valeur: number;
  unite: string;
  /** Les états successifs : nom court (pas à pas) et phrase telle qu’elle s’écrit. */
  etapes: { nom: string; phrase: string }[];
  /** Champs de l’enregistrement, dans l’ordre de la table ; `etape` : état où le champ apparaît. */
  champs: { nom: string; valeur: string; etape: number }[];
  /** Nom de l’objet (« érable à sucre ») et son identifiant (« A »). */
  objet: string;
  identifiant: string;
  /** Date de la mesure (AAAA-MM-JJ), sa forme courte, et les initiales des douze mois. */
  date: { iso: string; texte: string; mois: string[] };
  /** Position de l’entité dans le repère local (m). */
  position: Point;
  terrain: Rect;
  /** Emprise du bâtiment, mise en relation au dernier état. */
  ecole: Rect;
  libelles: {
    horsPlan: string;
    plan: string;
    longueur: string;
    hauteur: string;
    temps: string;
    borne: string;
    ecole: string;
    enregistrement: string;
    information: string;
    etapes: string;
  };
  /** L’information (dernier état) : réponse à la question, calculée dans le contenu. */
  information: string;
}

/** Fraction de l’année écoulée à une date ISO (milieu de journée). */
export function fractionAnnee(iso: string): { annee: number; f: number; mois: number[] } {
  const [a, mo, j] = iso.split("-").map(Number);
  const debut = Date.UTC(a, 0, 1), fin = Date.UTC(a + 1, 0, 1);
  const f = (Date.UTC(a, mo - 1, j, 12) - debut) / (fin - debut);
  const mois = Array.from({ length: 13 }, (_, i) => (Date.UTC(a, i, 1) - debut) / (fin - debut));
  return { annee: a, f, mois };
}

const tr = (x: number, y: number, rot = 0, s = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot}deg) scale(${s})`;

export function Valeur({ donnees: d, mode, revelation }: FigureProps<ValeurDonnees>) {
  const pres = mode === "presentation";
  const n = d.etapes.length;
  const [etape, setEtape] = useState(0);
  const e = pres ? Math.max(0, Math.min(n - 1, revelation)) : etape;
  const [ref, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  const pret = W > 60 && H > 60;
  const phrase = d.etapes[e].phrase;
  /** Les champs ajoutés à l’étape « localisation » relèvent de la référence spatiale (bleu). */
  const etapeLieu = d.etapes.findIndex((x) => /locali/i.test(x.nom));

  return (
    <div className="ch02-valeur" data-mode={mode} data-etat={e}>
      <div className="ch02-valeur__plan" ref={ref}>
        {pret && <Dessin d={d} e={e} W={W} H={H} pres={pres} />}
      </div>
      {!pres && <Etapes libelle={d.libelles.etapes} etapes={d.etapes.map((x) => x.nom)} courant={etape} onChange={(i) => setEtape(Math.max(0, Math.min(n - 1, i)))} />}
      <div className="ch02-valeur__fiche">
        <p className="ch02-valeur__phrase" aria-live="polite" data-question={e === n - 1 || undefined}>
          <Txt texte={phrase} />
        </p>
        <div className="ch02-valeur__enregistrement">
          <p className="pl-capitales pl-gris">{d.libelles.enregistrement}</p>
          <dl className="ch02-champs">
            {d.champs
              .filter((c) => c.etape <= e)
              .map((c) => (
                <div key={c.nom} data-nouveau={c.etape === e || undefined} data-ton={c.etape === etapeLieu ? "reference" : undefined}>
                  <dt>{c.nom}</dt>
                  <dd>
                    <Txt texte={c.valeur} />
                  </dd>
                </div>
              ))}
          </dl>
        </div>
        <p className="ch02-valeur__information" data-visible={e === n - 1 || undefined} aria-hidden={e !== n - 1 || undefined}>
          <span className="pl-capitales">{d.libelles.information}</span> <Txt texte={d.information} />
        </p>
      </div>
    </div>
  );
}

function Dessin({ d, e, W, H, pres }: { d: ValeurDonnees; e: number; W: number; H: number; pres: boolean }) {
  // corps : jamais sous 16 px projeté, ni sous 13,5 px en lecture (étiquettes à 0,82 × fs)
  const fs = pres ? Math.max(20, corps(W, "presentation")) : Math.max(16.5, corps(W, "exploration"));
  const fp = fs * 0.82;
  const large = W >= H * 1.15;

  // ── la bande « hors du plan »
  const bx1 = large ? Math.round(W * 0.37) : W;
  const by1 = large ? H : Math.round(H * 0.47);
  const sx0 = fs * 0.6, sx1 = bx1 - fs * (large ? 1.6 : 0.8);
  const sy0 = fs * 2.2, gyMax = by1 - fs * 3.3;
  const vx = sx0 + fs * 2.2; // axe des hauteurs
  const u = Math.max(0.5, Math.min((gyMax - sy0 - fs * 3.4) / 12.6, (sx1 - sx0 - fs * 1.4) / 14)); // px par mètre, le même dans les deux sens
  const L = d.valeur * u;
  // le sol : la composition (hauteur + étiquettes au-dessus, axe du temps au-dessous) est centrée dans la bande
  const gy = Math.min(gyMax, (sy0 + by1) / 2 + (13.4 * u + fs * 6.2) / 2 - fs * 3);
  const hx0 = sx0 + fs * 0.4; // règle horizontale (état 1)
  const xc = (vx + sx1) / 2;
  const t = fractionAnnee(d.date.iso);
  const tx0 = vx, tx1 = sx1;
  const xd = tx0 + t.f * (tx1 - tx0);
  const xb = e >= 4 ? xd : xc;
  const pasH = 2 * u >= fs * 1.6 ? 2 : 5;
  const pasV = 2 * u >= fs * 1.3 ? 2 : 5;
  const ecartMois = (tx1 - tx0) / 12;
  const pasMois = ecartMois >= fp * 1.25 ? 1 : ecartMois * 3 >= fp * 1.25 ? 3 : 6;

  // ── le plan du site (repère local)
  const T = d.terrain;
  const emp: Rect = { xmin: T.xmin - 6, xmax: T.xmax + 6, ymin: T.ymin - 6, ymax: T.ymax + 5 };
  const marges = large ? { g: bx1 + fs * 2.6, d: fs * 0.8, h: fs * 2.4, b: fs * 2.3 } : { g: fs * 2.6, d: fs * 0.8, h: by1 + fs * 2.4, b: fs * 2.3 };
  const r = repere(emp, W, H, marges);
  const pasP = r.k * 10 >= fs * 2.4 ? 10 : 20;
  const [ax, ay] = r.pt(d.position);
  const [ox, oy] = r.pt({ x: 0, y: 0 });
  const proche = pointLePlusProcheRect(d.position, d.ecole);
  const dEcole = distance(d.position, proche);
  const chute = { x: d.position.x, y: d.position.y - d.valeur }; // la hauteur couchée vers le bâtiment (hypothèse de chute)
  const [cx2, cy2] = r.pt(chute);
  const sb = fs * 0.62;

  // ── la valeur elle-même : un seul objet qui voyage
  const F0 = Math.min(fs * 5.4, (sx1 - sx0) * 0.44);
  const k1 = (fs * 1.4) / F0;
  const posValeur = e === 0 ? tr((sx0 + sx1) / 2 + 0.52 * F0, (sy0 + gy) / 2 + 0.35 * F0) : e === 1 ? tr(hx0 + L / 2 + fs * 0.1, gy - fs * 0.85, 0, k1) : tr(xb + fs * 0.1, gy - L - fs * 0.7, 0, k1);
  const posBarre = e <= 1 ? tr(hx0, gy) : tr(xb, gy, -90);

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={sansBalises(d.etapes[e].phrase)} style={{ fontSize: fs }}>
      <Motifs id="ch02" />

      {/* ═══ le plan du site */}
      <g className="ch02-plan" data-actif={e >= 5 || undefined}>
        <text x={r.zone.g} y={marges.h - fs * 0.9} fontSize={fp} className="pl-capitales-svg pl-gris">
          {d.libelles.plan}
        </text>
        <Quadrillage r={r} pas={10} />
        <g className="ch02-anime ch02-origine" opacity={e >= 5 ? 1 : 0}>
          <Axes r={r} pas={pasP} fs={fs} longueurX={emp.xmax - 1} longueurY={emp.ymax - 1} />
          <path d={`M${ox} ${oy - sb}L${ox + sb * 0.87} ${oy + sb * 0.5}L${ox - sb * 0.87} ${oy + sb * 0.5}Z`} className="pl-creux" />
          <circle cx={ox} cy={oy} r={fs * 0.13} className="pl-plein" />
          <text x={ox - fs * 0.5} y={oy + fs * 1.5} textAnchor="end" fontSize={fp} className="pl-fort">
            {d.libelles.borne}
          </text>
        </g>

        {/* état 6 : le bâtiment, la hauteur couchée vers lui, la distance calculée */}
        <g className="ch02-anime" opacity={e >= 6 ? 1 : 0} aria-hidden={e < 6 || undefined}>
          <rect x={r.x(d.ecole.xmin)} y={r.y(d.ecole.ymax)} width={(d.ecole.xmax - d.ecole.xmin) * r.k} height={(d.ecole.ymax - d.ecole.ymin) * r.k} fill="url(#ch02-hachures)" className="ch02-ecole" />
          <text x={r.x((d.ecole.xmin + d.ecole.xmax) / 2)} y={r.y(d.ecole.ymin) + fs * 1.25} textAnchor="middle" fontSize={fp} className="pl-capitales-svg pl-masque">
            {d.libelles.ecole}
          </text>
          <path d={`M${ax} ${ay}V${cy2}M${cx2 - fs * 0.35} ${cy2}h${fs * 0.7}`} className="ch02-chute" />
          <text x={ax - fs * 0.55} y={(ay + cy2) / 2 + fs * 0.35} textAnchor="end" fontSize={fp} className="pl-masque">
            {m(d.valeur)}
          </text>
          {e >= 6 && <Cote r={r} a={d.position} b={proche} texte={m(dEcole)} fs={fs} derivee decalage={-fs * 1.2} cote="gauche" />}
        </g>

        {/* état 5 : l’entité entre dans le plan, à ses coordonnées — le point part du pied de la barre */}
        <path d={`M${ax} ${ay}V${oy}M${ax} ${ay}H${ox}`} className="pl-rappel ch02-anime" opacity={e === 5 ? 1 : 0} />
        <g className="ch02-anime" style={{ transform: e >= 5 ? tr(ax, ay) : tr(xd, gy) }} opacity={e >= 5 ? 1 : 0} aria-hidden={e < 5 || undefined}>
          <circle cx={0} cy={0} r={fs * 0.38} className="pl-plein" />
          <text x={fs * 0.6} y={-fs * 0.55} fontSize={fs} className="pl-fort pl-masque">
            {d.identifiant}
          </text>
          <text x={-fs * 0.6} y={-fs * 0.6} textAnchor="end" fontSize={fp} className="pl-masque">
            {couple(d.position.x, d.position.y)}
          </text>
        </g>
      </g>

      {/* ═══ la bande « hors du plan » */}
      {large ? <path d={`M${bx1} ${fs * 0.4}V${H - fs * 0.4}`} className="ch02-lisiere" /> : <path d={`M${fs * 0.4} ${by1}H${W - fs * 0.4}`} className="ch02-lisiere" />}
      <text x={sx0} y={fs * 1.1} fontSize={fp} className="pl-capitales-svg pl-gris">
        {d.libelles.horsPlan}
      </text>

      {/* règle des longueurs (état 1) */}
      <g className="ch02-anime" opacity={e === 1 ? 1 : 0} aria-hidden="true">
        <path d={`M${hx0} ${gy}H${hx0 + 14 * u}`} className="pl-axe" />
        {Array.from({ length: 15 }, (_, i) => (
          <path key={i} d={`M${hx0 + i * u} ${gy}v${i % pasH === 0 ? fs * 0.45 : fs * 0.22}`} className="pl-axe" />
        ))}
        {Array.from({ length: 15 }, (_, i) =>
          i % pasH === 0 ? (
            <text key={i} x={hx0 + i * u} y={gy + fs * 1.35} textAnchor="middle" fontSize={fp}>
              {i}
            </text>
          ) : null,
        )}
        <text x={hx0 + 14 * u} y={gy + fs * 2.6} textAnchor="end" fontSize={fp} className="pl-gris">
          {d.libelles.longueur} (m)
        </text>
      </g>

      {/* axe des hauteurs (états 2 et suivants) */}
      <g className="ch02-anime" opacity={e >= 2 ? 1 : 0} aria-hidden="true">
        <path d={`M${vx} ${gy}V${gy - 13.4 * u}`} className="pl-axe" />
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M${vx} ${gy - i * u}h${i % pasV === 0 ? -fs * 0.4 : -fs * 0.2}`} className="pl-axe" />
        ))}
        {Array.from({ length: 14 }, (_, i) =>
          i % pasV === 0 ? (
            <text key={i} x={vx - fs * 0.55} y={gy - i * u + fp * 0.35} textAnchor="end" fontSize={fp}>
              {i}
            </text>
          ) : null,
        )}
        <text x={sx0} y={gy - 13.4 * u - fs * 0.6} fontSize={fp} className="pl-gris">
          {d.libelles.hauteur} (m)
        </text>
        <path d={`M${vx} ${gy - L}H${xb}`} className="pl-rappel" />
      </g>
      {/* le sol (états 2 et 3), puis l’axe du temps (état 4 et suivants) */}
      <path d={`M${sx0} ${gy}H${sx1}`} className="pl-contexte ch02-anime" opacity={e === 2 || e === 3 ? 1 : 0} />
      <g className="ch02-anime" opacity={e >= 4 ? 1 : 0} aria-hidden={e < 4 || undefined}>
        <path d={`M${tx0} ${gy}H${tx1}`} className="pl-axe" />
        {t.mois.map((f, i) => (
          <path key={i} d={`M${tx0 + f * (tx1 - tx0)} ${gy}v${fs * 0.32}`} className="pl-axe" />
        ))}
        {d.date.mois.map((mo, i) =>
          i % pasMois === 0 ? (
            <text key={i} x={tx0 + ((t.mois[i] + t.mois[i + 1]) / 2) * (tx1 - tx0)} y={gy + fs * 1.2} textAnchor="middle" fontSize={fp} className="pl-gris">
              {mo}
            </text>
          ) : null,
        )}
        <path d={`M${xd} ${gy}V${gy + fs * 0.5}`} className="pl-trait pl-trait--fort" />
        <text x={Math.min(xd, tx1 - fs * 3.2)} y={gy + fs * 2.6} textAnchor="middle" fontSize={fp} className="pl-fort">
          {d.date.texte}
        </text>
        <text x={tx1} y={gy - fs * 0.55} textAnchor="end" fontSize={fp} className="pl-gris">
          {d.libelles.temps}
        </text>
      </g>

      {/* la barre : une longueur, puis une hauteur, portée par un point */}
      <g className="ch02-anime" style={{ transform: posBarre }} opacity={e >= 1 ? 1 : 0} aria-hidden="true">
        <line x1={0} y1={0} x2={L} y2={0} className="ch02-barre" />
        <line x1={L} y1={-fs * 0.42} x2={L} y2={fs * 0.42} className="pl-trait pl-trait--fort" />
        <circle cx={0} cy={0} r={fs * 0.4} className="pl-plein ch02-anime" opacity={e >= 3 ? 1 : 0} />
      </g>
      {/* l’objet et son identifiant */}
      <g className="ch02-anime" style={{ transform: tr(xb, gy - L - fs * 2.15) }} opacity={e >= 3 ? 1 : 0} aria-hidden={e < 3 || undefined}>
        <text x={0} y={0} textAnchor="middle" fontSize={fs} className="pl-masque">
          {e >= 4 && (
            <>
              <tspan className="pl-fort">{d.identifiant}</tspan>
              {"  ·  "}
            </>
          )}
          {d.objet}
        </text>
      </g>
      {/* la valeur */}
      <g className="ch02-anime" style={{ transform: posValeur }}>
        <text x={0} y={0} textAnchor="end" fontSize={F0} className="ch02-nombre pl-masque">
          {nbSouple(d.valeur)}
        </text>
        <text x={F0 * 0.2} y={0} fontSize={F0} className="ch02-nombre ch02-anime" opacity={e >= 1 ? 1 : 0}>
          {d.unite}
        </text>
      </g>
    </svg>
  );
}
