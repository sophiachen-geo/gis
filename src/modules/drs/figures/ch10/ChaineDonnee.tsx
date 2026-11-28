/**
 * Fig. ch10-chaine — de l’observation à l’information géographique, et retour.
 * Six étapes sur une même figure : la mesure au clinomètre (coupe verticale), l’enregistrement
 * localisé dans un repère (plan), l’intégration d’une autre couche, l’analyse (distance, zone
 * tampon, intersection), l’information produite, puis cette information devenue un attribut
 * — une donnée — pour une nouvelle analyse (requête attributaire).
 * Encre noire = données ; encre d’accent (doublée d’un tireté ou d’un mot) = information.
 * Une ligne de rappel relie la fiche (table d’attributs) à la géométrie de l’entité concernée.
 * Présentation : révélation r = étape r.
 */
import { useRef, useState, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Axes, Cote, Motifs, Quadrillage, repere, type Repere } from "../../../../plateforme/plan";
import { corps, useTaille } from "../../../../plateforme/interactions";
import { couple, m, nb, nbSouple, INSEC } from "../../../../plateforme/format";
import type { Rect } from "../../../../geometrie/plan";
import { exposition } from "../../../../geometrie/exposition";
import { partieAPortee } from "../ch09/qualite";
import { GrainInfo, MarqueConclusion, TraitRappel, corpsMin, useIdSvg, useRappel } from "../ch09/commun";
import "../ch09/ch09.css";
import "./ch10.css";

export interface DonneesChaine10 {
  arbre: {
    id: string;
    essence: string;
    nomCommun: string;
    nomLatin: string;
    hauteur: number;
    dateMesure: string;
    dateMesureTexte: string;
    methode: string;
    /** Distance horizontale entre l’observateur et le tronc (m). */
    distanceVisee: number;
    /** Hauteur de l’œil de l’observateur (m) — valeur d’illustration. */
    hauteurOeil: number;
    position: { x: number; y: number };
  };
  batiment: { id: string; nom: string; usage: string; etages: number; emprise: Rect };
  origineMTM7: { E: number; N: number };
  /** Emprise du plan (m, repère local). */
  emprise: Rect;
  etapes: { court: string; titre: string; texte: string; nature: "donnee" | "information" }[];
  textes: {
    axe: string;
    coupe: string;
    plan: string;
    sol: string;
    oeil: string;
    visee: string;
    origine: string;
    grandeur: string;
    objet: string;
    date: string;
    methode: string;
    coucheArbres: string;
    coucheBatiments: string;
    champs: { id: string; essence: string; hauteur: string; date: string; geometrie: string; nom: string; usage: string; etages: string; atteinte: string };
    src: string;
    srcLocal: string;
    srcMTM: string;
    point: string;
    polygone: string;
    analyse: { distance: string; tampon: string; intersection: string; oui: string };
    information: string;
    jugement: string;
    oui: string;
    genealogie: string;
    requete: string;
    resultatRequete: string;
    surPlan: { information: string; selection: string };
  };
}

export function ChaineDonnee({ donnees: d, mode, revelation }: FigureProps<DonneesChaine10>) {
  const pres = mode === "presentation";
  const [etapeLocale, setEtape] = useState(0);
  const n = d.etapes.length;
  const etape = pres ? Math.max(0, Math.min(n - 1, revelation)) : etapeLocale;
  const e = d.etapes[etape];
  const t = d.textes;
  const a = d.arbre;

  const racine = useRef<HTMLDivElement>(null);
  const cible = useRef<HTMLElement | null>(null);
  const [planRef, taille] = useTaille<HTMLDivElement>();
  const fs = corps(taille.largeur, mode);
  const fsAxes = Math.max(fs, corpsMin(mode) / 0.82);
  const ids = useIdSvg("ch10c");
  const r = repere(d.emprise, taille.largeur, taille.hauteur, { g: fsAxes * 2.4, d: fs * 0.5, h: fs * 0.6, b: fsAxes * 2.3 });
  const res = exposition({ id: a.id, essence: a.essence, hauteur: a.hauteur, position: a.position }, d.batiment.emprise);
  const portee = partieAPortee({ id: a.id, essence: a.essence, hauteur: a.hauteur, position: a.position }, d.batiment.emprise);

  /** Point du plan visé par la ligne de rappel, selon l’étape (null : pas de rappel). */
  const pointVise = (): [number, number] | null => {
    if (etape === 1 || etape === 5) return r.pt(a.position);
    if (etape === 2) return r.pt({ x: d.batiment.emprise.xmin, y: d.batiment.emprise.ymax });
    if (etape === 4) return r.pt(res.pointProche);
    return null;
  };
  const ligne = useRappel(
    racine,
    (rr) => {
      const p = pointVise();
      if (!p || !cible.current || !planRef.current) return null;
      const c = cible.current.getBoundingClientRect();
      const pl = planRef.current.getBoundingClientRect();
      const x2 = pl.left - rr.left + p[0], y2 = pl.top - rr.top + p[1];
      const x1 = c.left - rr.left - 4, y1 = c.top - rr.top + c.height / 2;
      return [[x1, y1], [x2, y2]];
    },
    [etape, taille.largeur, taille.hauteur],
  );
  const viser = (el: HTMLElement | null) => {
    cible.current = el;
  };

  const E = d.origineMTM7.E + a.position.x, N = d.origineMTM7.N + a.position.y;

  return (
    <div className={"ch10-c" + (pres ? " ch10-c--pres" : "")} ref={racine}>
      <Axe etapes={d.etapes} courant={etape} pres={pres} onChange={setEtape} libelle={t.axe} />
      <div className="ch10-c__plan" ref={planRef}>
        {taille.largeur > 0 &&
          (etape === 0 ? (
            <Coupe d={d} largeur={taille.largeur} hauteur={taille.hauteur} fs={fs} fsAxes={fsAxes} />
          ) : (
            <svg width={taille.largeur} height={taille.hauteur} role="img" aria-label={`${t.plan} — ${e.titre}`} style={{ fontSize: fs }}>
              <Motifs id={ids} />
              <defs>
                <GrainInfo id={`${ids}-grain`} pas={5} />
              </defs>
              <Quadrillage r={r} pas={10} />
              <Axes r={r} pas={10} fs={fsAxes} nom={t.origine} longueurX={Math.min(r.emprise.xmax, d.emprise.xmax) - 2} longueurY={Math.min(r.emprise.ymax, d.emprise.ymax) - 2} />
              {etape >= 2 && <Batiment r={r} b={d.batiment} ids={ids} fs={fs} />}
              {etape >= 3 && (
                <g className={etape === 5 ? "ch10-c__recul" : undefined}>
                  <circle cx={r.x(a.position.x)} cy={r.y(a.position.y)} r={a.hauteur * r.k} className={etape === 5 ? "pl-contexte ch09-trait-tirete" : "pl-derive-zone"} />
                  {etape < 5 && <Cote r={r} a={a.position} b={res.pointProche} texte={m(res.distance, 1)} fs={fs} derivee cote="droite" />}
                </g>
              )}
              {etape === 4 && (
                <g>
                  <path d={portee.polygone.map((p, i) => `${i ? "L" : "M"}${r.x(p.x)} ${r.y(p.y)}`).join("") + "Z"} fill={`url(#${ids}-grain)`} className="ch09-bande" />
                  <path d={portee.polygone.map((p, i) => `${i ? "L" : "M"}${r.x(p.x)} ${r.y(p.y)}`).join("") + "Z"} className="pl-derive-trait" />
                  <MarqueConclusion x={r.x(res.pointProche.x)} y={r.y(res.pointProche.y)} conclusion={res.atteintePossible ? "certaine" : "exclue"} taille={fs * 0.45} />
                  <text x={r.x((d.batiment.emprise.xmin + d.batiment.emprise.xmax) / 2)} y={r.y(d.batiment.emprise.ymin) + fs * 1.3} textAnchor="middle" fontSize={fs} className="pl-derive-texte pl-fort pl-masque">
                    {t.surPlan.information}
                  </text>
                </g>
              )}
              <Arbre r={r} a={a} fs={fs} etape={etape} t={t} />
            </svg>
          ))}
      </div>

      <div className="ch10-c__fiche" aria-live="polite">
        <p className="pl-capitales ch10-c__etape" data-nature={e.nature}>
          {etape + 1} · {e.titre}
        </p>
        {etape === 0 && (
          <>
            <p className="ch10-c__valeur">
              {nbSouple(a.hauteur)}
              <span>{INSEC}m</span>
            </p>
            <Lecture
              items={[
                [t.grandeur, t.champs.hauteur],
                [t.objet, <>{a.nomCommun} (<i>{a.nomLatin}</i>), {a.id}</>],
                [t.date, a.dateMesureTexte],
                [t.methode, a.methode],
              ]}
            />
          </>
        )}
        {(etape === 1 || etape === 5) && (
          <TableArbre a={a} t={t} viser={viser} etape={etape} pres={pres} />
        )}
        {etape === 1 && (
          <Lecture
            items={[
              [t.src, t.srcLocal],
              [t.srcMTM, <>E{INSEC}{nb(E, 0)}{INSEC}m<br />N{INSEC}{nb(N, 0)}{INSEC}m</>],
            ]}
          />
        )}
        {etape === 2 && (
          <>
            <TableArbre a={a} t={t} etape={etape} pres={pres} />
            <div className="pl-tableau-cadre">
              <table className="pl-tableau ch10-c__table">
                <caption>{t.coucheBatiments}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t.champs.id}</th>
                    <th scope="col">{t.champs.nom}</th>
                    <th scope="col">{t.champs.usage}</th>
                    <th scope="col" className="pl-num">{t.champs.etages}</th>
                    <th scope="col">{t.champs.geometrie}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr aria-selected="true">
                    <th scope="row" ref={viser}>{d.batiment.id}</th>
                    <td>{d.batiment.nom}</td>
                    <td>{d.batiment.usage}</td>
                    <td className="pl-num">{d.batiment.etages}</td>
                    <td>
                      {t.polygone} {m(d.batiment.emprise.xmax - d.batiment.emprise.xmin)} × {m(d.batiment.emprise.ymax - d.batiment.emprise.ymin)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
        {etape === 3 && (
          <dl className="pl-lecture ch10-c__analyse">
            <div>
              <dt>{t.analyse.distance}</dt>
              <dd className="pl-info">{m(res.distance, 1)}</dd>
            </div>
            <div>
              <dt>{t.analyse.tampon}</dt>
              <dd className="pl-info">{m(a.hauteur, 1)}</dd>
            </div>
            <div>
              <dt>{t.analyse.intersection}</dt>
              <dd className="pl-info">
                {res.atteintePossible ? t.analyse.oui : "—"} ({m(res.distance, 1)} ≤ {m(a.hauteur, 1)})
              </dd>
            </div>
          </dl>
        )}
        {etape === 4 && (
          <>
            <p className="ch10-c__information" ref={viser}>
              {t.information}
            </p>
            <p className="ch10-c__jugement">{t.jugement}</p>
          </>
        )}
        {etape === 5 && (
          <>
            <p className="ch10-c__genealogie">{t.genealogie}</p>
            <p className="ch10-c__requete">
              <span>{t.requete}</span> <b className="pl-info">{t.resultatRequete}</b>
            </p>
          </>
        )}
        {!pres && <p className="ch10-c__texte">{e.texte}</p>}
      </div>
      <TraitRappel ligne={ligne} />
    </div>
  );
}

function Lecture({ items }: { items: [ReactNode, ReactNode][] }) {
  return (
    <dl className="pl-lecture ch10-c__lecture">
      {items.map(([l, v], i) => (
        <div key={i}>
          <dt>{l}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

function TableArbre({ a, t, viser, etape, pres }: { a: DonneesChaine10["arbre"]; t: DonneesChaine10["textes"]; viser?: (el: HTMLElement | null) => void; etape: number; pres: boolean }) {
  const derive = etape === 5;
  const reduite = derive || pres;
  return (
    <div className="pl-tableau-cadre">
      <table className="pl-tableau ch10-c__table">
        <caption>{t.coucheArbres}</caption>
        <thead>
          <tr>
            <th scope="col">{t.champs.id}</th>
            {!reduite && <th scope="col">{t.champs.essence}</th>}
            <th scope="col" className="pl-num">{t.champs.hauteur}</th>
            {!reduite && <th scope="col">{t.champs.date}</th>}
            <th scope="col">{t.champs.geometrie}</th>
            {derive && <th scope="col" className="ch10-c__nouveau">{t.champs.atteinte}</th>}
          </tr>
        </thead>
        <tbody>
          <tr aria-selected={etape !== 2}>
            <th scope="row" ref={viser}>{a.id}</th>
            {!reduite && <td>{a.essence}</td>}
            <td className="pl-num">{nbSouple(a.hauteur)}</td>
            {!reduite && <td>{a.dateMesure}</td>}
            <td>
              {t.point} {couple(a.position.x, a.position.y)}
            </td>
            {derive && <td className="ch10-c__nouveau">{t.oui}</td>}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Axe des six étapes : données à l’encre noire, information à l’encre d’accent (tiretée). */
function Axe({ etapes, courant, pres, onChange, libelle }: { etapes: DonneesChaine10["etapes"]; courant: number; pres: boolean; onChange: (i: number) => void; libelle: string }) {
  return (
    <nav className="ch10-c__axe" aria-label={libelle}>
      <ol style={{ gridTemplateColumns: `repeat(${etapes.length}, minmax(0, 1fr))` }}>
        {etapes.map((x, i) => (
          <li key={i} data-nature={x.nature}>
            {pres ? (
              <span aria-current={i === courant ? "step" : undefined} data-fait={i < courant || undefined}>
                <i>{i + 1}</i> <b>{x.court}</b>
              </span>
            ) : (
              <button type="button" aria-current={i === courant ? "step" : undefined} data-fait={i < courant || undefined} onClick={() => onChange(i)}>
                <i>{i + 1}</i> <b>{x.court}</b>
              </button>
            )}
          </li>
        ))}
      </ol>
      {!pres && (
        <p className="ch10-c__sens">
          <button type="button" className="pl-bouton" onClick={() => onChange(courant - 1)} disabled={courant <= 0} aria-label="Étape précédente">
            ‹
          </button>
          <button type="button" className="pl-bouton" onClick={() => onChange(courant + 1)} disabled={courant >= etapes.length - 1} aria-label="Étape suivante">
            ›
          </button>
        </p>
      )}
    </nav>
  );
}

function Batiment({ r, b, ids, fs }: { r: Repere; b: DonneesChaine10["batiment"]; ids: string; fs: number }) {
  const e = b.emprise;
  return (
    <g>
      <rect x={r.x(e.xmin)} y={r.y(e.ymax)} width={(e.xmax - e.xmin) * r.k} height={(e.ymax - e.ymin) * r.k} fill={`url(#${ids}-hachures)`} />
      <rect x={r.x(e.xmin)} y={r.y(e.ymax)} width={(e.xmax - e.xmin) * r.k} height={(e.ymax - e.ymin) * r.k} className="pl-trait pl-trait--fort" />
      <text x={r.x(e.xmin) + fs * 0.4} y={r.y(e.ymin) - fs * 0.45} fontSize={fs} className="pl-fort pl-masque">
        {b.id} · {b.nom}
      </text>
    </g>
  );
}

function Arbre({ r, a, fs, etape, t }: { r: Repere; a: DonneesChaine10["arbre"]; fs: number; etape: number; t: DonneesChaine10["textes"] }) {
  const [x, y] = r.pt(a.position);
  return (
    <g>
      {etape === 1 && (
        <g>
          <path d={`M${x} ${y}V${r.y(0)}M${x} ${y}H${r.x(0)}`} className="pl-rappel" />
          <text x={x} y={r.y(0) - fs * 0.5} textAnchor="middle" fontSize={fs} className="pl-fort pl-masque">
            {nbSouple(a.position.x)}
          </text>
          <text x={r.x(0) + fs * 0.4} y={y - fs * 0.4} fontSize={fs} className="pl-fort pl-masque">
            {nbSouple(a.position.y)}
          </text>
        </g>
      )}
      {etape === 5 && <rect x={x - fs * 0.8} y={y - fs * 0.8} width={fs * 1.6} height={fs * 1.6} className="pl-trait pl-trait--fort" />}
      <circle cx={x} cy={y} r={fs * 0.34} className="pl-plein" />
      <text x={x + fs * (etape === 5 ? 1.2 : 0.7)} y={y - fs * 0.45} fontSize={fs} className="pl-masque">
        <tspan className="pl-fort">{a.id}</tspan> · {etape === 1 ? couple(a.position.x, a.position.y) : m(a.hauteur)}
      </text>
      {etape === 5 && (
        <text x={x + fs * 1.2} y={y + fs * 0.85} fontSize={fs} className="pl-derive-texte pl-fort pl-masque">
          {t.surPlan.selection}
        </text>
      )}
    </g>
  );
}

/** Étape 0 : la mesure elle-même, en coupe verticale (clinomètre, deux visées depuis l’œil). */
function Coupe({ d, largeur, hauteur, fs, fsAxes }: { d: DonneesChaine10; largeur: number; hauteur: number; fs: number; fsAxes: number }) {
  const a = d.arbre, t = d.textes;
  const L = a.distanceVisee, H = a.hauteur, o = a.hauteurOeil;
  const r = repere({ xmin: -8, xmax: L + 6, ymin: -3, ymax: H + 2 }, largeur, hauteur, { g: fs * 1, d: fs * 2, h: fs * 1, b: fsAxes * 1.6 });
  const oeil = r.pt({ x: 0, y: o }), sommet = r.pt({ x: L, y: H }), pied = r.pt({ x: L, y: 0 });
  const angH = (Math.atan2(H - o, L) * 180) / Math.PI, angB = (Math.atan2(o, L) * 180) / Math.PI;
  const ra = L * 0.32 * r.k;
  const arc = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return [oeil[0] + Math.cos(rad) * ra, oeil[1] - Math.sin(rad) * ra];
  };
  const [hx, hy] = arc(angH), [bx, by] = arc(-angB);
  return (
    <svg width={largeur} height={hauteur} role="img" aria-label={t.coupe} style={{ fontSize: fs }}>
      <path d={`M${r.x(-3)} ${r.y(0)}H${r.x(L + 5)}`} className="pl-trait" />
      <text x={r.x(L + 5)} y={r.y(0) + fs * 1.2} textAnchor="end" fontSize={fs} className="pl-gris">
        {t.sol}
      </text>
      {/* observateur, tronc */}
      <path d={`M${r.x(0)} ${r.y(0)}V${oeil[1]}`} className="pl-trait pl-trait--fort" />
      <path d={`M${pied[0]} ${pied[1]}V${sommet[1]}`} className="pl-trait pl-trait--fort" />
      <circle cx={sommet[0]} cy={sommet[1]} r={fs * 0.3} className="pl-plein" />
      <circle cx={oeil[0]} cy={oeil[1]} r={fs * 0.26} className="pl-plein" />
      {/* visées et horizontale de l’œil */}
      <path d={`M${oeil[0]} ${oeil[1]}L${sommet[0]} ${sommet[1]}M${oeil[0]} ${oeil[1]}L${pied[0]} ${pied[1]}`} className="pl-trait" />
      <path d={`M${oeil[0]} ${oeil[1]}H${pied[0]}`} className="pl-rappel" />
      <path d={`M${oeil[0] + ra} ${oeil[1]}A${ra} ${ra} 0 0 0 ${hx} ${hy}M${oeil[0] + ra} ${oeil[1]}A${ra} ${ra} 0 0 1 ${bx} ${by}`} className="pl-trait" />
      <text x={hx + fs * 0.4} y={(hy + oeil[1]) / 2 + fs * 0.1} fontSize={fs} className="pl-masque">
        {nb(angH, 1)}°
      </text>
      <text x={bx + fs * 0.4} y={by + fs * 0.9} fontSize={fs} className="pl-masque">
        {nb(angB, 1)}°
      </text>
      <text x={(oeil[0] + sommet[0]) / 2 - fs * 0.4} y={(oeil[1] + sommet[1]) / 2 - fs * 0.6} textAnchor="end" fontSize={fs} className="pl-gris pl-masque">
        {t.visee}
      </text>
      <text x={oeil[0] - fs * 0.6} y={oeil[1] + fs * 0.35} textAnchor="end" fontSize={fs} className="pl-gris pl-masque">
        {t.oeil} · {m(o, 1)}
      </text>
      {/* cotes : distance au sol et hauteur */}
      <Cote r={r} a={{ x: 0, y: -1.4 }} b={{ x: L, y: -1.4 }} texte={m(L)} fs={fs} cote="droite" />
      <Cote r={r} a={{ x: L + 2, y: 0 }} b={{ x: L + 2, y: H }} texte={m(H)} fs={fs * 1.25} cote="droite" />
    </svg>
  );
}
