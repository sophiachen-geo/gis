import { useState } from "react";
import { FICHES } from "./registry";
import { REVUE, TRANSVERSAL, METHODE } from "./revue";
import { EXPERIENCES, type NumExperience } from "../core/content";

const EXPS: NumExperience[] = [1, 2, 3];

function Paire({ ancien, id, exp, nom }: { ancien: string; id: string; exp: NumExperience; nom: string }) {
  const [okA, setOkA] = useState(true);
  return (
    <figure className="rev-paire">
      <div className="rev-paire__images">
        <div>
          <span className="rev-paire__etat">Avant</span>
          {okA ? <img src={`revue/avant/${ancien}-${exp}-bureau.jpg`} alt={`${nom}, ${EXPERIENCES[exp].titre} — première version`} loading="lazy" onError={() => setOkA(false)} /> : <span className="rev-paire__vide">—</span>}
        </div>
        <div>
          <span className="rev-paire__etat rev-paire__etat--apres">Après</span>
          <a href={`#/d/${id}/${exp}`}>
            <img src={`captures/${id}-${exp}-bureau.jpg`} alt={`${nom}, ${EXPERIENCES[exp].titre} — version révisée (ouvrir le prototype)`} loading="lazy" />
          </a>
        </div>
      </div>
      <figcaption>
        {["I", "II", "III"][exp - 1]} · {EXPERIENCES[exp].titre}
      </figcaption>
    </figure>
  );
}

export function Revue() {
  return (
    <div className="gal rev">
      <header className="gal-tete">
        <p className="gal-tete__sur">
          <a href="#/">← Galerie</a> · Revue de direction artistique avant publication
        </p>
        <h1>
          Avant / après <span>Ce que la première version avait de générique, et ce qui a changé</span>
        </h1>
        <p className="gal-tete__intro">{METHODE.intro}</p>
      </header>

      <section className="rev-methode">
        <h2>Méthode</h2>
        <ul>
          {METHODE.points.map((p, i) => (
            <li key={i}>{p}</li>
          ))}
        </ul>
      </section>

      <section className="rev-transversal">
        <h2>Corrections communes aux huit directions</h2>
        <dl>
          {TRANSVERSAL.map((t, i) => (
            <div key={i}>
              <dt>{t.titre}</dt>
              <dd>{t.texte}</dd>
            </div>
          ))}
        </dl>
      </section>

      <ol className="gal-liste">
        {FICHES.map((f) => {
          const r = REVUE[f.id];
          if (!r) return null;
          return (
            <li key={f.id} className="gal-dir rev-dir" id={`revue-${f.id}`}>
              <div className="gal-dir__tete">
                <span className="gal-dir__num">{f.numero}</span>
                <div>
                  <h2>
                    <a href={`#/d/${f.id}/1`}>{f.nom}</a>
                  </h2>
                  <p className="gal-dir__genre">{r.avantNom ? `Première version : « ${r.avantNom} »` : f.genre}</p>
                </div>
                <p className="gal-dir__phrase">{r.constat}</p>
              </div>
              <table className="rev-points">
                <thead>
                  <tr>
                    <th scope="col">Ce qui était générique ou faible</th>
                    <th scope="col">Pourquoi cela affaiblissait le projet</th>
                    <th scope="col">Ce qui a changé</th>
                  </tr>
                </thead>
                <tbody>
                  {r.points.map((p, i) => (
                    <tr key={i}>
                      <td>{p.probleme}</td>
                      <td>{p.pourquoi}</td>
                      <td>{p.correction}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="rev-paires">
                {EXPS.map((e) => (
                  <Paire key={e} ancien={r.ancien} id={f.id} exp={e} nom={f.nom} />
                ))}
              </div>
              {r.reste && (
                <p className="rev-reste">
                  <b>Reste à résoudre.</b> {r.reste}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
