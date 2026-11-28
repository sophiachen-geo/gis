import { useState } from "react";
import { FICHES, type Fiche } from "./registry";
import { EXPERIENCES, MODULE, type NumExperience } from "../core/content";
import { ATTRIBUTION } from "../core/geo";

const EXPS: NumExperience[] = [1, 2, 3];
const CRITERES: { cle: keyof Fiche["matrice"]; nom: string }[] = [
  { cle: "typographie", nom: "Typographie" },
  { cle: "couleur", nom: "Couleur" },
  { cle: "navigation", nom: "Navigation" },
  { cle: "interaction", nom: "Interaction" },
  { cle: "carte", nom: "Représentation géographique" },
  { cle: "signature", nom: "Signature visuelle" },
];

function Vignette({ f, exp, format }: { f: Fiche; exp: NumExperience; format: "bureau" | "classe" }) {
  const [ok, setOk] = useState(true);
  return (
    <a className="gal-vignette" href={`#/d/${f.id}/${exp}`} aria-label={`${f.nom} — ${EXPERIENCES[exp].titre}`}>
      {ok ? <img src={`captures/${f.id}-${exp}-${format}.jpg`} alt="" loading="lazy" onError={() => setOk(false)} /> : <span className="gal-vignette__vide">Ouvrir</span>}
      <span className="gal-vignette__leg">
        {["I", "II", "III"][exp - 1]} · {EXPERIENCES[exp].titre}
      </span>
    </a>
  );
}

export function Galerie() {
  const [format, setFormat] = useState<"bureau" | "classe">("bureau");
  return (
    <div className="gal">
      <header className="gal-tete">
        <p className="gal-tete__sur">Exploration de design · {MODULE.public}</p>
        <h1>
          {MODULE.titre} <span>{MODULE.sousTitre}</span>
        </h1>
        <p className="gal-tete__intro">
          Huit directions, le même contenu : une valeur — <b>4,38</b> — qui prend son sens, deux systèmes de coordonnées qui placent les mêmes chiffres à deux endroits, une carte dont les couches se
          commandent une à une. Chaque prototype fonctionne ; aucun n’est retenu. Le contenu est provisoire : c’est la direction qui se choisit ici.
        </p>
        <p className="gal-tete__revue">
          <a href="#/revue">Revue de direction artistique : avant / après →</a>
        </p>
        <dl className="gal-touches">
          <div>
            <dt>1 – 8</dt>
            <dd>changer de direction</dd>
          </div>
          <div>
            <dt>Maj + 1 – 3</dt>
            <dd>changer d’expérience</dd>
          </div>
          <div>
            <dt>, et .</dt>
            <dd>direction précédente, suivante</dd>
          </div>
          <div>
            <dt>D</dt>
            <dd>deux directions côte à côte</dd>
          </div>
          <div>
            <dt>F</dt>
            <dd>masquer la barre pour projeter</dd>
          </div>
          <div>
            <dt>G</dt>
            <dd>revenir ici</dd>
          </div>
        </dl>
      </header>

      <div className="gal-format" role="group" aria-label="Format des captures">
        <span>Captures :</span>
        <button aria-pressed={format === "bureau"} onClick={() => setFormat("bureau")}>
          bureau 1440 × 900
        </button>
        <button aria-pressed={format === "classe"} onClick={() => setFormat("classe")}>
          projection 1920 × 1080
        </button>
      </div>

      <ol className="gal-liste">
        {FICHES.map((f) => (
          <li key={f.id} className="gal-dir" id={f.id}>
            <div className="gal-dir__tete">
              <span className="gal-dir__num">{f.numero}</span>
              <div>
                <h2>
                  <a href={`#/d/${f.id}/1`}>{f.nom}</a>
                </h2>
                <p className="gal-dir__genre">{f.genre}</p>
              </div>
              <p className="gal-dir__phrase">{f.phrase}</p>
            </div>
            <div className="gal-dir__vignettes">
              {EXPS.map((e) => (
                <Vignette key={e} f={f} exp={e} format={format} />
              ))}
            </div>
            <dl className="gal-dir__fiche">
              <div>
                <dt>Concept</dt>
                <dd>{f.concept}</dd>
              </div>
              <div>
                <dt>Expérience pédagogique visée</dt>
                <dd>{f.experience}</dd>
              </div>
              <div>
                <dt>Point fort visuel</dt>
                <dd>{f.force}</dd>
              </div>
              <div>
                <dt>Limites</dt>
                <dd>{f.limites}</dd>
              </div>
              <div>
                <dt>Ce qui la distingue des sept autres</dt>
                <dd>{f.difference}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>

      <section className="gal-matrice" aria-labelledby="gal-matrice-titre">
        <h2 id="gal-matrice-titre">Les huit directions, critère par critère</h2>
        <div className="gal-matrice__defile" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Direction</th>
                {CRITERES.map((c) => (
                  <th scope="col" key={c.cle}>
                    {c.nom}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FICHES.map((f) => (
                <tr key={f.id}>
                  <th scope="row">
                    <a href={`#/d/${f.id}/1`}>
                      {f.numero}. {f.nom}
                    </a>
                  </th>
                  {CRITERES.map((c) => (
                    <td key={c.cle}>{f.matrice[c.cle]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="gal-pied">
        <p>{MODULE.avertissement}</p>
        <p>{ATTRIBUTION}</p>
      </footer>
    </div>
  );
}
