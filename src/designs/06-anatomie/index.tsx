/**
 * Direction « SIG déconstruit »
 * Un système dont on découvre les mécanismes : l'interface est elle-même l'objet d'étude.
 * L'écran reprend l'anatomie d'un SIG, nommée partie par partie et toujours au même endroit —
 * liste des couches, table d'attributs, canevas, chaîne de rendu, barre d'état — et un fil
 * relie tout ce qui représente la même chose.
 * La couleur ne décore rien : elle code la nature de l'information
 * (D descriptif, T temporel, G géométrie, S système de référence).
 */
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/400-italic.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/400-italic.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./anatomie.css";

import { useRef } from "react";
import type { DesignProps } from "../../core/design";
import { EXPERIENCES, type NumExperience } from "../../core/content";
import { Marque, NOM_NATURE } from "./commun";
import { Fil, FilProvider, type Nature } from "./fil";
import { Exp1 } from "./Exp1";
import { Exp2 } from "./Exp2";
import { Exp3 } from "./Exp3";

/** Le contenu du projet : trois fichiers réels d'un SIG, et ce que chacun contient. */
const FICHIERS: { n: NumExperience; rang: string; nom: string; role: string }[] = [
  { n: 1, rang: "I", nom: "mesure.geojson", role: "une entité" },
  { n: 2, rang: "II", nom: "systeme.prj", role: "son système de référence" },
  { n: 3, rang: "III", nom: "carte.qgz", role: "un projet de cinq couches" },
];
const NATURES: Nature[] = ["D", "T", "G", "S"];

export default function Anatomie({ exp, surExp }: DesignProps) {
  const racine = useRef<HTMLDivElement>(null);
  const corps = useRef<HTMLDivElement>(null);
  return (
    <FilProvider>
      <div className="d-anatomie" ref={racine} data-exp={exp}>
        <header className="an-tete">
          <p className="an-nom">SIG déconstruit</p>
          <nav className="an-projet-nav" aria-label="Contenu du projet : trois fichiers">
            <span className="an-projet-nav__etq" aria-hidden="true">
              contenu du projet
            </span>
            <ol>
              {FICHIERS.map((f) => (
                <li key={f.n}>
                  <button aria-current={exp === f.n ? "page" : undefined} onClick={() => surExp(f.n)} title={EXPERIENCES[f.n].titre}>
                    <i>{f.rang}</i>
                    <span>
                      <b>{f.nom}</b>
                      <small>{f.role}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <ul className="an-legende" aria-label="Ce que code la couleur">
            {NATURES.map((n) => (
              <li key={n} data-n={n}>
                <Marque n={n} />
                <span aria-hidden="true">{NOM_NATURE[n]}</span>
              </li>
            ))}
          </ul>
        </header>
        <div className="an-corps" ref={corps}>
          {exp === 1 ? <Exp1 /> : exp === 2 ? <Exp2 /> : <Exp3 />}
        </div>
        <Fil racine={racine} corps={corps} />
      </div>
    </FilProvider>
  );
}
