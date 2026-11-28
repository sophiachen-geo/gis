/**
 * Fig. ch09-chaine — de la possibilité géométrique au risque réel.
 * Six notions en chaîne ; pour chacune, les champs dont elle a besoin dans les couches du SIG
 * (présents ou absents) et ce que le plan permet d’établir. Seules les deux premières notions
 * s’appuient sur nos données ; le plan les calcule (distance, zone tampon, partie de l’emprise
 * à portée, secteur des directions de chute). Les autres exigent des données que nous n’avons pas.
 * Présentation : révélation 0 = possibilité, 1 = exposition, 2 = limite et notions non établies.
 */
import { useMemo, useState } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Cote, Motifs, Quadrillage, repere, type Repere } from "../../../../plateforme/plan";
import { corps, useTaille } from "../../../../plateforme/interactions";
import { m, nb, nbSouple, INSEC } from "../../../../plateforme/format";
import type { Rect } from "../../../../geometrie/plan";
import { exposition, type Arbre } from "../../../../geometrie/exposition";
import { partieAPortee } from "./qualite";
import { Cadre, GrainInfo, MarqueConclusion, corpsMin, gabarit, useIdSvg } from "./commun";
import "./ch09.css";

export interface ChampCouche {
  id: string;
  libelle: string;
  /** Champ absent de nos données : il faudrait une autre source. */
  absent?: boolean;
}
export interface CoucheChaine {
  id: string;
  nom: string;
  champs: ChampCouche[];
  /** Valeurs des entités, dans l’ordre des champs (« — » pour un champ absent). */
  lignes: string[][];
}
export interface NotionChaine {
  id: string;
  nom: string;
  question: string;
  /** Champs nécessaires, sous la forme « couche.champ ». */
  requis: string[];
  /** Hypothèse nécessaire même quand les champs sont présents. */
  hypothese?: string;
  plan: "possibilite" | "exposition" | "manque";
  /** Ce qui manque, écrit sur le plan près de l’entité concernée. */
  manques?: { cible: "arbre" | "batiment"; texte: string }[];
}
export interface DonneesChaine {
  arbre: Arbre;
  autres: Arbre[];
  batiment: Rect;
  nomBatiment: string;
  emprise: Rect;
  couches: CoucheChaine[];
  notions: NotionChaine[];
  textes: {
    legende: string;
    statuts: { etablie: string; hypothese: string; non: string };
    limite: string;
    requis: string;
    hypothese: string;
    distanceHauteur: string;
    aire: string;
    secteur: string;
    plan: string;
    origineLocale: string;
  };
}
type Statut = "etablie" | "hypothese" | "non";

export function Chaine({ donnees: d, mode, revelation }: FigureProps<DonneesChaine>) {
  const pres = mode === "presentation";
  const [choixLocal, setChoix] = useState(0);
  const n = d.notions.length;
  const champs = useMemo(() => new Map<string, ChampCouche>(d.couches.flatMap((c) => c.champs.map((ch): [string, ChampCouche] => [`${c.id}.${ch.id}`, ch]))), [d]);
  const statuts: Statut[] = d.notions.map((no) => (no.requis.every((k) => champs.get(k) && !champs.get(k)!.absent) ? (no.hypothese ? "hypothese" : "etablie") : "non"));
  const premiereNon = statuts.indexOf("non");
  const choix = pres ? (revelation <= 0 ? 0 : revelation === 1 ? 1 : n - 1) : choixLocal;
  const visible = (i: number) => !pres || (revelation >= 2 ? true : i <= revelation);
  const notion = d.notions[choix];
  const requis = new Set(notion.requis);
  const t = d.textes;

  const [planRef, taille] = useTaille<HTMLDivElement>();
  const fs = corps(taille.largeur, mode);
  const fsCadre = Math.max(fs * 0.85, corpsMin(mode));
  const r = repere(d.emprise, taille.largeur, taille.hauteur, { g: fsCadre * 2.6, d: fs * 0.3, h: fsCadre * 1.4, b: fsCadre * 3.2 });
  const ids = useIdSvg("ch09c");
  const res = exposition(d.arbre, d.batiment);
  const portee = useMemo(() => partieAPortee(d.arbre, d.batiment), [d]);

  const nbDispo = notion.requis.filter((k) => champs.get(k) && !champs.get(k)!.absent).length;
  const nbAbsents = notion.requis.length - nbDispo;

  return (
    <div className={"ch09-c" + (pres ? " ch09-c--pres" : "")}>
      <div className="ch09-c__plan" ref={planRef}>
        {taille.largeur > 0 && (
          <svg width={taille.largeur} height={taille.hauteur} role="img" aria-label={`${t.plan} ${notion.nom}`} style={{ fontSize: fs }}>
            <Motifs id={ids} />
            <defs>
              <GrainInfo id={`${ids}-grain`} pas={5} />
            </defs>
            <Quadrillage r={r} pas={10} />
            <Cadre r={r} pas={10} fs={fsCadre} nom={t.origineLocale} />
            <rect x={r.x(d.batiment.xmin)} y={r.y(d.batiment.ymax)} width={(d.batiment.xmax - d.batiment.xmin) * r.k} height={(d.batiment.ymax - d.batiment.ymin) * r.k} fill={`url(#${ids}-hachures)`} />
            <rect
              x={r.x(d.batiment.xmin)}
              y={r.y(d.batiment.ymax)}
              width={(d.batiment.xmax - d.batiment.xmin) * r.k}
              height={(d.batiment.ymax - d.batiment.ymin) * r.k}
              className={"pl-trait pl-trait--fort" + (notion.manques?.some((q) => q.cible === "batiment") ? " ch09-trait-tirete" : "")}
            />
            <text x={r.x(d.batiment.xmin) + fs * 0.4} y={r.y(d.batiment.ymin) - fs * 0.45} fontSize={fs} className="pl-fort pl-masque">
              {d.nomBatiment}
            </text>
            {d.autres.map((a) => (
              <g key={a.id} className="ch09-c__autre">
                <circle cx={r.x(a.position.x)} cy={r.y(a.position.y)} r={fs * 0.26} className="ch09-c__autre-point" />
                <text x={r.x(a.position.x) + fs * 0.6} y={r.y(a.position.y) + fs * 0.35} fontSize={fs} className="pl-gris pl-masque">
                  {a.id}
                </text>
              </g>
            ))}
            {notion.plan === "manque" ? <Manques r={r} d={d} notion={notion} fs={fs} portee={portee.polygone} grain={`${ids}-grain`} /> : <Possibilite r={r} d={d} fs={fs} res={res} t={t} cote={notion.plan === "possibilite"} />}
            {notion.plan === "exposition" && portee.secteur && <Exposition r={r} d={d} fs={fs} portee={portee as Required<typeof portee> & { secteur: NonNullable<typeof portee.secteur> }} grain={`${ids}-grain`} t={t} />}
            <circle cx={r.x(d.arbre.position.x)} cy={r.y(d.arbre.position.y)} r={fs * 0.34} className="pl-plein" />
            <text x={r.x(d.arbre.position.x) + fs * 0.7} y={r.y(d.arbre.position.y) - fs * 0.35} fontSize={fs} className="pl-masque">
              <tspan className="pl-fort">{d.arbre.id}</tspan> · {m(d.arbre.hauteur)}
            </text>
          </svg>
        )}
      </div>

      <ol className="ch09-c__notions" aria-label={t.legende}>
        {d.notions.map((no, i) => (
          <NotionLigne key={no.id} no={no} i={i} statut={statuts[i]} choisie={i === choix} visible={visible(i)} pres={pres} t={t} onChoisir={() => setChoix(i)} limite={i === premiereNon} limiteVisible={!pres || revelation >= 2} />
        ))}
      </ol>

      {!pres && (
        <div className="ch09-c__couches">
          {d.couches.map((c) => (
            <div key={c.id} className="pl-tableau-cadre">
              <table className="pl-tableau ch09-c__couche">
                <caption>{c.nom}</caption>
                <thead>
                  <tr>
                    {c.champs.map((ch) => (
                      <th key={ch.id} scope="col" data-absent={ch.absent || undefined} data-requis={requis.has(`${c.id}.${ch.id}`) || undefined}>
                        {ch.libelle}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {c.lignes.map((l, i) => (
                    <tr key={i}>
                      {l.map((v, j) => (
                        <td key={j} data-absent={c.champs[j].absent || undefined} data-requis={requis.has(`${c.id}.${c.champs[j].id}`) || undefined}>
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          <p className="ch09-c__requis" role="status">
            <b>{notion.nom}</b> — {gabarit(t.requis, { dispo: nbDispo, absents: nbAbsents })}
            {statuts[choix] === "hypothese" && notion.hypothese ? ` ${gabarit(t.hypothese, { hypothese: notion.hypothese })}` : ""}
          </p>
        </div>
      )}
    </div>
  );
}

function Statut({ statut, texte }: { statut: Statut; texte: string }) {
  return (
    <span className="ch09-c__statut" data-statut={statut}>
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <rect x="1" y="1" width="8" height="8" />
        {statut === "etablie" && <path d="M1 1H9V9H1Z" />}
        {statut === "hypothese" && <path d="M1 9L9 1V9Z" />}
      </svg>
      {texte}
    </span>
  );
}

function NotionLigne({ no, i, statut, choisie, visible, pres, t, onChoisir, limite, limiteVisible }: {
  no: NotionChaine; i: number; statut: Statut; choisie: boolean; visible: boolean; pres: boolean; t: DonneesChaine["textes"]; onChoisir: () => void; limite: boolean; limiteVisible: boolean;
}) {
  const contenu = (
    <>
      <i>{i + 1}</i>
      <span>
        <b>{no.nom}</b>
        <small>{no.question}</small>
        <Statut statut={statut} texte={t.statuts[statut]} />
      </span>
    </>
  );
  return (
    <>
      {limite && (
        <li className="ch09-c__limite" data-masquee={!limiteVisible || undefined} aria-hidden={!limiteVisible || undefined}>
          {t.limite}
        </li>
      )}
      <li className="ch09-c__notion" data-choisie={choisie || undefined} data-masquee={!visible || undefined}>
        {pres ? (
          <div className="ch09-c__notion-pres">
            <button type="button" tabIndex={-1} aria-current={choisie ? "step" : undefined}>
              {contenu}
            </button>
          </div>
        ) : (
          <button type="button" aria-pressed={choisie} onClick={onChoisir}>
            {contenu}
          </button>
        )}
      </li>
    </>
  );
}

/** Possibilité géométrique : zone tampon de rayon = hauteur, distance minimale, contact. */
function Possibilite({ r, d, fs, res, t, cote }: { r: Repere; d: DonneesChaine; fs: number; res: ReturnType<typeof exposition>; t: DonneesChaine["textes"]; cote: boolean }) {
  const [x, y] = r.pt(d.arbre.position);
  const [cx, cy] = r.pt(res.pointProche);
  return (
    <g>
      <circle cx={x} cy={y} r={d.arbre.hauteur * r.k} className="pl-derive-zone" />
      {cote && <Cote r={r} a={d.arbre.position} b={res.pointProche} texte={m(res.distance, 1)} fs={fs} derivee cote="droite" />}
      <MarqueConclusion x={cx} y={cy} conclusion={res.atteintePossible ? "certaine" : "exclue"} taille={fs * 0.42} />
      <text x={x - d.arbre.hauteur * r.k * 0.72} y={y - d.arbre.hauteur * r.k * 0.72 - fs * 0.3} textAnchor="end" fontSize={fs} className="pl-derive-texte pl-fort pl-masque">
        {gabarit(t.distanceHauteur, { d: m(res.distance, 1), h: m(d.arbre.hauteur, 1) })}
      </text>
    </g>
  );
}

/** Exposition potentielle : partie de l’emprise à portée et secteur des directions de chute qui l’atteignent. */
function Exposition({ r, d, fs, portee, grain, t }: { r: Repere; d: DonneesChaine; fs: number; portee: { polygone: { x: number; y: number }[]; aire: number; secteur: { debut: number; fin: number; ouverture: number } }; grain: string; t: DonneesChaine["textes"] }) {
  const [x, y] = r.pt(d.arbre.position);
  const chemin = portee.polygone.map((p, i) => `${i ? "L" : "M"}${r.x(p.x)} ${r.y(p.y)}`).join("") + "Z";
  const rayon = d.arbre.hauteur * r.k;
  const dir = (az: number, l: number) => [x + Math.sin((az * Math.PI) / 180) * l, y - Math.cos((az * Math.PI) / 180) * l];
  const [ax, ay] = dir(portee.secteur.debut, rayon);
  const [bx, by] = dir(portee.secteur.fin, rayon);
  const ra = rayon * 0.42;
  const [a1x, a1y] = dir(portee.secteur.debut, ra);
  const [a2x, a2y] = dir(portee.secteur.fin, ra);
  const milieu = portee.secteur.debut + portee.secteur.ouverture / 2;
  const [tx, ty] = dir(milieu, ra * 0.55);
  return (
    <g>
      <path d={chemin} fill={`url(#${grain})`} className="ch09-bande" />
      <path d={chemin} className="pl-derive-trait" />
      <path d={`M${x} ${y}L${ax} ${ay}M${x} ${y}L${bx} ${by}`} className="pl-derive-trait ch09-trait-tirete" />
      <path d={`M${a1x} ${a1y}A${ra} ${ra} 0 ${portee.secteur.ouverture > 180 ? 1 : 0} 1 ${a2x} ${a2y}`} className="pl-derive-trait" />
      <text x={tx} y={ty + fs * 0.35} textAnchor="middle" fontSize={fs} className="pl-derive-texte pl-fort pl-masque">
        {nb(portee.secteur.ouverture, 0)}°
      </text>
      <text x={(x + Math.min(ax, bx)) / 2 - fs * 0.6} y={(y + (ax < bx ? ay : by)) / 2} textAnchor="end" fontSize={fs} className="pl-derive-texte pl-masque">
        {gabarit(t.secteur, { angle: `${nb(portee.secteur.ouverture, 0)}°` })}
      </text>
      <text x={r.x(d.batiment.xmin)} y={r.y(d.batiment.ymin) + fs * 1.3} fontSize={fs} className="pl-derive-texte pl-masque">
        {gabarit(t.aire, { aire: `${nb(portee.aire, 0)}${INSEC}m²` })}
      </text>
    </g>
  );
}

/** Ce que nos données ne contiennent pas, écrit près de l’entité concernée ; le calcul reste en gris. */
function Manques({ r, d, notion, fs, portee, grain }: { r: Repere; d: DonneesChaine; notion: NotionChaine; fs: number; portee: { x: number; y: number }[]; grain: string }) {
  const [x, y] = r.pt(d.arbre.position);
  const xb = r.x((d.batiment.xmin + d.batiment.xmax) / 2), yb = r.y(d.batiment.ymin);
  const chemin = portee.length ? portee.map((p, i) => `${i ? "L" : "M"}${r.x(p.x)} ${r.y(p.y)}`).join("") + "Z" : "";
  return (
    <g>
      <circle cx={x} cy={y} r={d.arbre.hauteur * r.k} className="pl-derive-zone" />
      {chemin && <path d={chemin} fill={`url(#${grain})`} className="ch09-bande" />}
      {chemin && <path d={chemin} className="pl-derive-trait" />}
      {notion.manques?.map((q, i) => {
        if (q.cible === "arbre") {
          const lx = x - fs * 1.2, ly = y - fs * 2.6;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={fs * 0.9} className="ch09-incertitude" />
              <path d={`M${x - fs * 0.7} ${y - fs * 0.6}L${lx + fs * 0.2} ${ly + fs * 0.4}`} className="pl-rappel" />
              <text x={lx} y={ly} textAnchor="end" fontSize={fs} className="pl-gris pl-masque ch09-italique">
                {q.texte}
              </text>
            </g>
          );
        }
        return (
          <g key={i}>
            <path d={`M${xb} ${yb}V${yb + fs * 1.4}`} className="pl-rappel" />
            <text x={xb} y={yb + fs * 2.5} textAnchor="middle" fontSize={fs} className="pl-gris pl-masque ch09-italique">
              {q.texte}
            </text>
          </g>
        );
      })}
    </g>
  );
}
