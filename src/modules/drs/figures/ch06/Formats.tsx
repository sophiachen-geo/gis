/**
 * Fig. 6.3 — Explorateur de formats. Le même érable A (et le même site) écrit en CSV, GeoJSON,
 * GeoPackage, GeoTIFF, LAS et GPX : chaque élément du fichier est relié à ce qu’il signifie
 * (ligne de rappel) et codé par la forme de sa composante ; la bande « même érable » ramène la
 * position lue dans chaque fichier en MTM 7 ; le schéma à trois axes sépare mode de
 * référencement, modèle de représentation et format de stockage.
 */
import { useMemo, useRef, useState, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { GlypheComposante, Choix } from "../../../../plateforme/ui";
import { useTaille } from "../../../../plateforme/interactions";
import { corpsFig as corps } from "./outils";
import { nb, couple, INSEC } from "../../../../plateforme/format";
import { Txt } from "../../../../plateforme/texte";
import { tousLesFichiers, type BlocFichier, type Fichier, type Jeton } from "./formats";
import { versMTM7, centreCellule, classe } from "./modele";
import type { DonneesFormats, ExempleAxes } from "./types";
import { useAncres, Fils } from "./fils";
import "./ch06.css";

const OPACITES = [0, 0.13, 0.3, 0.52, 0.8];
const SEUILS = [2, 4, 7, 10];

export function Formats({ donnees, mode }: FigureProps<DonneesFormats>) {
  const t = donnees.textes;
  const fichiers = useMemo(() => tousLesFichiers(donnees.contexte), [donnees.contexte]);
  const [exemple, setExemple] = useState<string>(donnees.exemples.find((e) => e.fichier === donnees.initial)!.id);
  const ex = donnees.exemples.find((e) => e.id === exemple)!;
  const fichier = fichiers[ex.fichier];
  const format = donnees.formats.find((f) => f.id === fichier.id)!;
  const [actifChoisi, setActifChoisi] = useState<string | null>(null);
  const [survol, setSurvol] = useState<string | null>(null);
  const [cellule, setCellule] = useState<{ col: number; rang: number } | null>(null);
  const racine = useRef<HTMLDivElement>(null);
  const { carte, ancre } = useAncres();
  const cles = useMemo(() => clesDuFichier(fichier).filter((k) => donnees.annotations[k]), [fichier, donnees.annotations]);
  const premiers = useMemo(() => premiersJetons(fichier), [fichier]);
  const actif = survol ?? (actifChoisi && cles.includes(actifChoisi) ? actifChoisi : fichier.lecture.cle);
  const onglets = [...new Set(donnees.formats.map((f) => f.onglet))];
  const ongletActif = format.onglet;
  const choisirFichier = (id: Fichier["id"]) => {
    setExemple(donnees.exemples.find((e) => e.fichier === id)!.id);
    setActifChoisi(null);
    setCellule(null);
  };
  const jeton = (j: Jeton, i: string): ReactNode => {
    if (!j.cle || !donnees.annotations[j.cle]) return <span key={i}>{j.t}</span>;
    const c = j.cle;
    const retrait = j.t.match(/^\s*/)![0];
    if (retrait) return <span key={i}>{retrait}{jeton({ ...j, t: j.t.slice(retrait.length) }, i)}</span>;
    return (
      <span
        key={i}
        ref={premiers[c] === i ? ancre(`jeton-${c}`) : undefined}
        className="ch06-jeton"
        data-actif={actif === c || undefined}
        tabIndex={0}
        role="button"
        aria-label={`${j.t} — ${donnees.annotations[c].titre}`}
        onMouseEnter={() => setSurvol(c)}
        onMouseLeave={() => setSurvol(null)}
        onFocus={() => setSurvol(c)}
        onBlur={() => setSurvol(null)}
        onClick={() => setActifChoisi(c)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setActifChoisi(c);
          }
        }}
      >
        {j.t}
      </span>
    );
  };

  return (
    <div className={"ch06-formats" + (mode === "presentation" ? " ch06-formats--pres" : "")} ref={racine}>
      <div className="ch06-onglets" role="tablist" aria-label={t.formats}>
        {onglets.map((o) => {
          const f = donnees.formats.find((x) => x.onglet === o)!;
          return (
            <button key={o} type="button" role="tab" aria-selected={o === ongletActif} className="ch06-onglet" onClick={() => choisirFichier(f.id)}>
              {o}
            </button>
          );
        })}
      </div>
      {ongletActif === "CSV" && (
        <div className="ch06-variantes">
          <Choix legende="Localisation" horizontal valeur={fichier.id} onChange={(v) => choisirFichier(v as Fichier["id"])} options={donnees.formats.filter((f) => f.onglet === "CSV").map((f) => ({ valeur: f.id, libelle: f.nom }))} />
        </div>
      )}
      <p className="ch06-formats__desc">
        <b>{fichier.nomFichier}</b> — <Txt texte={format.description} />
      </p>

      <div className="ch06-formats__corps">
        <div className="ch06-fichier" role="region" aria-label={`${t.fichier} ${fichier.nomFichier}`}>
          <p className="pl-capitales ch06-fichier__titre">
            {t.fichier} · {fichier.nomFichier}
          </p>
          {fichier.blocs.map((b, i) => (
            <Bloc key={`${fichier.id}-${i}`} bi={i} bloc={b} jeton={jeton} donnees={donnees} cellule={cellule} setCellule={setCellule} actif={actif} ancre={ancre} />
          ))}
        </div>
        <aside className="ch06-sens" aria-label={t.signification}>
          <p className="pl-capitales">{t.signification}</p>
          <p className="ch06-sens__consigne pl-gris">{t.consigne}</p>
          <ol className="ch06-annotations">
            {cles.map((k) => {
              const a = donnees.annotations[k];
              const on = actif === k;
              return (
                <li key={k} data-actif={on || undefined} ref={on ? ancre("annotation-active") : undefined}>
                  <button type="button" className="ch06-annotation" aria-expanded={on} onClick={() => setActifChoisi(k)} onMouseEnter={() => setSurvol(k)} onMouseLeave={() => setSurvol(null)}>
                    <span className="ch06-annotation__glyphes">
                      {a.composantes.map((c) => (
                        <GlypheComposante key={c} type={c} taille="1.15em" />
                      ))}
                    </span>
                    <b>{a.titre}</b>
                  </button>
                  {on && (
                    <p className="ch06-annotation__texte">
                      <Txt texte={a.texte} />
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        </aside>
      </div>

      <Meme fichier={fichier} donnees={donnees} note={format.lectureNote} />
      <TroisAxes donnees={donnees} exemple={ex} setExemple={(id) => { setExemple(id); setActifChoisi(null); setCellule(null); }} />
      <Fils carte={carte} paires={[[`jeton-${actif}`, "annotation-active", "dessous"]]} version={`${exemple}|${actif}`} />
    </div>
  );
}

/** Identifiant de position de chaque jeton (bloc-ligne-rang) : le premier jeton de chaque clé porte l’ancre. */
function premiersJetons(f: Fichier): Record<string, string> {
  const out: Record<string, string> = {};
  const add = (c: string | undefined, id: string) => {
    if (c && !(c in out)) out[c] = id;
  };
  f.blocs.forEach((b, bi) => {
    if (b.type === "texte") b.lignes.forEach((l, li) => l.forEach((j, k) => add(j.cle, `${bi}-${li}-${k}`)));
    if (b.type === "table") {
      b.entetes.forEach((j, k) => add(j.cle, `${bi}-h-${k}`));
      b.lignes.forEach((l, li) => l.forEach((j, k) => add(j.cle, `${bi}-${li}-${k}`)));
    }
    if (b.type === "octets") b.groupes.forEach((g, k) => add(g.cle, `${bi}-o-${k}`));
    if (b.type === "grille") add(b.cle, `${bi}-t`);
  });
  return out;
}

function clesDuFichier(f: Fichier): string[] {
  const out: string[] = [];
  const add = (c?: string) => c && !out.includes(c) && out.push(c);
  for (const b of f.blocs) {
    if (b.type === "texte") b.lignes.forEach((l) => l.forEach((j) => add(j.cle)));
    if (b.type === "table") {
      b.entetes.forEach((j) => add(j.cle));
      b.lignes.forEach((l) => l.forEach((j) => add(j.cle)));
    }
    if (b.type === "octets") b.groupes.forEach((g) => add(g.cle));
    if (b.type === "grille") add(b.cle);
  }
  return out;
}

type Ancre = (cle: string) => (el: Element | null) => void;

function Bloc({ bi, bloc, jeton, donnees, cellule, setCellule, actif, ancre }: { bi: number; bloc: BlocFichier; jeton: (j: Jeton, i: string) => ReactNode; donnees: DonneesFormats; cellule: { col: number; rang: number } | null; setCellule: (c: { col: number; rang: number } | null) => void; actif: string; ancre: Ancre }) {
  if (bloc.type === "texte")
    return (
      <div className="ch06-bloc">
        {bloc.titre && <p className="ch06-bloc__titre">{bloc.titre}</p>}
        <pre className="ch06-code">
          {bloc.lignes.map((l, i) => (
            <span key={i} className="ch06-code__ligne">
              {l.map((j, k) => jeton(j, `${bi}-${i}-${k}`))}
              {"\n"}
            </span>
          ))}
        </pre>
      </div>
    );
  if (bloc.type === "table")
    return (
      <div className="ch06-bloc">
        <p className="ch06-bloc__titre">{bloc.titre}</p>
        <div className="pl-tableau-cadre">
          <table className="pl-tableau ch06-table-fichier">
            <thead>
              <tr>
                {bloc.entetes.map((j, i) => (
                  <th key={i} scope="col" className={(bloc.num?.[i] ? "pl-num" : "") + (j.derive ? " ch06-entete-derive" : "") || undefined}>
                    {jeton({ ...j, t: j.t.replace(/_/g, "_\u200b") }, `${bi}-h-${i}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bloc.lignes.map((l, i) => (
                <tr key={i}>
                  {l.map((j, k) => (
                    <td key={k} className={(bloc.num?.[k] ? "pl-num " : "") + (j.derive ? "pl-derive-cellule " : "") + (j.t.length > 40 && !bloc.num?.[k] ? "ch06-cellule-longue" : "")}>
                      {jeton(j, `${bi}-${i}-${k}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  if (bloc.type === "octets")
    return (
      <div className="ch06-bloc">
        <p className="ch06-bloc__titre">{bloc.titre}</p>
        <p className="ch06-octets">
          {bloc.groupes.map((g, i) => (
            <span key={i} className="ch06-octets__groupe">
              {jeton({ t: g.octets.join(" "), cle: g.cle }, `${bi}-o-${i}`)}
            </span>
          ))}
        </p>
      </div>
    );
  return <GrilleTIFF bi={bi} bloc={bloc} donnees={donnees} cellule={cellule} setCellule={setCellule} actif={actif} ancre={ancre} jeton={jeton} />;
}

function GrilleTIFF({ bi, bloc, donnees, cellule, setCellule, actif, ancre, jeton }: { bi: number; bloc: Extract<BlocFichier, { type: "grille" }>; donnees: DonneesFormats; cellule: { col: number; rang: number } | null; setCellule: (c: { col: number; rang: number } | null) => void; actif: string; ancre: Ancre; jeton: (j: Jeton, i: string) => ReactNode }) {
  const [ref, { largeur }] = useTaille<HTMLDivElement>();
  const g = bloc.grille;
  const fs = corps(largeur || 400, "exploration");
  const c = Math.max(14, Math.min(46, Math.floor((largeur - 2) / g.nx)));
  const montrerValeurs = c >= fs * 2.3;
  const choisie = cellule ?? bloc.marque;
  const origine = donnees.contexte.origine;
  const centre = centreCellule(g, choisie.col, choisie.rang);
  const e = versMTM7(origine, centre);
  const t = donnees.textes;
  const v = g.valeurs[choisie.rang * g.nx + choisie.col];
  const lien = actif === "tif-ancrage" || actif === "tif-echelle";
  return (
    <div className="ch06-bloc">
      <p className="ch06-bloc__titre">{jeton({ t: bloc.titre, cle: bloc.cle }, `${bi}-t`)}</p>
      <div ref={ref} className="ch06-grille">
        {largeur > 0 && (
          <svg width={g.nx * c + 2} height={g.ny * c + 2} role="grid" aria-label={bloc.titre}>
            {g.valeurs.map((val, i) => {
              const col = i % g.nx, rang = Math.floor(i / g.nx);
              const k = classe(val, SEUILS);
              const sel = col === choisie.col && rang === choisie.rang;
              return (
                <g
                  key={i}
                  role="gridcell"
                  tabIndex={sel ? 0 : -1}
                  aria-selected={sel}
                  aria-label={`${t.cellule} (${col}, ${rang}) : ${nb(val, 1)} m`}
                  onClick={() => setCellule({ col, rang })}
                  onKeyDown={(ev) => {
                    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
                    if (!d) return;
                    ev.preventDefault();
                    setCellule({ col: Math.min(g.nx - 1, Math.max(0, col + d[0])), rang: Math.min(g.ny - 1, Math.max(0, rang + d[1])) });
                    requestAnimationFrame(() => (ev.currentTarget.ownerSVGElement?.querySelector('[aria-selected="true"]') as SVGGElement | null)?.focus());
                  }}
                  className="ch06-pixel"
                >
                  <rect x={1 + col * c} y={1 + rang * c} width={c} height={c} className="ch06-cellules" style={{ opacity: Math.max(OPACITES[k], 0.0001) }} />
                  <rect x={1 + col * c} y={1 + rang * c} width={c} height={c} className="ch06-pixel__bord" />
                  {montrerValeurs && (
                    <text x={1 + (col + 0.5) * c} y={1 + (rang + 0.5) * c + fs * 0.28} textAnchor="middle" fontSize={fs * 0.82} className={k >= 3 ? "ch06-valeur-claire" : undefined}>
                      {nb(val, 1)}
                    </text>
                  )}
                </g>
              );
            })}
            {lien && <rect x={1} y={1} width={c} height={c} className="ch06-pixel-ancre" ref={ancre("tif-pixel00")} />}
            <rect x={1 + choisie.col * c} y={1 + choisie.rang * c} width={c} height={c} className="ch06-pixel-choisi" />
            {(() => {
              const m = bloc.marque;
              const cx = 1 + (m.col + 0.5) * c, cy = 1 + (m.rang + 0.5) * c;
              return <path d={`M${cx - c * 0.3} ${cy}h${c * 0.6}M${cx} ${cy - c * 0.3}v${c * 0.6}`} className="pl-trait" />;
            })()}
          </svg>
        )}
      </div>
      <dl className="ch06-paires ch06-paires--ligne">
        <div>
          <dt>
            {t.cellule} (col, rang)
          </dt>
          <dd>
            ({choisie.col}, {choisie.rang})
          </dd>
        </div>
        <div>
          <dt>{t.valeur}</dt>
          <dd>
            {nb(v, 2)}
            {INSEC}m
          </dd>
        </div>
        <div>
          <dt>{t.centreCellule}</dt>
          <dd>
            <span className="pl-info">
              E {nb(e.E, 1)} · N {nb(e.N, 1)}
            </span>{" "}
            <span className="pl-gris">{couple(centre.x, centre.y, 1)}</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

// ───────────────────────────────────────────── même érable : la position lue, ramenée en MTM 7

function Meme({ fichier, donnees, note }: { fichier: Fichier; donnees: DonneesFormats; note: string }) {
  const t = donnees.textes;
  const l = fichier.lecture;
  const ref = versMTM7(donnees.contexte.origine, donnees.contexte.arbres[0].position);
  return (
    <div className="ch06-meme" data-fichier={fichier.id}>
      <p className="ch06-meme__titre">
        <GlypheComposante type="geometrie" taille="1.2em" /> <span className="pl-capitales">{t.meme}</span>
        <span className="pl-gris">
          {" "}
          · référence E {nb(ref.E, 2)} · N {nb(ref.N, 2)}
        </span>
      </p>
      <dl className="ch06-paires ch06-paires--ligne">
        <div>
          <dt>{t.stocke}</dt>
          <dd className="ch06-meme__stocke">{l.stocke}</dd>
        </div>
        {l.E != null && l.N != null ? (
          <>
            <div>
              <dt>{t.recalcule}</dt>
              <dd className="ch06-meme__en">
                <span className="pl-info">
                  E {nb(l.E, 2)} · N {nb(l.N, 2)}
                </span>
              </dd>
            </div>
            <div>
              <dt>{t.ecart}</dt>
              <dd className="ch06-meme__ecart">
                <span className="pl-info">
                  {nb(l.ecart!, 2)}
                  {INSEC}m
                </span>
              </dd>
            </div>
          </>
        ) : (
          <>
            <div>
              <dt>{t.aireDesignee}</dt>
              <dd>
                <span className="pl-info">
                  {nb(l.aireDesignee!)}
                  {INSEC}m²
                </span>
              </dd>
            </div>
            <div>
              <dt>{t.incertitude}</dt>
              <dd>
                <span className="pl-info">
                  {nb(l.incertitude!, 0)}
                  {INSEC}m
                </span>
              </dd>
            </div>
          </>
        )}
      </dl>
      <p className="ch06-meme__note">
        <Txt texte={note} />
      </p>
    </div>
  );
}

// ───────────────────────────────────────────── trois axes indépendants

function TroisAxes({ donnees, exemple, setExemple }: { donnees: DonneesFormats; exemple: ExempleAxes; setExemple: (id: string) => void }) {
  const [ref, { largeur }] = useTaille<HTMLDivElement>();
  const [survol, setSurvol] = useState<string | null>(null);
  const t = donnees.textes;
  const fs = corps(largeur || 600, "exploration");
  const etroit = largeur < 700;
  const libelle = (axe: string, id: string) => donnees.axes.find((a) => a.id === axe)!.valeurs.find((v) => v.id === id)!.libelle;
  const titreG = fs * 15.5;
  const pasY = fs * 4.4;
  const h = pasY * 2 + fs * 3.4;
  const xNoeud = (axe: number, i: number) => {
    const n = donnees.axes[axe].valeurs.length;
    const zone = largeur - titreG - fs * 1;
    return titreG + (zone * (i + 0.5)) / n;
  };
  const yAxe = (axe: number) => fs * 2.2 + axe * pasY;
  const pos = (e: ExempleAxes) =>
    (["referencement", "modele", "format"] as const).map((axe, k) => {
      const i = donnees.axes[k].valeurs.findIndex((v) => v.id === e[axe]);
      return [xNoeud(k, i), yAxe(k)] as [number, number];
    });
  const ordre = [...donnees.exemples].sort((a, b) => (a.id === exemple.id ? 1 : b.id === exemple.id ? -1 : 0));
  return (
    <div className="ch06-axes" ref={ref}>
      <p className="pl-capitales ch06-axes__titre">{t.axes}</p>
      {largeur > 0 && !etroit && (
        <svg width={largeur} height={h} role="img" aria-label={`${t.axes} : ${exemple.libelle} — ${libelle("referencement", exemple.referencement)} ; ${libelle("modele", exemple.modele)} ; ${libelle("format", exemple.format)}`}>
          {donnees.axes.map((a, k) => (
            <g key={a.id}>
              <text x={0} y={yAxe(k) + fs * 0.3} fontSize={fs * 0.82} className="pl-capitales-svg">
                {a.titre}
              </text>
              <path d={`M${titreG - fs * 0.5} ${yAxe(k)}H${largeur - fs * 0.5}`} className="pl-trait pl-trait--fin" />
            </g>
          ))}
          {ordre.map((e) => {
            const p = pos(e);
            const choisi = e.id === exemple.id;
            const d = p.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
            return (
              <g key={e.id} data-choisi={choisi || undefined} data-survol={survol === e.id || undefined} className="ch06-axes__exemple">
                <path d={d} className={choisi ? "pl-trait pl-trait--fort" : survol === e.id ? "pl-trait" : "ch06-axes__ligne"} />
              </g>
            );
          })}
          {donnees.axes.map((a, k) =>
            a.valeurs.map((v, i) => {
              const x = xNoeud(k, i), y = yAxe(k);
              const pris = exemple[a.id] === v.id;
              return (
                <g key={a.id + v.id}>
                  <circle cx={x} cy={y} r={fs * 0.32} className={pris ? "pl-plein" : "pl-creux"} />
                  <text x={x} y={y - fs * 0.75} textAnchor="middle" fontSize={fs * 0.82} className={(pris ? "pl-fort " : "pl-gris ") + "pl-masque"}>
                    {v.libelle}
                  </text>
                </g>
              );
            }),
          )}
        </svg>
      )}
      {largeur > 0 && etroit && (
        <div className="pl-tableau-cadre">
          <table className="pl-tableau">
            <thead>
              <tr>
                <th scope="col">{t.exemple}</th>
                {donnees.axes.map((a) => (
                  <th key={a.id} scope="col">
                    {a.titre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {donnees.exemples.map((e) => (
                <tr key={e.id} aria-selected={e.id === exemple.id}>
                  <th scope="row">{e.libelle}</th>
                  <td>{libelle("referencement", e.referencement)}</td>
                  <td>{libelle("modele", e.modele)}</td>
                  <td>{libelle("format", e.format)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="ch06-rangee ch06-axes__exemples" role="group" aria-label={t.exemple}>
        <span className="pl-capitales ch06-rangee__titre">{t.exemple}</span>
        {donnees.exemples.map((e) => (
          <button key={e.id} type="button" className="ch06-choix-texte" aria-pressed={e.id === exemple.id} onClick={() => setExemple(e.id)} onMouseEnter={() => setSurvol(e.id)} onMouseLeave={() => setSurvol(null)} onFocus={() => setSurvol(e.id)} onBlur={() => setSurvol(null)}>
            {e.libelle}
          </button>
        ))}
      </div>
    </div>
  );
}

