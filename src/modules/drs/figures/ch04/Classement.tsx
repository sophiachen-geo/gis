/**
 * Fig. « ch04-classement » — Peut-on relier cette donnée à un lieu ? Comment ?
 *
 * Chaque cas est montré TEL QU’IL EST ENREGISTRÉ (ligne de CSV, balises EXIF, balises TIFF).
 * La réponse ouvre la « chaîne de référence » : donnée → ce qui désigne le lieu → système ou
 * source externe → lieu retrouvé. Une chaîne directe passe par des coordonnées et un système ;
 * une chaîne indirecte, par un identifiant et une source externe ; une chaîne rompue s’arrête.
 * Le lieu retrouvé par une source externe est une information dérivée : encre d’accent.
 *
 * Présentation : trois cas côte à côte ; la classe répond à voix haute ; la révélation 1 trace
 * les trois chaînes.
 */
import { useState, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Choix, Bouton, Bascule } from "../../../../plateforme/ui";
import { Txt } from "../../../../plateforme/texte";
import { useTaille, corps } from "../../../../plateforme/interactions";
import { repere, Motifs, Echelle } from "../../../../plateforme/plan";
import { m } from "../../../../plateforme/format";
import { distance, type Point } from "../../../../geometrie/plan";
import { FondSite, chemin, rectChemin } from "../ch05/fond-site";
import { TERRAIN } from "../../contenu/site";
import type { DonneesClassement, Cas, Chaine, Lieu, Specimen, IdReponse, Maillon } from "./types";
import "./ch04.css";

type Verdict = "juste" | "nuance" | "non";
const verdictDe = (c: Cas, r: IdReponse): Verdict => (r === c.reponse ? "juste" : c.nuances?.includes(r) ? "nuance" : "non");
/** Remplace {cle} dans un gabarit de texte du contenu. */
const gabarit = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

export function Classement({ donnees, mode, revelation }: FigureProps<DonneesClassement>) {
  if (mode === "presentation") return <ClassementProjete donnees={donnees} revelation={revelation} />;
  return <ClassementExploration donnees={donnees} />;
}

// ───────────────────────────────────────────── exploration

interface EtatCas {
  choix: IdReponse | null;
  verifie: boolean;
  hypothese: boolean;
}

function ClassementExploration({ donnees }: { donnees: DonneesClassement }) {
  const { cas, libelles: L } = donnees;
  const [courant, setCourant] = useState(0);
  const [etats, setEtats] = useState<Record<string, EtatCas>>({});
  const c = cas[courant];
  const etat: EtatCas = etats[c.id] ?? { choix: null, verifie: false, hypothese: false };
  const maj = (p: Partial<EtatCas>) => setEtats((e) => ({ ...e, [c.id]: { ...etat, ...p } }));
  const examines = cas.filter((x) => etats[x.id]?.verifie).length;
  const verdict = etat.verifie && etat.choix ? verdictDe(c, etat.choix) : null;
  const chaine = etat.hypothese && c.hypothese ? c.hypothese.chaine : c.chaine;

  return (
    <div className="ch04">
      <nav className="ch04-registre" aria-label={L.registre}>
        <p className="pl-capitales">{L.registre}</p>
        <ol>
          {cas.map((x, i) => {
            const e = etats[x.id];
            const v = e?.verifie && e.choix ? verdictDe(x, e.choix) : null;
            return (
              <li key={x.id}>
                <button type="button" aria-current={i === courant ? "true" : undefined} onClick={() => setCourant(i)} data-cas={x.id}>
                  <i>{i + 1}</i>
                  <span className="ch04-registre__titre">{x.court}</span>
                  {v && (
                    <span className="ch04-registre__marque">
                      <GlypheChaine type={x.chaine.type} />
                      <small>{L.verdicts[v]}</small>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="ch04-registre__bilan" aria-live="polite">
          {gabarit(L.examines, { n: examines, total: cas.length })}
        </p>
      </nav>

      <section className="ch04-cas" aria-labelledby={`ch04-titre-${c.id}`}>
        <header className="ch04-cas__tete">
          <p className="pl-capitales">{gabarit(L.cas, { n: courant + 1, total: cas.length })}</p>
          <h4 id={`ch04-titre-${c.id}`}>{c.titre}</h4>
        </header>

        <div className="ch04-cas__haut">
          <SpecimenVue s={c.specimen} />
          <div className="ch04-question">
            <p className="ch04-question__texte">
              <Txt texte={donnees.question} />
            </p>
            <Choix
              key={c.id}
              legende={L.reponseAttendue}
              valeur={etat.choix}
              onChange={(v) => !etat.verifie && maj({ choix: v })}
              options={donnees.options.map((o) => ({ valeur: o.id, libelle: o.texte, disabled: etat.verifie && o.id !== etat.choix }))}
            />
            <div className="ch04-question__actions">
              {!etat.verifie ? (
                <Bouton onClick={() => maj({ verifie: true })} disabled={!etat.choix}>
                  Vérifier
                </Bouton>
              ) : (
                <Bouton discret onClick={() => maj({ verifie: false, choix: null, hypothese: false })}>
                  Recommencer
                </Bouton>
              )}
              {courant < cas.length - 1 && (
                <Bouton discret onClick={() => setCourant(courant + 1)}>
                  Cas suivant
                </Bouton>
              )}
            </div>
          </div>
        </div>

        {verdict && etat.choix && (
          <div className="ch04-retro" role="status" data-verdict={verdict}>
            <p>
              <b>{L.verdicts[verdict]}.</b> <Txt texte={c.retroactions[etat.choix]} />
            </p>
            <p className="ch04-retro__pourquoi">
              <span className="pl-capitales">{L.pourquoi}</span> <Txt texte={c.pourquoi} />
            </p>
          </div>
        )}

        <div className="ch04-chaine-cadre">
          <p className="pl-capitales ch04-chaine-cadre__titre">{L.chaine}</p>
          {etat.verifie ? (
            <ChaineVue chaine={chaine} L={L} mode="exploration" />
          ) : (
            <ChaineVide L={L} />
          )}
          {etat.verifie && c.hypothese && (
            <div className="ch04-hypothese">
              <Bascule actif={etat.hypothese} onChange={(v) => maj({ hypothese: v })} libelle={c.hypothese.libelle} detail={c.hypothese.detail} />
              {etat.hypothese && (
                <p className="ch04-hypothese__texte">
                  <Txt texte={c.hypothese.texte} />
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

// ───────────────────────────────────────────── présentation

function ClassementProjete({ donnees, revelation }: { donnees: DonneesClassement; revelation: number }) {
  const ids = donnees.presentation ?? donnees.cas.slice(0, 3).map((c) => c.id);
  const choisis = ids.map((id) => donnees.cas.find((c) => c.id === id)).filter((c): c is Cas => !!c);
  const L = donnees.libelles;
  return (
    <div className="ch04 ch04--projete">
      <p className="ch04-projete__question">
        <Txt texte={donnees.question} />
      </p>
      <ol className="ch04-projete__cas">
        {choisis.map((c, i) => (
          <li key={c.id}>
            <p className="ch04-projete__titre">
              <i>{i + 1}</i> {c.court}
            </p>
            <SpecimenVue s={c.specimen} compact />
            {revelation >= 1 ? <ChaineVue chaine={c.chaine} L={L} mode="presentation" vertical /> : <div className="ch04-projete__attente" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </div>
  );
}

// ───────────────────────────────────────────── la donnée telle qu’enregistrée

function SpecimenVue({ s, compact }: { s: Specimen; compact?: boolean }) {
  return (
    <figure className={"ch04-specimen" + (compact ? " ch04-specimen--compact" : "")} data-type={s.type}>
      <figcaption className="ch04-specimen__fichier">{s.fichier}</figcaption>
      {s.type === "texte" && (
        <>
          <pre className="ch04-brut">
            {s.lignes.map((ligne, i) => (
              <span key={i}>
                {i > 0 && "\n"}
                {ligne.split(",").map((morceau, j) => (
                  <span key={j}>
                    {j > 0 && ","}
                    {j > 0 && <wbr />}
                    {morceau}
                  </span>
                ))}
              </span>
            ))}
          </pre>
          {s.metadonnees && !compact && <Balises paires={s.metadonnees} />}
        </>
      )}
      {s.type === "photo" && (
        <div className="ch04-specimen__deux">
          <MatricePhoto legende={s.pixels} />
          <Balises paires={s.balises} />
        </div>
      )}
      {s.type === "raster" && (
        <div className="ch04-specimen__deux">
          <MatriceValeurs valeurs={s.valeurs} legende={s.legende} />
          <Balises paires={s.balises} />
        </div>
      )}
    </figure>
  );
}

function Balises({ paires }: { paires: [string, string][] }) {
  return (
    <dl className="ch04-balises">
      {paires.map(([k, v], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Une photographie : une matrice de pixels, rien d’autre. Dessinée comme une grille. */
function MatricePhoto({ legende }: { legende: string }) {
  const l = 120, h = 90, n = 12;
  const d: string[] = [];
  for (let i = 1; i < n; i++) d.push(`M${(i * l) / n} 0V${h}`);
  for (let j = 1; j < (n * 3) / 4; j++) d.push(`M0 ${(j * h * 4) / (n * 3)}H${l}`);
  return (
    <div className="ch04-matrice">
      <svg viewBox={`-1 -1 ${l + 2} ${h + 2}`} aria-hidden="true">
        <path d={d.join("")} className="ch04-matrice__grille" />
        <rect x="0" y="0" width={l} height={h} className="pl-trait" />
      </svg>
      <span>{legende}</span>
    </div>
  );
}

/** Extrait d’une matrice de valeurs (image satellitaire, plan numérisé). */
function MatriceValeurs({ valeurs, legende }: { valeurs: number[][]; legende: string }) {
  return (
    <div className="ch04-matrice">
      <table className="ch04-valeurs" aria-label={legende}>
        <tbody>
          {valeurs.map((ligne, i) => (
            <tr key={i}>
              {ligne.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <span>{legende}</span>
    </div>
  );
}

// ───────────────────────────────────────────── la chaîne de référence

type EtatLien = "plein" | "rompu" | "suppose" | "absent" | "fin";

function lienEntre(a: Maillon["etat"] | "depart", b: Maillon["etat"] | null): EtatLien {
  if (b === null) return "fin";
  if (a === "absent") return "absent";
  if (b === "absent") return "rompu";
  if (b === "hypothese" || a === "hypothese") return "suppose";
  return "plein";
}

function ChaineVue({ chaine, L, mode, vertical }: { chaine: Chaine; L: DonneesClassement["libelles"]; mode: "exploration" | "presentation"; vertical?: boolean }) {
  const etatLieu: Maillon["etat"] = chaine.lieu.forme === "aucun" ? "absent" : chaine.source.etat === "hypothese" ? "hypothese" : "present";
  const derive = chaine.type === "indirecte";
  const liens: EtatLien[] = [
    lienEntre("depart", chaine.designe.etat),
    lienEntre(chaine.designe.etat, chaine.source.etat),
    lienEntre(chaine.source.etat, etatLieu === "absent" ? "absent" : etatLieu),
    "fin",
  ];
  const texteLien = chaine.type === "indirecte" ? L.liens.cherche : L.liens.lit;
  return (
    <ol className={"ch04-chaine" + (vertical ? " ch04-chaine--verticale" : "")} data-type={chaine.type}>
      <Station etat="present" lien={liens[0]} titre={L.enregistre} depart>
        {null}
      </Station>
      <Station etat={chaine.designe.etat} lien={liens[1]} titre={L.designe} texteLien={liens[1] !== "absent" ? texteLien : undefined}>
        <Txt texte={chaine.designe.texte} />
      </Station>
      <Station etat={chaine.source.etat} lien={liens[2]} titre={L.source} texteLien={liens[2] === "plein" || liens[2] === "suppose" ? L.liens.designe : undefined}>
        <Txt texte={chaine.source.texte} />
      </Station>
      <Station etat={etatLieu} lien="fin" titre={L.lieu} lieu>
        {chaine.lieu.forme === "aucun" ? (
          <p className="ch04-aucun">{L.aucunLieu}</p>
        ) : (
          <>
            <PlanLieu lieu={chaine.lieu} derive={derive} mode={mode} />
            <p className={"ch04-legende-lieu" + (derive ? " ch04-legende-lieu--derive" : "")}>
              <Txt texte={chaine.legende} />
            </p>
          </>
        )}
      </Station>
    </ol>
  );
}

function Station({ etat, lien, titre, texteLien, children, depart, lieu }: { etat: Maillon["etat"]; lien: EtatLien; titre: string; texteLien?: string; children: ReactNode; depart?: boolean; lieu?: boolean }) {
  return (
    <li className={"ch04-station" + (depart ? " ch04-station--depart" : "") + (lieu ? " ch04-station--lieu" : "")} data-etat={etat} data-lien={lien}>
      <span className="ch04-rail" aria-hidden="true">
        <span className="ch04-noeud" />
        {lien === "rompu" ? (
          <>
            <span className="ch04-trait ch04-trait--court" />
            <svg className="ch04-coupure" viewBox="0 0 14 20">
              <path d="M2 16L8 4M6 16L12 4" />
            </svg>
            <span className="ch04-vide" />
          </>
        ) : lien !== "fin" ? (
          <>
            <span className="ch04-trait" />
            {(lien === "plein" || lien === "suppose") && (
              <svg className="ch04-pointe" viewBox="0 0 10 10">
                <path d="M0 0L10 5L0 10z" />
              </svg>
            )}
          </>
        ) : null}
        {texteLien && <span className="ch04-rail__texte">{texteLien}</span>}
      </span>
      <p className="pl-capitales ch04-station__titre">{titre}</p>
      {!depart && <div className="ch04-station__texte">{children}</div>}
    </li>
  );
}

/** Avant la réponse : la structure de la chaîne, sans contenu. */
function ChaineVide({ L }: { L: DonneesClassement["libelles"] }) {
  return (
    <div className="ch04-chaine-vide">
      <ol className="ch04-chaine" data-type="vide" aria-hidden="true">
        {[L.enregistre, L.designe, L.source, L.lieu].map((t, i) => (
          <li key={i} className="ch04-station" data-etat="absent" data-lien={i < 3 ? "absent" : "fin"}>
            <span className="ch04-rail">
              <span className="ch04-noeud" />
              {i < 3 && <span className="ch04-trait" />}
            </span>
            <p className="pl-capitales ch04-station__titre">{t}</p>
          </li>
        ))}
      </ol>
      <p className="ch04-chaine-vide__texte">{L.avantReponse}</p>
    </div>
  );
}

/** Glyphe du registre : la forme de la chaîne (directe, indirecte, rompue, conditionnelle). */
function GlypheChaine({ type }: { type: Chaine["type"] }) {
  return (
    <svg className="ch04-glyphe" viewBox="0 0 40 14" aria-hidden="true">
      <circle cx="3" cy="7" r="2.2" className="pl-plein" />
      {type === "directe" && (
        <>
          <path d="M5 7H33" className="ch04-glyphe__trait" />
          <circle cx="36" cy="7" r="2.8" className="pl-plein" />
        </>
      )}
      {type === "indirecte" && (
        <>
          <path d="M5 7H15M21 7H29" className="ch04-glyphe__trait" />
          <rect x="15" y="4" width="6" height="6" className="ch04-glyphe__trait" />
          <rect x="29.5" y="2.5" width="9" height="9" className="ch04-glyphe__zone" />
        </>
      )}
      {type === "rompue" && <path d="M5 7H15M16 11L20 3M20 11L24 3" className="ch04-glyphe__trait" />}
      {type === "conditionnelle" && (
        <>
          <path d="M5 7H33" className="ch04-glyphe__trait" strokeDasharray="3 3" />
          <circle cx="36" cy="7" r="2.6" className="ch04-glyphe__trait" />
        </>
      )}
    </svg>
  );
}

// ───────────────────────────────────────────── le lieu retrouvé, sur le plan du site

const EMPRISE_SITE = { xmin: -6, xmax: 106, ymin: -6, ymax: 86 };

function PlanLieu({ lieu, derive, mode }: { lieu: Lieu; derive: boolean; mode: "exploration" | "presentation" }) {
  const [ref, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  let l = Math.max(160, largeur);
  let h = Math.round(l * 0.76);
  // présentation : le plan occupe la hauteur qui reste dans la colonne
  if (mode === "presentation" && hauteur > 0 && h > hauteur) {
    h = Math.max(64, Math.floor(hauteur));
    l = Math.round(h / 0.76);
  }
  const fs = Math.max(mode === "presentation" ? 20 : 16.5, corps(l * 2.2, mode));
  const r = repere(EMPRISE_SITE, l, h, { g: 4, d: 4, h: 4, b: 4 });
  const id = "ch04-plan";
  const classePoint = derive ? "pl-derive-plein" : "pl-plein";
  return (
    <div ref={ref} className="ch04-plan">
      {largeur > 0 && (
        <svg width={l} height={h} viewBox={`0 0 ${l} ${h}`} role="img" aria-label="Plan du site de l’école">
          <Motifs id={id} />
          <defs>
            <pattern id={`${id}-points-derive`} width="6" height="6" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1" className="pl-derive-plein" />
            </pattern>
            <pattern id={`${id}-points-lache`} width="10" height="10" patternUnits="userSpaceOnUse">
              <circle cx="5" cy="5" r="1" className="pl-derive-plein" />
            </pattern>
          </defs>
          {lieu.forme === "territoire" ? (
            <g>
              <rect x={1} y={1} width={l - 2} height={h - 2} fill={`url(#${id}-points-lache)`} className="ch04-territoire" />
              <rect x={l / 2 - 5} y={h / 2 - 4} width={10} height={8} className="ch04-site-minuscule" />
            </g>
          ) : (
            <g>
              <FondSite r={r} fs={fs} id={id} />
              {lieu.forme === "point" && (
                <g>
                  {lieu.objet && <Ecart r={r} fs={fs} a={lieu.position} b={lieu.objet} />}
                  <circle cx={r.x(lieu.position.x)} cy={r.y(lieu.position.y)} r={5} className={classePoint} />
                  <circle cx={r.x(lieu.position.x)} cy={r.y(lieu.position.y)} r={9} className={derive ? "pl-derive-trait" : "pl-trait"} />
                </g>
              )}
              {lieu.forme === "zone" && <path d={chemin(r, lieu.polygone, true)} className={derive ? "pl-derive-zone" : "pl-trait pl-trait--fort"} />}
              {lieu.forme === "zone-floue" && (
                <g>
                  <path d={chemin(r, lieu.polygone, true)} fill={`url(#${id}-points-derive)`} stroke="none" />
                  <circle cx={r.x(lieu.centre.x)} cy={r.y(lieu.centre.y)} r={4.5} className="pl-derive-plein" />
                </g>
              )}
              {lieu.forme === "image" && <ImageSurPlan r={r} rect={lieu.rect} pas={lieu.pixel * 20} />}
              <Echelle r={r} metres={20} x={r.x(TERRAIN.xmin) + 4} y={r.y(TERRAIN.ymin) - 5} fs={fs} />
            </g>
          )}
        </svg>
      )}
    </div>
  );
}

/** Écart entre le lieu retrouvé et l’objet qui intéresse (l’arbre) : ligne de rappel et distance calculée. */
function Ecart({ r, fs, a, b }: { r: ReturnType<typeof repere>; fs: number; a: Point; b: Point }) {
  const [ax, ay] = r.pt(a), [bx, by] = r.pt(b);
  const horizontal = Math.abs(bx - ax) >= Math.abs(by - ay);
  const mx = (ax + bx) / 2, my = (ay + by) / 2;
  return (
    <g>
      <path d={`M${ax} ${ay}L${bx} ${by}`} className="pl-rappel" />
      <circle cx={bx} cy={by} r={4} className="ch04-objet" />
      <text x={horizontal ? mx : mx + fs * 0.6} y={horizontal ? my - fs * 0.55 : my + fs * 0.35} textAnchor={horizontal ? "middle" : "start"} fontSize={fs} className="pl-derive-texte pl-masque pl-fort">
        {m(distance(a, b), 0)}
      </text>
    </g>
  );
}

/** Emprise d’une image géoréférencée : son cadre et, en filet, un quadrillage tous les 20 pixels. */
function ImageSurPlan({ r, rect, pas }: { r: ReturnType<typeof repere>; rect: { xmin: number; xmax: number; ymin: number; ymax: number }; pas: number }) {
  const d: string[] = [];
  for (let x = rect.xmin + pas; x < rect.xmax - 1e-6; x += pas) d.push(`M${r.x(x)} ${r.y(rect.ymin)}V${r.y(rect.ymax)}`);
  for (let y = rect.ymin + pas; y < rect.ymax - 1e-6; y += pas) d.push(`M${r.x(rect.xmin)} ${r.y(y)}H${r.x(rect.xmax)}`);
  return (
    <g>
      <path d={d.join("")} className="ch04-pixels" />
      <path d={rectChemin(r, rect.xmin, rect.ymin, rect.xmax, rect.ymax)} className="pl-trait pl-trait--fort" />
      <circle cx={r.x(rect.xmin)} cy={r.y(rect.ymax)} r={4} className="pl-plein" />
    </g>
  );
}

