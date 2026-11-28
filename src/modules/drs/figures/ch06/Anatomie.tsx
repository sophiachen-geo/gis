/**
 * Fig. 6.1 — Inspecteur d’une donnée à référence spatiale.
 *
 * La même entité est montrée trois fois : sa géométrie (le plan), sa fiche (texte, par
 * composante) et sa ligne dans la table d’attributs ; des lignes de rappel relient les trois.
 * Le jeu de données entier est enfermé entre deux crochets : métadonnées en haut, qualité en
 * bas. Elles ne se mélangent jamais aux attributs d’une entité.
 */
import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Composante, GlypheComposante, Choix, type TypeComposante } from "../../../../plateforme/ui";
import { repere, Axes, Motifs, Echelle } from "../../../../plateforme/plan";
import { useTaille } from "../../../../plateforme/interactions";
import { corpsFig as corps } from "./outils";
import { nb, nbSouple, couple, degres, INSEC } from "../../../../plateforme/format";
import { Txt } from "../../../../plateforme/texte";
import { versMTM7, versGeographique, dimension, mesureGeometrie, adequation, valeurQualite } from "./modele";
import type { DonneesAnatomie, EntiteJeu, CoucheJeu } from "./types";
import { useAncres, Fils } from "./fils";
import "./ch06.css";

const ORDRE: TypeComposante[] = ["reference", "geometrie", "attributs", "temps", "metadonnees", "qualite"];
const NOM_TYPE = { Point: "Point", LineString: "Ligne", Polygon: "Polygone" } as const;
const wkt = (v: number) => String(Math.round(v * 100) / 100);

/** Valeur d’un attribut, à la française, avec son unité. */
function valeurLisible(v: string | number | null, unite?: string): string {
  if (v == null) return "—";
  if (typeof v === "number") return unite ? nbSouple(v, 2) + INSEC + unite : Number.isInteger(v) ? String(v) : nbSouple(v, 2);
  return v;
}

export function Anatomie(props: FigureProps<DonneesAnatomie>) {
  return props.mode === "presentation" ? <AnatomiePresentation donnees={props.donnees} revelation={props.revelation} /> : <AnatomieExploration {...props} />;
}

/** Présentation : l’érable A, ses quatre composantes d’entité ; la révélation ajoute l’enveloppe du jeu (M, Q). */
function AnatomiePresentation({ donnees, revelation }: { donnees: DonneesAnatomie; revelation: number }) {
  const { jeu, textes: t } = donnees;
  const revele = revelation >= 1;
  const { carte, ancre } = useAncres();
  const entite = jeu.entites.find((e) => e.cle === donnees.selection) ?? jeu.entites[0];
  const couche = jeu.couches.find((c) => c.id === entite.couche)!;
  const S = versMTM7(jeu.origine, entite.geometrie.sommets[0]);
  const champsT = couche.champs.filter((c) => c.composante === "temps");
  const A = couche.champs.filter((c) => donnees.champsPresentation.includes(c.nom));
  const lignes: [TypeComposante, ReactNode][] = [
    ["reference", <>EPSG:{jeu.epsg} · {jeu.nomSRC} <span className="pl-gris">{donnees.resumePresentation.srcJeu}</span></>],
    ["geometrie", <>{NOM_TYPE[entite.geometrie.type]} · E {nb(S.E, 2)} · N {nb(S.N, 2)}</>],
    ["attributs", A.map((c) => valeurLisible(entite.valeurs[c.nom], c.unite)).join(" · ")],
    ["temps", champsT.length ? champsT.map((c) => `${c.nom} ${valeurLisible(entite.valeurs[c.nom])}`).join(" · ") : donnees.resumePresentation.aucunTemps],
  ];
  const paires: [string, string][] = [["rec-geometrie", "geom"]];
  if (revele) paires.push(["rec-reference", "meta"]);
  return (
    <div className="ch06-anat ch06-anat--pres">
      <div className="ch06-jeu" data-revele={revele || undefined}>
        <i className="ch06-crochet ch06-crochet--hg" aria-hidden="true" />
        <i className="ch06-crochet ch06-crochet--hd" aria-hidden="true" />
        <i className="ch06-crochet ch06-crochet--bg" aria-hidden="true" />
        <i className="ch06-crochet ch06-crochet--bd" aria-hidden="true" />
        <header className="ch06-jeu__tete ch06-niveau-jeu" aria-hidden={!revele || undefined}>
          <p className="ch06-jeu__titre" ref={ancre("meta")}>
            <Composante type="metadonnees" />
            <span className="pl-gris">·</span>
            <span className="pl-capitales">{t.jeu}</span>
            <b>{jeu.fichier}</b>
          </p>
          <p className="ch06-pres__ligne">
            <Txt texte={donnees.resumePresentation.meta} />
          </p>
        </header>
        <div className="ch06-jeu__corps">
          <div className="ch06-plan-cadre">
            <PlanSite donnees={donnees} entite={entite} pres actif={null} sommet={null} ancre={ancre} onChoisir={() => undefined} />
          </div>
          <section className="ch06-fiche" aria-label={`${t.entite} ${entite.nom}`}>
            <p className="pl-capitales ch06-fiche__lieu">
              {t.entite} · {couche.nom} · fid {entite.fid}
            </p>
            <h4 className="ch06-fiche__nom">{entite.nom}</h4>
            <dl className="ch06-fiche-pres">
              {lignes.map(([c, v]) => (
                <div key={c} ref={ancre(`rec-${c}`)}>
                  <dt>
                    <Composante type={c} />
                  </dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
        <footer className="ch06-jeu__pied ch06-niveau-jeu" aria-hidden={!revele || undefined}>
          <p className="ch06-jeu__titre">
            <Composante type="qualite" />
          </p>
          <p className="ch06-pres__ligne">
            <Txt texte={donnees.resumePresentation.qualite} />
          </p>
        </footer>
      </div>
      <Fils carte={carte} paires={paires} version={revele} />
    </div>
  );
}

function AnatomieExploration({ donnees, mode, revelation }: FigureProps<DonneesAnatomie>) {
  const { jeu, textes: t } = donnees;
  const pres = mode === "presentation";
  const [selection, setSelection] = useState(donnees.selection);
  const [focus, setFocus] = useState<TypeComposante | null>(null);
  const [survol, setSurvol] = useState<TypeComposante | null>(null);
  const [sommet, setSommet] = useState<number | null>(null);
  const [usage, setUsage] = useState(jeu.usageInitial);
  const racine = useRef<HTMLDivElement>(null);
  const { carte, ancre } = useAncres();
  const actif = survol ?? focus;
  const revele = !pres || revelation >= 1;

  const entite = jeu.entites.find((e) => e.cle === (pres ? donnees.selection : selection)) ?? jeu.entites[0];
  const couche = jeu.couches.find((c) => c.id === entite.couche)!;
  const lignes = jeu.entites.filter((e) => e.couche === couche.id);
  const champsA = couche.champs.filter((c) => c.composante === "attributs");
  const champsT = couche.champs.filter((c) => c.composante === "temps");

  const paires: [string, string][] = [];
  if (actif === "reference") paires.push(["rec-reference", "meta-src"], ["rec-reference", "plan-origine"]);
  if (actif === "geometrie") paires.push(["rec-geometrie", "geom"], ["rec-geometrie", "td-geom"]);
  if (actif === "attributs") paires.push(["rec-attributs", "td-attr"]);
  if (actif === "temps") paires.push(["rec-temps", champsT.length ? "td-temps" : "meta-periode"], ...(champsT.length ? [["rec-temps", "meta-periode"] as [string, string]] : []));
  if (sommet != null) paires.push([`ligne-sommet-${sommet}`, `sommet-${sommet}`]);
  if (pres && revele) paires.push(["rec-reference", "meta-src"]);
  if (pres) paires.push(["rec-geometrie", "geom"]);

  const attenue = (c: TypeComposante) => actif != null && actif !== c;
  const survolerSection = (c: TypeComposante) => ({ onMouseEnter: () => setSurvol(c), onMouseLeave: () => setSurvol(null) });

  return (
    <div className={"ch06-anat" + (pres ? " ch06-anat--pres" : "")} ref={racine} data-actif={actif ?? undefined}>
      {!pres && (
        <div className="ch06-anat__commandes">
          <div className="ch06-rangee" role="group" aria-label={t.composantes}>
            <span className="pl-capitales ch06-rangee__titre">{t.composantes}</span>
            {ORDRE.map((c) => (
              <button key={c} type="button" className="ch06-composante-bouton" aria-pressed={focus === c} onClick={() => setFocus((f) => (f === c ? null : c))} onMouseEnter={() => setSurvol(c)} onMouseLeave={() => setSurvol(null)} onFocus={() => setSurvol(c)} onBlur={() => setSurvol(null)}>
                <Composante type={c} />
              </button>
            ))}
          </div>
          <div className="ch06-rangee" role="group" aria-label={t.entites}>
            <span className="pl-capitales ch06-rangee__titre">{t.entites}</span>
            {jeu.entites.map((e) => (
              <button key={e.cle} type="button" className="ch06-choix-texte" aria-pressed={e.cle === selection} onClick={() => { setSelection(e.cle); setSommet(null); }}>
                {e.nom}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="ch06-jeu" data-revele={revele || undefined} data-fort={actif === "metadonnees" || actif === "qualite" || undefined}>
        <i className="ch06-crochet ch06-crochet--hg" aria-hidden="true" />
        <i className="ch06-crochet ch06-crochet--hd" aria-hidden="true" />
        <i className="ch06-crochet ch06-crochet--bg" aria-hidden="true" />
        <i className="ch06-crochet ch06-crochet--bd" aria-hidden="true" />

        <header className="ch06-jeu__tete ch06-niveau-jeu" data-attenue={(actif && actif !== "metadonnees" && actif !== "reference" && actif !== "temps") || undefined} aria-hidden={!revele || undefined}>
          <p className="ch06-jeu__titre" ref={ancre("meta")}>
            <Composante type="metadonnees" avecNom={false} />
            <span className="pl-capitales">{t.jeu}</span>
            <b>{jeu.fichier}</b>
            {!pres && <span>{jeu.titre}</span>}
            <span className="pl-gris">{t.resumeJeu}</span>
          </p>
          <dl className="ch06-meta">
            {jeu.metadonnees
              .filter((it) => !pres || ["src", "periode", "producteur", "methode"].includes(it.cle))
              .map((it) => (
                <div key={it.cle} ref={ancre(`meta-${it.cle}`)} data-aussi={it.aussi} data-allume={(actif === "metadonnees" || (it.aussi && actif === it.aussi) || (it.cle === "periode" && actif === "temps")) || undefined}>
                  <dt>{it.libelle}</dt>
                  <dd>
                    <Txt texte={it.valeur} />
                  </dd>
                </div>
              ))}
          </dl>
        </header>

        <div className="ch06-jeu__corps">
          <div className="ch06-plan-cadre">
            <PlanSite donnees={donnees} entite={entite} pres={pres} actif={actif} sommet={sommet} ancre={ancre} onChoisir={(c) => { setSelection(c); setSommet(null); }} />
          </div>

          <section className="ch06-fiche" aria-live="polite" aria-label={`${t.entite} ${entite.nom}`}>
            <p className="pl-capitales ch06-fiche__lieu">
              {t.entite} · {couche.nom} · fid {entite.fid}
            </p>
            <h4 className="ch06-fiche__nom">{entite.nom}</h4>

            <SectionReference donnees={donnees} entite={entite} pres={pres} attenue={attenue("reference")} ancre={ancre} survoler={survolerSection("reference")} />
            <SectionGeometrie donnees={donnees} entite={entite} pres={pres} attenue={attenue("geometrie")} ancre={ancre} survoler={survolerSection("geometrie")} sommet={sommet} setSommet={setSommet} />
            <section className="ch06-section" data-composante="attributs" data-attenue={attenue("attributs") || undefined} ref={ancre("rec-attributs")} {...survolerSection("attributs")}>
              <h5>
                <Composante type="attributs" />
              </h5>
              {!pres && <p className="ch06-section__def">{donnees.composantes.attributs}</p>}
              <dl className="ch06-paires">
                {champsA.filter((c) => !pres || donnees.champsPresentation.includes(c.nom)).map((c) => (
                  <div key={c.nom}>
                    <dt>{c.nom}</dt>
                    <dd>{valeurLisible(entite.valeurs[c.nom], c.unite)}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section className="ch06-section" data-composante="temps" data-attenue={attenue("temps") || undefined} ref={ancre("rec-temps")} {...survolerSection("temps")}>
              <h5>
                <Composante type="temps" />
              </h5>
              {champsT.length > 0 && (
                <dl className="ch06-paires">
                  {champsT.map((c) => (
                    <div key={c.nom}>
                      <dt>{c.nom}</dt>
                      <dd>{valeurLisible(entite.valeurs[c.nom])}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {(!pres || champsT.length === 0) && (
                <p className="ch06-section__texte" data-sans-temps={champsT.length === 0 || undefined}>
                  <Txt texte={entite.temps} />
                </p>
              )}
            </section>
            {!pres && (
              <p className="ch06-fiche__hors">
                <Composante type="metadonnees" avecNom={false} /> <Composante type="qualite" avecNom={false} /> <Txt texte={t.horsEntite} />
              </p>
            )}
          </section>
        </div>

        {!pres && <TableCouche origine={jeu.origine} couche={couche} lignes={lignes} entite={entite} actif={actif} ancre={ancre} titre={t.table} onChoisir={(c) => { setSelection(c); setSommet(null); }} />}

        <Qualite donnees={donnees} entite={entite} pres={pres} usage={usage} setUsage={setUsage} actif={actif} revele={revele} />
      </div>
      <Fils carte={carte} paires={paires} version={`${entite.cle}|${actif}|${sommet}|${revele}|${usage}`} />
    </div>
  );
}

// ───────────────────────────────────────────── fiche : référence spatiale et géométrie

type Ancre = (cle: string) => (el: Element | null) => void;
type Survoler = { onMouseEnter: () => void; onMouseLeave: () => void };

function SectionReference({ donnees, entite, pres, attenue, ancre, survoler }: { donnees: DonneesAnatomie; entite: EntiteJeu; pres: boolean; attenue: boolean; ancre: Ancre; survoler: Survoler }) {
  const { jeu, textes: t } = donnees;
  const p = entite.geometrie.sommets[0];
  const g = versGeographique(jeu.origine, p);
  const etiquette = entite.geometrie.type === "Point" ? "" : " · sommet 1";
  return (
    <section className="ch06-section" data-composante="reference" data-attenue={attenue || undefined} ref={ancre("rec-reference")} {...survoler}>
      <h5>
        <Composante type="reference" />
      </h5>
      {!pres && <p className="ch06-section__def">{donnees.composantes.reference}</p>}
      <dl className="ch06-paires">
        <div>
          <dt>{t.srcDeclare}</dt>
          <dd>
            EPSG:{jeu.epsg} · {jeu.nomSRC}
          </dd>
        </div>
        {!pres && (
          <div>
            <dt>
              {t.repereLocal}
              {etiquette}
            </dt>
            <dd>
              <span className="pl-info">{couple(p.x, p.y, 2)}</span> <small className="ch06-calcule">{t.calcule}</small>
              <small className="ch06-section__formule">{t.conversion.replace("{E}", nb(jeu.origine.E)).replace("{N}", nb(jeu.origine.N))}</small>
            </dd>
          </div>
        )}
        {!pres && (
          <div>
            <dt>
              {t.geographiques}
              {etiquette}
            </dt>
            <dd>
              <span className="pl-info">
                {degres(g.lat, "lat")} ; {degres(g.lon, "lon")}
              </span>{" "}
              <small className="ch06-calcule">{t.calcule}</small>
            </dd>
          </div>
        )}
      </dl>
    </section>
  );
}

function SectionGeometrie({ donnees, entite, pres, attenue, ancre, survoler, sommet, setSommet }: { donnees: DonneesAnatomie; entite: EntiteJeu; pres: boolean; attenue: boolean; ancre: Ancre; survoler: Survoler; sommet: number | null; setSommet: (i: number | null) => void }) {
  const { jeu, textes: t } = donnees;
  const g = entite.geometrie;
  const me = mesureGeometrie(g);
  const S = g.sommets.map((p) => versMTM7(jeu.origine, p));
  return (
    <section className="ch06-section" data-composante="geometrie" data-attenue={attenue || undefined} ref={ancre("rec-geometrie")} {...survoler}>
      <h5>
        <Composante type="geometrie" />
      </h5>
      {!pres && <p className="ch06-section__def">{donnees.composantes.geometrie}</p>}
      <p className="ch06-section__texte">
        <b>{NOM_TYPE[g.type]}</b> ({g.type}) · dimension {dimension(g)} · {g.sommets.length} {g.sommets.length > 1 ? "sommets" : "sommet"}
        {g.type === "Polygon" && " (le premier ferme le contour)"}
        {me.aire != null && (
          <>
            {" "}
            · <span className="pl-info">aire {nb(me.aire)}{INSEC}m²</span> <small className="ch06-calcule">{t.calcule}</small>
          </>
        )}
        {me.longueur != null && (
          <>
            {" "}
            · <span className="pl-info">longueur {nb(me.longueur, 1)}{INSEC}m</span> <small className="ch06-calcule">{t.calcule}</small>
          </>
        )}
      </p>
      {pres ? (
        <p className="ch06-section__texte">
          E {nb(S[0].E, 2)} · N {nb(S[0].N, 2)} <span className="pl-gris">(m, EPSG:{jeu.epsg})</span>
        </p>
      ) : (
        <table className="pl-tableau ch06-sommets">
          <caption>Coordonnées enregistrées (m), EPSG:{jeu.epsg}</caption>
          <thead>
            <tr>
              <th scope="col">Sommet</th>
              <th scope="col" className="pl-num">E</th>
              <th scope="col" className="pl-num">N</th>
            </tr>
          </thead>
          <tbody>
            {S.map((e, i) => (
              <tr key={i} ref={ancre(`ligne-sommet-${i}`)} aria-selected={sommet === i} onMouseEnter={() => setSommet(i)} onMouseLeave={() => setSommet(null)}>
                <th scope="row">
                  <button type="button" className="ch06-bouton-cellule" onFocus={() => setSommet(i)} onBlur={() => setSommet(null)} aria-label={`Sommet ${i + 1}`}>
                    {i + 1}
                  </button>
                </th>
                <td className="pl-num">{nb(e.E, 2)}</td>
                <td className="pl-num">{nb(e.N, 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

// ───────────────────────────────────────────── table d’attributs de la couche

function wktEntite(e: EntiteJeu, origine: { E: number; N: number }) {
  const S = e.geometrie.sommets.map((p) => versMTM7(origine, p));
  const c = (i: number) => `${wkt(S[i].E)} ${wkt(S[i].N)}`;
  if (e.geometrie.type === "Point") return `POINT (${c(0)})`;
  if (e.geometrie.type === "LineString") return `LINESTRING (${c(0)}, ${c(1)}, …)`;
  return `POLYGON ((${c(0)}, ${c(1)}, …))`;
}

function TableCouche({ origine, couche, lignes, entite, actif, ancre, titre, onChoisir }: { origine: { E: number; N: number }; couche: CoucheJeu; lignes: EntiteJeu[]; entite: EntiteJeu; actif: TypeComposante | null; ancre: Ancre; titre: string; onChoisir: (cle: string) => void }) {
  const premierA = couche.champs.find((c) => c.composante === "attributs")?.nom;
  const premierT = couche.champs.find((c) => c.composante === "temps")?.nom;
  const att = (c: TypeComposante) => (actif != null && actif !== c) || undefined;
  return (
    <div className="ch06-table" ref={ancre("table")}>
      <p className="ch06-table__titre">
        <Composante type="attributs" avecNom={false} /> <span className="pl-capitales">{titre}</span> <b>{couche.nom}</b>{" "}
        <span className="pl-gris">
          · {lignes.length} {lignes.length > 1 ? "entités" : "entité"} · {entite.geometrie.type}
        </span>
      </p>
      <div className="pl-tableau-cadre">
        <table className="pl-tableau">
          <thead>
            <tr>
              <th scope="col">fid</th>
              {couche.champs.map((c) => (
                <th key={c.nom} scope="col" className={c.num ? "pl-num" : undefined} data-attenue={att(c.composante)}>
                  <GlypheComposante type={c.composante} taille="1.05em" /> {c.nom}
                </th>
              ))}
              <th scope="col" data-attenue={att("geometrie")}>
                <GlypheComposante type="geometrie" taille="1.05em" /> geom
              </th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((e) => {
              const choisie = e.cle === entite.cle;
              return (
                <tr key={e.cle} aria-selected={choisie} onClick={() => onChoisir(e.cle)} className="ch06-ligne-cliquable">
                  <th scope="row">
                    <button type="button" className="ch06-bouton-cellule" onClick={(ev) => { ev.stopPropagation(); onChoisir(e.cle); }} aria-label={`Choisir ${e.nom}`}>
                      {e.fid}
                    </button>
                  </th>
                  {couche.champs.map((c) => (
                    <td key={c.nom} className={c.num ? "pl-num" : undefined} data-attenue={att(c.composante)} ref={choisie && c.nom === premierA ? ancre("td-attr") : choisie && c.nom === premierT ? ancre("td-temps") : undefined}>
                      {valeurLisible(e.valeurs[c.nom])}
                    </td>
                  ))}
                  <td className="ch06-wkt" data-attenue={att("geometrie")} ref={choisie ? ancre("td-geom") : undefined}>
                    {wktEntite(e, origine)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────── qualité du jeu et adéquation à l’usage

function Qualite({ donnees, entite, pres, usage, setUsage, actif, revele }: { donnees: DonneesAnatomie; entite: EntiteJeu; pres: boolean; usage: string; setUsage: (u: string) => void; actif: TypeComposante | null; revele: boolean }) {
  const { jeu, textes: t } = donnees;
  const u = jeu.usages.find((x) => x.cle === usage) ?? jeu.usages[0];
  const bilan = adequation(jeu.qualite, u.exigences, jeu.dateUsage);
  const surEntite = (portee: string) => portee === "jeu" || portee === entite.couche;
  const unite = (v: number, un: string) => (un === "%" ? nbSouple(v, 1) + INSEC + "%" : un === "ans" ? nb(v, 1) + INSEC + "ans" : nbSouple(v, 2) + INSEC + un);
  if (pres)
    return (
      <footer className="ch06-jeu__pied ch06-niveau-jeu" aria-hidden={!revele || undefined}>
        <p className="ch06-jeu__titre">
          <Composante type="qualite" avecNom={false} />
          <span className="pl-capitales">{t.qualite}</span>
        </p>
        <dl className="ch06-meta ch06-meta--qualite">
          {jeu.qualite.map((q) => (
            <div key={q.cle}>
              <dt>{q.nom}</dt>
              <dd>
                <Txt texte={q.valeurTexte} />
              </dd>
            </div>
          ))}
        </dl>
      </footer>
    );
  return (
    <footer className="ch06-jeu__pied ch06-niveau-jeu" data-attenue={(actif && actif !== "qualite") || undefined}>
      <p className="ch06-jeu__titre">
        <Composante type="qualite" avecNom={false} />
        <span className="pl-capitales">{t.qualite}</span>
        <span className="pl-gris">{donnees.composantes.qualite}</span>
      </p>
      <div className="ch06-usages">
        <Choix legende={t.usage} valeur={usage} onChange={setUsage} horizontal options={jeu.usages.map((x) => ({ valeur: x.cle, libelle: x.nom }))} />
      </div>
      <div className="pl-tableau-cadre">
        <table className="pl-tableau ch06-qualite">
          <thead>
            <tr>
              <th scope="col">Élément</th>
              <th scope="col">Portée</th>
              <th scope="col">Valeur</th>
              <th scope="col" className="pl-num">Exigence</th>
              <th scope="col">Verdict</th>
              <th scope="col">Signification</th>
            </tr>
          </thead>
          <tbody>
            {jeu.qualite.map((q) => {
              const d = bilan.details.find((x) => x.cle === q.cle)!;
              const age = q.date ? valeurQualite(q, jeu.dateUsage) : null;
              return (
                <tr key={q.cle} data-hors={!surEntite(q.portee) || undefined} data-cle={q.cle}>
                  <th scope="row">{q.nom}</th>
                  <td>
                    {q.porteeTexte}
                    {!surEntite(q.portee) && <small className="ch06-hors">{t.horsPortee}</small>}
                  </td>
                  <td>
                    <Txt texte={q.valeurTexte} />
                    {age != null && (
                      <small className="ch06-age">
                        <span className="pl-info">{unite(age, "ans")}</span> {t.dateUsage}
                      </small>
                    )}
                  </td>
                  <td className="pl-num">{d.exigence == null ? "—" : (q.sens === "auPlus" ? "≤" : "≥") + INSEC + unite(d.exigence, q.unite)}</td>
                  <td className={d.ok == null ? "ch06-verdict" : "pl-derive-cellule ch06-verdict"} data-verdict={d.ok == null ? "sans" : d.ok ? "oui" : "non"}>
                    {d.ok == null ? t.sansExigence : d.ok ? `✓ ${t.suffit}` : `✗ ${t.insuffisant}`}
                  </td>
                  <td className="ch06-qualite__sens">
                    <Txt texte={q.signification} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="ch06-bilan" role="status">
        <span className="pl-info">
          <b>{bilan.adequat ? t.adequat : t.nonAdequat}</b>
        </span>{" "}
        <span className="pl-gris">— {u.nom}</span>
      </p>
    </footer>
  );
}

// ───────────────────────────────────────────── le plan du site (géométrie)

/** Quadrillage limité au terrain (le cadre de présentation est plus haut que le plan). */
function grilleTerrain(r: ReturnType<typeof repere>, t: { xmin: number; xmax: number; ymin: number; ymax: number }, pas: number) {
  let d = "";
  for (let x = t.xmin; x <= t.xmax + 1e-9; x += pas) d += `M${r.x(x)} ${r.y(t.ymin)}V${r.y(t.ymax)}`;
  for (let y = t.ymin; y <= t.ymax + 1e-9; y += pas) d += `M${r.x(t.xmin)} ${r.y(y)}H${r.x(t.xmax)}`;
  return d;
}

function PlanSite({ donnees, entite, pres, actif, sommet, ancre, onChoisir }: { donnees: DonneesAnatomie; entite: EntiteJeu; pres: boolean; actif: TypeComposante | null; sommet: number | null; ancre: Ancre; onChoisir: (cle: string) => void }) {
  const { jeu, textes: t } = donnees;
  const [ref, { largeur, hauteur: hDispo }] = useTaille<HTMLDivElement>();
  const uid = useId().replace(/:/g, "");
  const fs = corps(largeur || 600, pres ? "presentation" : "exploration");
  const emp = { xmin: jeu.terrain.xmin - 2, xmax: jeu.terrain.xmax + 2, ymin: jeu.terrain.ymin - 2, ymax: jeu.terrain.ymax + 3 };
  const marges = { g: fs * 3.4, d: fs * 0.8, h: fs * 1.2, b: fs * 3.4 };
  const hNat = ((largeur - marges.g - marges.d) * (emp.ymax - emp.ymin)) / (emp.xmax - emp.xmin) + marges.h + marges.b;
  const hauteur = pres ? Math.max(200, hDispo) : Math.max(220, hNat);
  const r = useMemo(() => repere(emp, Math.max(largeur, 10), hauteur, marges), [largeur, hauteur, fs]); // eslint-disable-line
  const touche = (cle: string) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onChoisir(cle);
    }
  };
  const ordre = [...jeu.entites].sort((a, b) => dimension(b.geometrie) - dimension(a.geometrie));
  const sel = entite.cle;
  const G = entite.geometrie;
  const rPt = fs * 0.32;
  const montrerSommets = !pres && G.type !== "Point";
  const o = r.pt({ x: 0, y: 0 });

  return (
    <div className="ch06-plan" ref={ref} style={pres ? { height: "100%" } : { height: hauteur }}>
      {largeur > 0 && (
        <svg width={largeur} height={hauteur} role="group" aria-label="Plan du site, repère local (m)">
          <Motifs id={uid} />
          <path d={grilleTerrain(r, jeu.terrain, 10)} className="pl-quadrillage" />
          <rect x={r.x(jeu.terrain.xmin)} y={r.y(jeu.terrain.ymax)} width={(jeu.terrain.xmax - jeu.terrain.xmin) * r.k} height={(jeu.terrain.ymax - jeu.terrain.ymin) * r.k} className="pl-contexte" />
          <Axes r={r} pas={20} fs={fs} longueurX={jeu.terrain.xmax + 1} longueurY={jeu.terrain.ymax + 2} etiquettes={!pres || largeur > 500} />

          {/* origine du repère local : la borne B-0 et ses coordonnées MTM 7 (définition du repère) */}
          <g className="ch06-origine" data-allume={actif === "reference" || undefined}>
            <path d={`M${o[0]} ${o[1] - fs * 0.75}l${fs * 0.42} ${fs * 0.82}h${-fs * 0.84}z`} className="pl-creux" ref={ancre("plan-origine")} />
            {!pres && (
              <text x={o[0] + fs * 0.7} y={o[1] - fs * 0.55} fontSize={fs * 0.82} className={(actif === "reference" ? "pl-fort" : "pl-gris") + " pl-masque"}>
                {t.origine}
                {largeur > 560 && ` = E ${nb(jeu.origine.E)} · N ${nb(jeu.origine.N)}`}
              </text>
            )}
          </g>

          {ordre.map((e) => {
            const choisie = e.cle === sel;
            const g = e.geometrie;
            const pts = g.sommets.map((p) => r.pt(p));
            const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("") + (g.type === "Polygon" ? "Z" : "");
            const commun = {
              role: "button",
              tabIndex: pres ? -1 : 0,
              "aria-label": e.nom,
              "aria-pressed": choisie,
              onClick: () => onChoisir(e.cle),
              onKeyDown: touche(e.cle),
              className: "ch06-objet" + (choisie ? " ch06-objet--choisi" : ""),
              "data-cle": e.cle,
            } as const;
            if (g.type === "Point") {
              const [x, y] = pts[0];
              return (
                <g key={e.cle} {...commun}>
                  <circle cx={x} cy={y} r={rPt * 3} className="ch06-cible" />
                  {choisie && <circle cx={x} cy={y} r={rPt * 2.1} className="pl-trait pl-trait--fort" fill="none" />}
                  <circle cx={x} cy={y} r={rPt} className="pl-plein" ref={choisie ? ancre("geom") : undefined} />
                  {choisie ? (
                    <text x={x - rPt * 2.8} y={y + fs * 0.35} textAnchor="end" fontSize={fs} className="pl-fort pl-masque">
                      {pres ? e.valeurs.id ?? e.nom : e.nom}
                    </text>
                  ) : (
                    <text x={x + rPt * 2.6} y={y + fs * 0.35} fontSize={fs * 0.9} className="pl-masque">
                      {e.valeurs.id ?? e.nom}
                    </text>
                  )}
                </g>
              );
            }
            if (g.type === "Polygon") {
              const c = r.pt({ x: g.sommets.reduce((s, p) => s + p.x, 0) / g.sommets.length, y: g.sommets.reduce((s, p) => s + p.y, 0) / g.sommets.length });
              return (
                <g key={e.cle} {...commun}>
                  <path d={d} style={{ fill: `url(#${uid}-hachures)` }} className={choisie ? "pl-trait pl-trait--fort" : "pl-trait"} ref={choisie ? ancre("geom") : undefined} />
                  <path d={d} className="ch06-cible" />
                  <text x={c[0]} y={c[1] + fs * 0.35} textAnchor="middle" fontSize={fs * 0.95} className={(choisie ? "pl-fort " : "") + "pl-masque"}>
                    {e.nom}
                  </text>
                </g>
              );
            }
            const debut = pts[0];
            return (
              <g key={e.cle} {...commun}>
                <path d={d} className="ch06-cible ch06-cible--ligne" />
                <path d={d} className={choisie ? "ch06-allee ch06-allee--choisie" : "ch06-allee"} ref={choisie ? ancre("geom") : undefined} />
                {!pres && (
                  <text x={debut[0] + fs * 0.5} y={debut[1] - fs * 0.6} fontSize={fs * 0.9} className={(choisie ? "pl-fort " : "") + "pl-masque"}>
                    {e.nom}
                  </text>
                )}
              </g>
            );
          })}

          {montrerSommets &&
            G.sommets.map((p, i) => {
              const [x, y] = r.pt(p);
              const fort = sommet === i || actif === "geometrie";
              return (
                <g key={i} className="ch06-sommet" data-fort={fort || undefined}>
                  <rect x={x - fs * 0.28} y={y - fs * 0.28} width={fs * 0.56} height={fs * 0.56} className="pl-creux" ref={ancre(`sommet-${i}`)} />
                  <text x={x + fs * 0.45} y={y - fs * 0.45} fontSize={fs * 0.82} className="pl-fort pl-masque">
                    {i + 1}
                  </text>
                </g>
              );
            })}

          <Echelle r={r} metres={20} x={r.x(jeu.terrain.xmax) - 20 * r.k} y={r.y(jeu.terrain.ymin) + fs * 3} fs={fs} />
        </svg>
      )}
    </div>
  );
}

