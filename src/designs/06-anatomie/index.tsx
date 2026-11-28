/**
 * Direction 6 — « Anatomie d'un SIG »
 * Un écorché : la même entité, toujours montrée trois fois (texte, table, carte),
 * et un fil qui relie les trois. La couleur code la nature de l'information,
 * jamais la décoration : D descriptif, T temporel, G géométrie, S système de référence.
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

const FICHIERS: { n: NumExperience; rang: string; nom: string }[] = [
  { n: 1, rang: "I", nom: "mesure.geojson" },
  { n: 2, rang: "II", nom: "systeme.prj" },
  { n: 3, rang: "III", nom: "carte.qgz" },
];
const NATURES: Nature[] = ["D", "T", "G", "S"];

export default function Anatomie({ exp, surExp }: DesignProps) {
  const racine = useRef<HTMLDivElement>(null);
  const corps = useRef<HTMLDivElement>(null);
  return (
    <FilProvider>
      <div className="d-anatomie" ref={racine} data-exp={exp}>
        <header className="an-tete">
          <nav className="an-onglets" aria-label="Les trois fichiers du module">
            {FICHIERS.map((f) => (
              <button key={f.n} aria-current={exp === f.n ? "page" : undefined} onClick={() => surExp(f.n)} title={EXPERIENCES[f.n].titre}>
                <i>{f.rang}</i>
                {f.nom}
              </button>
            ))}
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
