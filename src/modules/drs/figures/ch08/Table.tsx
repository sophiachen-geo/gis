/**
 * Table d’attributs et inspecteur du laboratoire. Colonnes « observé » (données, noir) et
 * « calculé » (information, accent + filet tireté + mot). La ligne choisie porte
 * aria-selected ; la sélection est partagée avec la carte.
 */
import { useEffect, useState, type Dispatch, type ReactNode } from "react";
import { Curseur, Lecture, Composante } from "../../../../plateforme/ui";
import { couple, m, nbSouple, INSEC } from "../../../../plateforme/format";
import type { Mode } from "../../../../plateforme/types";
import { aireRect, sommetsRect, EPS } from "../../../../geometrie/plan";
import { type EtatLabo, type Action, type Production, modifications, contactExact, HAUTEUR_MIN, HAUTEUR_MAX } from "./labo";
import type { DonneesLabo } from "./types";
import { signe } from "./Carte";

export type Onglet = "arbres" | "batiment";

/** Liste en français : « A », « A et B », « A, B et C ». */
export const listeFr = (ids: string[]) => (ids.length <= 1 ? ids.join("") : ids.slice(0, -1).join(", ") + " et " + ids[ids.length - 1]);

interface PropsTable {
  etat: EtatLabo;
  prod: Production;
  envoyer: Dispatch<Action>;
  d: DonneesLabo;
  mode: Mode;
  onglet: Onglet;
  setOnglet: (o: Onglet) => void;
  refRangee: (id: string, el: HTMLTableRowElement | null) => void;
  /** Présentation étroite : colonnes réduites à l’essentiel. */
  compacte?: boolean;
  surDefilement?: () => void;
}

export function TableAttributs({ etat, prod, envoyer, d, mode, onglet, setOnglet, refRangee, compacte, surDefilement }: PropsTable) {
  const pres = mode === "presentation";
  const calc = etat.etape >= 1;
  const res = prod.resultats;
  const voirEssence = !compacte;
  const voirPosition = !pres;
  const nObs = 2 + (voirEssence ? 1 : 0) + (voirPosition ? 1 : 0);
  const modifiee = etat.arbres.some((a) => { const x = modifications(etat, a.id); return x.position || x.hauteur; });
  const choisir = (id: string) => envoyer({ type: "selectionner", id });
  const atteints = res?.filter((x) => x.atteintePossible).map((x) => x.id) ?? [];
  const tab = pres ? "arbres" : onglet;
  return (
    <section className="ch08-table" aria-label="Table d’attributs">
      <div className="ch08-table__tete">
        <h4 className="pl-capitales">Table d’attributs</h4>
        {!pres && (
          <div className="ch08-onglets" role="group" aria-label="Couche affichée dans la table">
            <button type="button" aria-pressed={tab === "arbres"} onClick={() => setOnglet("arbres")}>
              {d.couches.arbres.nom} · {etat.arbres.length}
            </button>
            <button type="button" aria-pressed={tab === "batiment"} onClick={() => setOnglet("batiment")}>
              {d.couches.batiment.nom} · 1
            </button>
          </div>
        )}
      </div>
      <div className="pl-tableau-cadre ch08-table__cadre" onScroll={surDefilement}>
        {tab === "arbres" ? (
          <table className="pl-tableau ch08-tableau" data-couche="arbres">
            <thead>
              <tr className="ch08-groupes">
                <th colSpan={nObs} scope="colgroup">
                  observé <span>données</span>
                </th>
                {calc && (
                  <th colSpan={3} scope="colgroup" className="ch08-groupe--calcule">
                    calculé <span>information</span>
                  </th>
                )}
              </tr>
              <tr>
                <th scope="col">{d.champs.id}</th>
                {voirEssence && <th scope="col">{d.champs.essence}</th>}
                <th scope="col" className="pl-num">{d.champs.hauteur}</th>
                {voirPosition && <th scope="col" className="pl-num">{d.champs.position}</th>}
                {calc && (
                  <>
                    <th scope="col" className="pl-num ch08-calc ch08-calc--premier">{d.champs.distance}</th>
                    <th scope="col" className="pl-num ch08-calc">{d.champs.marge}</th>
                    <th scope="col" className="ch08-calc">{d.champs.atteinte}</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {etat.arbres.map((a) => {
                const x = res?.find((y) => y.id === a.id);
                const mod = modifications(etat, a.id);
                const choisi = etat.selection === a.id;
                return (
                  <tr key={a.id} aria-selected={choisi} data-arbre={a.id} ref={(el) => refRangee(a.id, el)} onClick={() => choisir(a.id)}>
                    <th scope="row">
                      <button type="button" className="ch08-id" aria-pressed={choisi} aria-label={`Sélectionner ${a.id}`} onClick={(e) => { e.stopPropagation(); choisir(a.id); }}>
                        {a.id}
                      </button>
                    </th>
                    {voirEssence && <td>{a.essence}</td>}
                    <td className="pl-num" data-champ="hauteur">
                      {nbSouple(a.hauteur, 1)}
                      {mod.hauteur && <sup className="ch08-modif">*</sup>}
                    </td>
                    {voirPosition && (
                      <td className="pl-num ch08-nowrap" data-champ="position">
                        {couple(a.position.x, a.position.y)}
                        {mod.position && <sup className="ch08-modif">*</sup>}
                      </td>
                    )}
                    {calc &&
                      (x ? (
                        <>
                          <td className="pl-num pl-derive-cellule ch08-calc--premier" data-champ="distance">{nbSouple(x.distance, 2)}</td>
                          <td className="pl-num pl-derive-cellule" data-champ="marge">{signe(x.marge)}</td>
                          <td className="pl-derive-cellule ch08-nowrap" data-champ="atteinte" data-valeur={x.atteintePossible ? "oui" : "non"}>
                            {x.atteintePossible ? d.textes.oui : d.textes.non}
                            {contactExact(x) && <span className="ch08-contact-mot"> · {d.textes.contact}</span>}
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="pl-num ch08-inconnu ch08-calc--premier" data-champ="distance" aria-label={d.textes.nonCalcule}>?</td>
                          <td className="pl-num ch08-inconnu" data-champ="marge" aria-label={d.textes.nonCalcule}>?</td>
                          <td className="ch08-inconnu" data-champ="atteinte" aria-label={d.textes.nonCalcule}>?</td>
                        </>
                      ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <table className="pl-tableau ch08-tableau" data-couche="batiment">
            <thead>
              <tr className="ch08-groupes">
                <th colSpan={d.batiment.attributs.length + 1} scope="colgroup">
                  observé <span>données</span>
                </th>
                {calc && (
                  <th scope="colgroup" className="ch08-groupe--calcule">
                    calculé <span>information</span>
                  </th>
                )}
              </tr>
              <tr>
                {d.batiment.attributs.map(([k], i) => (
                  <th key={k} scope="col">{k}</th>
                ))}
                <th scope="col">{d.champs.emprise}</th>
                {calc && <th scope="col" className="ch08-calc ch08-calc--premier">{d.champs.atteintPar}</th>}
              </tr>
            </thead>
            <tbody>
              <tr aria-selected={etat.selection === d.batiment.id} ref={(el) => refRangee(d.batiment.id, el)} onClick={() => choisir(d.batiment.id)}>
                {d.batiment.attributs.map(([k, v], i) =>
                  i === 0 ? (
                    <th key={k} scope="row">
                      <button type="button" className="ch08-id" aria-pressed={etat.selection === d.batiment.id} aria-label={`Sélectionner ${v}`} onClick={(e) => { e.stopPropagation(); choisir(d.batiment.id); }}>
                        {v}
                      </button>
                    </th>
                  ) : (
                    <td key={k}>{v}</td>
                  ),
                )}
                <td className="ch08-nowrap">{empriseTexte(etat.scenario.batiment)}</td>
                {calc && (res ? <td className="pl-derive-cellule ch08-calc--premier">{atteints.length ? listeFr(atteints) : d.textes.aucun}</td> : <td className="ch08-inconnu ch08-calc--premier" aria-label={d.textes.nonCalcule}>?</td>)}
              </tr>
            </tbody>
          </table>
        )}
      </div>
      {modifiee && tab === "arbres" && <p className="ch08-table__note">* {d.textes.modifiee}</p>}
    </section>
  );
}

const empriseTexte = (b: { xmin: number; xmax: number; ymin: number; ymax: number }) => `[${nbSouple(b.xmin)}${INSEC};${INSEC}${nbSouple(b.xmax)}] × [${nbSouple(b.ymin)}${INSEC};${INSEC}${nbSouple(b.ymax)}]`;

/** Champ numérique : la saisie reste libre pendant la frappe ; la valeur est validée à chaque changement complet. */
function ChampNombre({ libelle, valeur, min, max, pas, surValeur, id, masque }: { libelle: string; valeur: number; min: number; max: number; pas: number; surValeur: (v: number) => void; id: string; masque?: boolean }) {
  const [brouillon, setBrouillon] = useState(String(valeur));
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!focus) setBrouillon(String(valeur));
  }, [valeur, focus]);
  return (
    <label className="ch08-champ" htmlFor={id}>
      <span className={masque ? "ch08-invisible" : "ch08-champ__libelle"}>{libelle}</span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={pas}
        value={brouillon}
        onFocus={() => setFocus(true)}
        onBlur={() => { setFocus(false); setBrouillon(String(valeur)); }}
        onChange={(e) => {
          setBrouillon(e.target.value);
          const v = Number(e.target.value.replace(",", "."));
          if (e.target.value !== "" && Number.isFinite(v) && v >= min && v <= max) surValeur(v);
        }}
        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
      />
    </label>
  );
}

export function Inspecteur({ etat, prod, envoyer, d }: { etat: EtatLabo; prod: Production; envoyer: Dispatch<Action>; d: DonneesLabo }) {
  const sel = etat.selection;
  const titre = <h4 className="pl-capitales">Inspecteur</h4>;
  if (!sel) return <section className="ch08-inspecteur" aria-label="Inspecteur">{titre}<p className="ch08-inspecteur__vide">{d.textes.rienChoisi}</p></section>;

  if (sel === d.batiment.id) {
    const b = etat.scenario.batiment;
    const atteints = prod.resultats?.filter((x) => x.atteintePossible).map((x) => x.id);
    return (
      <section className="ch08-inspecteur" aria-label="Inspecteur">
        {titre}
        <p className="ch08-inspecteur__titre">
          <b>{d.batiment.libelle}</b> <span>{d.couches.batiment.nom} · {d.couches.batiment.geometrie}</span>
        </p>
        <div className="ch08-inspecteur__corps">
          <div className="ch08-inspecteur__observe">
            <p className="ch08-inspecteur__section"><Composante type="geometrie" /></p>
            <Lecture items={[
              ["sommets", <span className="ch08-sommets">{sommetsRect(b).map((p) => couple(p.x, p.y)).join(" ")}</span>],
              ["aire", <>{nbSouple(aireRect(b))}{INSEC}m²</>],
            ]} />
            <p className="ch08-inspecteur__section"><Composante type="attributs" /></p>
            <Lecture items={d.batiment.attributs.map(([k, v]) => [k, v] as [string, string])} />
            <p className="ch08-inspecteur__section"><Composante type="reference" /></p>
            <p className="ch08-inspecteur__repere">{d.repere}</p>
          </div>
          <div className="ch08-inspecteur__calcule">
            <p className="ch08-inspecteur__section ch08-inspecteur__section--calcule">calculé · information</p>
            {atteints ? <Lecture className="ch08-lecture-calc" items={[[d.champs.atteintPar, atteints.length ? listeFr(atteints) : d.textes.aucun]]} /> : <p className="ch08-inspecteur__vide">{d.textes.nonCalcule}</p>}
          </div>
        </div>
      </section>
    );
  }

  const a = etat.arbres.find((x) => x.id === sel);
  if (!a) return null;
  const mod = modifications(etat, a.id);
  const x = prod.resultats?.find((y) => y.id === a.id);
  const t = prod.tampons?.find((y) => y.id === a.id);
  const test2 = x ? x.distance <= x.hauteur + EPS : null;
  return (
    <section className="ch08-inspecteur" aria-label="Inspecteur">
      {titre}
      <p className="ch08-inspecteur__titre">
        <b>{a.id}</b> <span>{d.couches.arbres.nom} · {d.couches.arbres.geometrie}</span>
      </p>
      <div className="ch08-inspecteur__corps">
        <div className="ch08-inspecteur__observe">
          <p className="ch08-inspecteur__section"><Composante type="geometrie" /></p>
          <div className="ch08-coordonnees">
            <ChampNombre id={`ch08-x-${a.id}`} libelle="x (m)" valeur={a.position.x} min={etat.scenario.vue.xmin} max={etat.scenario.vue.xmax} pas={1} surValeur={(v) => envoyer({ type: "deplacer", id: a.id, position: { x: v, y: a.position.y }, pas: 0.1 })} />
            <ChampNombre id={`ch08-y-${a.id}`} libelle="y (m)" valeur={a.position.y} min={etat.scenario.vue.ymin} max={etat.scenario.vue.ymax} pas={1} surValeur={(v) => envoyer({ type: "deplacer", id: a.id, position: { x: a.position.x, y: v }, pas: 0.1 })} />
          </div>
          {mod.position && mod.initial && <p className="ch08-initiale">{d.textes.initiale} : {couple(mod.initial.position.x, mod.initial.position.y)}</p>}
          <p className="ch08-inspecteur__section"><Composante type="attributs" /></p>
          <Lecture items={[[d.champs.essence, a.essence]]} />
          <div className="ch08-hauteur">
            <Curseur id={`ch08-h-${a.id}`} libelle={d.champs.hauteur} valeur={a.hauteur} min={HAUTEUR_MIN} max={HAUTEUR_MAX} pas={0.5} format={(v) => m(v, 1)} onChange={(v) => envoyer({ type: "hauteur", id: a.id, hauteur: v })} />
            <ChampNombre id={`ch08-hn-${a.id}`} libelle="valeur (m)" masque valeur={a.hauteur} min={HAUTEUR_MIN} max={HAUTEUR_MAX} pas={0.1} surValeur={(v) => envoyer({ type: "hauteur", id: a.id, hauteur: v })} />
          </div>
          {mod.hauteur && mod.initial && <p className="ch08-initiale">{d.textes.initiale} : {m(mod.initial.hauteur, 1)}</p>}
          <p className="ch08-inspecteur__section"><Composante type="reference" /></p>
          <p className="ch08-inspecteur__repere">{d.repere}</p>
        </div>
        <div className="ch08-inspecteur__calcule" aria-live="polite">
          <p className="ch08-inspecteur__section ch08-inspecteur__section--calcule">calculé · information</p>
          {!t && !x && <p className="ch08-inspecteur__vide">{d.textes.nonCalcule}</p>}
          {(t || x) && (
            <Lecture
              className="ch08-lecture-calc"
              items={[
                ...(t ? [[d.couches.tampons.nom, <>{d.couches.tampons.geometrie}, r{INSEC}={INSEC}{m(t.rayon, 1)}</>] as [string, ReactNode]] : []),
                ...(x
                  ? ([
                      [d.champs.distance, <span data-champ="distance">{m(x.distance, 2)} <small>→ {couple(x.pointProche.x, x.pointProche.y)}</small></span>],
                      [d.champs.marge, <span data-champ="marge">{signe(x.marge)}{INSEC}m</span>],
                      [d.textes.test1, <span data-champ="test1">{x.atteintePossible ? d.textes.oui : d.textes.non}{contactExact(x) ? ` · ${d.textes.contact}` : ""}</span>],
                      [d.textes.test2, <span data-champ="test2">{nbSouple(x.distance, 2)} {x.distance <= x.hauteur + EPS ? "≤" : ">"} {nbSouple(x.hauteur, 1)}{INSEC}: {test2 ? d.textes.oui : d.textes.non}</span>],
                    ] as [string, ReactNode][])
                  : []),
              ]}
            />
          )}
          {x && test2 === x.atteintePossible && <p className="ch08-meme-test">{d.textes.memeTest}</p>}
        </div>
      </div>
    </section>
  );
}
