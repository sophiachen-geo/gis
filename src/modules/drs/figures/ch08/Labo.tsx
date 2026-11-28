/**
 * Figure « ch08-labo » — un petit SIG qui fonctionne : couches, carte, table d’attributs,
 * inspecteur, mesure, déplacement des arbres, hauteurs, zones tampons et intersection.
 * Tous les résultats viennent de src/geometrie (via labo.ts), recalculés à chaque changement.
 *
 * Séquence (pas à pas intégré, identique dans les deux modes) : données → ce qui manque →
 * démarche → prédiction → analyse → modifier. Exploration : l’élève avance ; l’analyse reste
 * verrouillée tant qu’aucune prédiction n’est enregistrée. Présentation : l’état suit
 * `revelation` (donnees.presentation), l’enseignant peut encore glisser un arbre.
 */
import { useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef, useState, type Dispatch } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Bascule, Bouton, Choix } from "../../../../plateforme/ui";
import { Txt } from "../../../../plateforme/texte";
import { repere } from "../../../../plateforme/plan";
import { useTaille, corps } from "../../../../plateforme/interactions";
import { m } from "../../../../plateforme/format";
import { pointLePlusProcheRect } from "../../../../geometrie/plan";
import {
  type EtatLabo, type Action, type Production, type CoucheId, etatInitial, reduire, produire, comparer, predictionComplete,
  ORDRE_COUCHES, ETAPE_PREDICTION, ETAPE_ANALYSE, ETAPE_MODIFIER, NB_ETAPES,
} from "./labo";
import type { DonneesLabo } from "./types";
import { Carte } from "./Carte";
import { TableAttributs, Inspecteur, listeFr, type Onglet } from "./Table";
import "./ch08.css";

export function LaboSIG({ donnees: d, mode, revelation }: FigureProps<DonneesLabo>) {
  const pres = mode === "presentation";
  const [etat, envoyer] = useReducer(reduire, d.scenario, etatInitial);
  const id = "ch08" + useId().replace(/[^a-zA-Z0-9]/g, "");

  // présentation : la révélation impose l’état (avant l’affichage, pour éviter un état intermédiaire)
  const configs = d.presentation ?? [];
  const config = pres && configs.length ? configs[Math.min(Math.max(0, revelation), configs.length - 1)] : null;
  const cle = config ? JSON.stringify(config) : "";
  useLayoutEffect(() => {
    if (config) envoyer({ type: "imposer", config });
  }, [cle]);

  const prod = useMemo(() => produire(etat), [etat.arbres, etat.tampons, etat.analyse, etat.scenario]);
  const [racine, taille] = useTaille<HTMLDivElement>();
  const [refCanevas, tCanevas] = useTaille<HTMLDivElement>();
  const fs = pres ? corps(taille.largeur * 1.45, "presentation") : corps(taille.largeur, "exploration");
  const r = useMemo(
    () => repere(etat.scenario.vue, tCanevas.largeur, tCanevas.hauteur, { g: fs * 2.5, d: fs * 3.2, h: fs * 1.7, b: fs * 2.1 }),
    [etat.scenario.vue, tCanevas.largeur, tCanevas.hauteur, fs],
  );

  // la table suit la couche de l’entité choisie
  const [onglet, setOnglet] = useState<Onglet>("arbres");
  useEffect(() => {
    if (etat.selection === d.batiment.id) setOnglet("batiment");
    else if (etat.selection) setOnglet("arbres");
  }, [etat.selection, d.batiment.id]);

  // ligne de rappel : ligne choisie de la table → entité sur la carte
  const rangees = useRef(new Map<string, HTMLTableRowElement>());
  const refRangee = (k: string, el: HTMLTableRowElement | null) => {
    if (el) rangees.current.set(k, el);
    else rangees.current.delete(k);
  };
  const [rappel, setRappel] = useState<string | null>(null);
  const [tic, setTic] = useState(0);
  useEffect(() => {
    const f = () => setTic((t) => t + 1);
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  useLayoutEffect(() => {
    const calcul = (): string | null => {
      const sel = etat.selection;
      const rac = racine.current, can = refCanevas.current;
      const row = sel ? rangees.current.get(sel) : undefined;
      if (!sel || !rac || !can || !row || !row.isConnected || r.largeur < 10) return null;
      const R = rac.getBoundingClientRect(), T = row.getBoundingClientRect(), C = can.getBoundingClientRect();
      const ax = T.left - R.left - 2, ay = T.top - R.top + T.height / 2;
      let p;
      if (sel === d.batiment.id) {
        if (!etat.couches.batiment) return null;
        p = pointLePlusProcheRect(r.inv(ax - (C.left - R.left), ay - (C.top - R.top)), etat.scenario.batiment);
      } else {
        const a = etat.arbres.find((x) => x.id === sel);
        if (!a || !etat.couches.arbres) return null;
        p = a.position;
      }
      // une seule colonne (téléphone) : la table est trop loin de la carte pour une ligne lisible
      if (R.width < 760 && !pres) return null;
      const ex = C.left - R.left + r.x(p.x), ey = C.top - R.top + r.y(p.y);
      const sx = ax - 12;
      // table sous la carte : la ligne remonte dans la gouttière, puis rejoint l’entité
      const bas = C.bottom - R.top;
      const sy = T.top - R.top > bas ? bas - 6 : ay;
      const l = Math.hypot(ex - sx, ey - sy);
      if (l < 20) return null;
      const k = (l - (sel === d.batiment.id ? 2 : fs * 0.75)) / l;
      const f = (v: number) => v.toFixed(1);
      return `M${f(ax)} ${f(ay)}H${f(sx)}${sy !== ay ? `V${f(sy)}` : ""}L${f(sx + (ex - sx) * k)} ${f(sy + (ey - sy) * k)}`;
    };
    const v = calcul();
    if (v !== rappel) setRappel(v);
  });

  const verrou = !pres && !etat.predictionFaite;
  const allerA = (n: number) => envoyer({ type: "etape", etape: n });
  const compacte = pres && taille.largeur < 1000;

  const table = <TableAttributs etat={etat} prod={prod} envoyer={envoyer} d={d} mode={mode} onglet={onglet} setOnglet={setOnglet} refRangee={refRangee} compacte={compacte} surDefilement={() => setTic(tic + 1)} />;
  return (
    <div className={`ch08-labo ch08-labo--${mode}`} ref={racine} data-etape={etat.etape + 1} data-analyse={etat.analyse || undefined} data-compacte={compacte || undefined}>
      <Sequence d={d} etape={etat.etape} pres={pres} verrou={verrou} allerA={allerA} />
      {!pres && <Consigne d={d} etat={etat} prod={prod} envoyer={envoyer} />}
      <div className="ch08-sig">
        {!pres && <Panneau d={d} etat={etat} prod={prod} envoyer={envoyer} />}
        <Carte r={r} fs={fs} mode={mode} id={id} etat={etat} prod={prod} envoyer={envoyer} d={d} refCanevas={refCanevas} />
        {pres ? (
          <div className="ch08-donnees">
            {table}
            <CommandesPresentation d={d} etat={etat} envoyer={envoyer} />
            <Legende d={d} etat={etat} prod={prod} />
          </div>
        ) : (
          <>
            {table}
            <Inspecteur etat={etat} prod={prod} envoyer={envoyer} d={d} />
          </>
        )}
      </div>
      <svg className="ch08-rappel" aria-hidden="true" width={taille.largeur} height={taille.hauteur}>
        {rappel && <path d={rappel} className="pl-rappel ch08-rappel__trait" />}
      </svg>
    </div>
  );
}

// ───────────────────────────────────────────── séquence

function Sequence({ d, etape, pres, verrou, allerA }: { d: DonneesLabo; etape: number; pres: boolean; verrou: boolean; allerA: (n: number) => void }) {
  return (
    <nav className="ch08-etapes" aria-label="Séquence du laboratoire">
      {!pres && (
        <button type="button" className="ch08-etapes__sens" onClick={() => allerA(etape - 1)} disabled={etape <= 0} aria-label="Étape précédente">
          ‹
        </button>
      )}
      <ol>
        {d.etapes.map((e, i) => {
          const bloque = verrou && i >= ETAPE_ANALYSE;
          const contenu = (
            <>
              <i>{i + 1}</i>
              <span>{e.court}</span>
            </>
          );
          return (
            <li key={i}>
              {pres ? (
                <span className="ch08-etapes__pas" aria-current={i === etape ? "step" : undefined} data-fait={i < etape || undefined}>
                  {contenu}
                </span>
              ) : (
                <button type="button" className="ch08-etapes__pas" aria-current={i === etape ? "step" : undefined} data-fait={i < etape || undefined} data-verrou={bloque || undefined} aria-disabled={bloque || undefined} title={bloque ? d.traitements.verrou : undefined} onClick={() => !bloque && allerA(i)}>
                  {contenu}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {!pres && (
        <button type="button" className="ch08-etapes__sens" onClick={() => allerA(etape + 1)} disabled={etape >= NB_ETAPES - 1 || (verrou && etape + 1 >= ETAPE_ANALYSE)} aria-label="Étape suivante">
          ›
        </button>
      )}
    </nav>
  );
}

function Consigne({ d, etat, prod, envoyer }: { d: DonneesLabo; etat: EtatLabo; prod: Production; envoyer: Dispatch<Action> }) {
  const e = d.etapes[etat.etape];
  const [voir, setVoir] = useState(false);
  useEffect(() => setVoir(false), [etat.etape]);
  const res = prod.resultats;
  const comparaison = res && etat.predictionFaite ? comparer(etat.prediction, res) : null;
  const atteints = res?.filter((x) => x.atteintePossible).map((x) => x.id) ?? [];
  return (
    <section className="ch08-consigne" aria-live="polite" aria-label={`Étape ${etat.etape + 1} : ${e.court}`} data-actions={etat.etape >= ETAPE_PREDICTION || undefined}>
      <div className="ch08-consigne__texte">
        <p className="ch08-consigne__question">
          <Txt texte={e.question} />
        </p>
        {e.texte && (
          <p>
            <Txt texte={e.texte} />
          </p>
        )}
        {e.reponse && (
          <Bouton discret aria-expanded={voir} onClick={() => setVoir(!voir)} className="ch08-consigne__voir">
            {voir ? "Masquer la réponse" : "Voir une réponse"}
          </Bouton>
        )}
        {e.reponse && voir && (
          <p className="ch08-consigne__reponse">
            <Txt texte={e.reponse} />
          </p>
        )}
      </div>

      {etat.etape === ETAPE_PREDICTION && (
        <div className="ch08-prediction">
          <div className="ch08-prediction__choix">
            {etat.arbres.map((a) => (
              <Choix
                key={a.id}
                legende={a.id}
                valeur={etat.prediction[a.id] == null ? null : etat.prediction[a.id] ? "oui" : "non"}
                onChange={(v) => envoyer({ type: "predire", id: a.id, valeur: v === "oui" })}
                options={[
                  { valeur: "oui", libelle: d.textes.predictionOui, disabled: etat.predictionFaite },
                  { valeur: "non", libelle: d.textes.predictionNon, disabled: etat.predictionFaite },
                ]}
              />
            ))}
          </div>
          {!etat.predictionFaite ? (
            <Bouton onClick={() => envoyer({ type: "enregistrerPrediction" })} disabled={!predictionComplete(etat)}>
              Enregistrer ma prédiction
            </Bouton>
          ) : (
            <p className="ch08-prediction__faite">Prédiction enregistrée.</p>
          )}
        </div>
      )}

      {etat.etape >= ETAPE_ANALYSE && (
        <div className="ch08-bilan">
          {!res && (
            <div className="ch08-bilan__traitements" role="group" aria-label="Traitements">
              <Bouton onClick={() => envoyer({ type: "tampons" })} disabled={etat.tampons || !etat.predictionFaite}>
                1. {d.traitements.tampon.action}
              </Bouton>
              <Bouton onClick={() => envoyer({ type: "analyser" })} disabled={!etat.tampons}>
                2. {d.traitements.intersection.action}
              </Bouton>
            </div>
          )}
          {res && (
            <p className="ch08-bilan__phrase pl-info">
              <b>{d.textes.bilan.replace("{liste}", atteints.length ? listeFr(atteints) : d.textes.aucun)}</b>
            </p>
          )}
          {comparaison && (
            <table className="pl-tableau ch08-comparaison">
              <thead>
                <tr>
                  <th scope="col"></th>
                  <th scope="col">prédiction</th>
                  <th scope="col" className="ch08-calc">calcul</th>
                  <th scope="col"></th>
                </tr>
              </thead>
              <tbody>
                {comparaison.map((c) => (
                  <tr key={c.id} data-arbre={c.id}>
                    <th scope="row">{c.id}</th>
                    <td>{c.predit == null ? "—" : c.predit ? d.textes.oui : d.textes.non}</td>
                    <td className="pl-derive-cellule">{c.calcule ? d.textes.oui : d.textes.non}</td>
                    <td>{c.conforme ? "conforme" : "différent"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {etat.etape === ETAPE_MODIFIER && (
            <div className="ch08-essais" role="group" aria-label="Essais">
              {d.essais.map((x, i) => (
                <Bouton
                  key={i}
                  discret
                  onClick={() => {
                    if (x.modification.position) envoyer({ type: "deplacer", id: x.modification.id, position: x.modification.position, pas: 0.1 });
                    if (x.modification.hauteur != null) envoyer({ type: "hauteur", id: x.modification.id, hauteur: x.modification.hauteur });
                    envoyer({ type: "selectionner", id: x.modification.id });
                  }}
                >
                  {x.libelle}
                </Bouton>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ───────────────────────────────────────────── couches et traitements

function Echantillon({ c }: { c: CoucheId }) {
  return (
    <svg viewBox="0 0 40 24" aria-hidden="true" className="ch08-echantillon">
      {c === "arbres" && (
        <>
          <circle cx="12" cy="12" r="4.5" className="pl-plein" />
          <circle cx="28" cy="12" r="4.5" className="pl-plein" />
        </>
      )}
      {c === "batiment" && <rect x="5" y="5" width="30" height="14" className="ch08-echantillon__bat" />}
      {c === "tampons" && <circle cx="20" cy="12" r="9.5" className="pl-derive-zone" />}
      {c === "resultats" && (
        <>
          <rect x="6" y="5" width="28" height="14" className="ch08-echantillon__res" />
          <circle cx="20" cy="12" r="2.8" className="pl-derive-plein" />
        </>
      )}
      {c === "mesures" && <path d="M5 12H35M5 7V17M35 7V17" className="pl-derive-trait" />}
    </svg>
  );
}

function Panneau({ d, etat, prod, envoyer }: { d: DonneesLabo; etat: EtatLabo; prod: Production; envoyer: Dispatch<Action> }) {
  const produite: Record<CoucheId, boolean> = {
    arbres: true,
    batiment: true,
    tampons: !!prod.tampons,
    resultats: !!prod.resultats,
    mesures: !!prod.resultats || etat.mesures.length > 0,
  };
  const calculee = (c: CoucheId) => c === "tampons" || c === "resultats" || c === "mesures";
  const n = (c: CoucheId) => (c === "batiment" ? 1 : c === "mesures" ? (prod.resultats?.filter((x) => x.distance > 0).length ?? 0) + etat.mesures.length : etat.arbres.length);
  return (
    <section className="ch08-panneau" aria-label="Couches et traitements">
      <h4 className="pl-capitales">Couches</h4>
      <div className="ch08-couches">
        {ORDRE_COUCHES.map((c) => (
          <div key={c} className="ch08-couche" data-couche={c} data-calculee={calculee(c) || undefined}>
            <Bascule
              actif={etat.couches[c] && produite[c]}
              onChange={(v) => envoyer({ type: "couche", couche: c, visible: v })}
              disabled={!produite[c]}
              libelle={d.couches[c].nom}
              detail={produite[c] ? `${d.couches[c].geometrie} · ${n(c)} · ${calculee(c) ? "calculé" : "observé"}` : "pas encore produite"}
              echantillon={<Echantillon c={c} />}
            />
          </div>
        ))}
      </div>
      <h4 className="pl-capitales ch08-panneau__traitements">Traitements</h4>
      <ol className="ch08-traitements">
        {([["tampon", "tampons", etat.tampons], ["intersection", "analyser", etat.analyse]] as const).map(([k, action, fait], i) => {
          const t = d.traitements[k];
          const possible = i === 0 ? etat.predictionFaite && !fait : etat.tampons && !fait;
          return (
            <li key={k} data-fait={fait || undefined}>
              <p>
                <b>{i + 1}. {t.nom}</b>
                <small>{t.detail}</small>
              </p>
              <Bouton onClick={() => envoyer({ type: action })} disabled={!possible} data-traitement={k} data-fait={fait || undefined}>
                {fait ? "Exécuté" : t.action}
              </Bouton>
            </li>
          );
        })}
      </ol>
      <p className="ch08-panneau__etat" role="status">
        {etat.analyse ? d.traitements.enDirect : !etat.predictionFaite ? d.traitements.verrou : ""}
      </p>
    </section>
  );
}

// ───────────────────────────────────────────── présentation

function CommandesPresentation({ d, etat, envoyer }: { d: DonneesLabo; etat: EtatLabo; envoyer: Dispatch<Action> }) {
  const a = etat.arbres.find((x) => x.id === etat.selection);
  return (
    <div className="ch08-commandes">
      {a && (
        <div className="ch08-commandes__hauteur" role="group" aria-label={`${d.champs.hauteur} · ${a.id}`}>
          <span className="pl-capitales">{a.id} · {d.champs.hauteur}</span>
          <button type="button" className="pl-bouton" aria-label={`${a.id} : hauteur moins 1 m`} onClick={() => envoyer({ type: "hauteur", id: a.id, hauteur: a.hauteur - 1 })}>
            −
          </button>
          <b data-champ="hauteur-pres">{m(a.hauteur, 1)}</b>
          <button type="button" className="pl-bouton" aria-label={`${a.id} : hauteur plus 1 m`} onClick={() => envoyer({ type: "hauteur", id: a.id, hauteur: a.hauteur + 1 })}>
            +
          </button>
        </div>
      )}
      <Bouton discret onClick={() => envoyer({ type: "reinitialiser" })}>
        Revenir au scénario initial
      </Bouton>
    </div>
  );
}

function Legende({ d, etat, prod }: { d: DonneesLabo; etat: EtatLabo; prod: Production }) {
  const lignes = ORDRE_COUCHES.filter((c) => (c === "tampons" ? !!prod.tampons : c === "resultats" || c === "mesures" ? !!prod.resultats : true));
  return (
    <ul className="ch08-legende" aria-label="Légende">
      {lignes.map((c) => (
        <li key={c} data-calculee={c === "tampons" || c === "resultats" || c === "mesures" || undefined}>
          <Echantillon c={c} />
          <span>{d.couches[c].nom}</span>
        </li>
      ))}
    </ul>
  );
}
