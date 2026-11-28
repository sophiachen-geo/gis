/** Rendu des blocs de contenu d’un chapitre (mode exploration). */
import { createElement, type ReactNode } from "react";
import type { Bloc } from "./types";
import { Txt, sansBalises } from "./texte";
import { Figure, ExerciceChoix } from "./ui";
import { DefinitionOfficielleVue } from "./Officielle";
import { useModule } from "./contexte";

export function Blocs({ blocs }: { blocs: Bloc[] }) {
  return <>{blocs.map((b, i) => <UnBloc key={i} bloc={b} />)}</>;
}

function UnBloc({ bloc }: { bloc: Bloc }): ReactNode {
  const module = useModule();
  switch (bloc.type) {
    case "texte":
      return (
        <p className="pl-p">
          <Txt texte={bloc.texte} />
        </p>
      );
    case "intertitre":
      return (
        <h3 className="pl-intertitre" id={bloc.id}>
          <Txt texte={bloc.texte} />
        </h3>
      );
    case "liste": {
      const L = bloc.ordonnee ? "ol" : "ul";
      return (
        <L className="pl-liste">
          {bloc.items.map((it, i) => (
            <li key={i}>
              <Txt texte={it} />
            </li>
          ))}
        </L>
      );
    }
    case "definition": {
      // si la phrase nomme déjà le terme (définition citée telle quelle), on ne le répète pas
      const nomme = sansBalises(bloc.texte).toLowerCase().includes(bloc.terme.toLowerCase());
      return (
        <div className="pl-definition">
          <p className="pl-capitales">
            Définition{nomme ? <> · <dfn>{bloc.terme}</dfn></> : null}
          </p>
          <p>
            {!nomme && (
              <>
                <dfn>{bloc.terme}</dfn> —{" "}
              </>
            )}
            <Txt texte={bloc.texte} />
          </p>
          {bloc.source && (
            <p className="pl-definition__source">
              <Txt texte={bloc.source} />
            </p>
          )}
        </div>
      );
    }
    case "retenir":
      return (
        <div className="pl-retenir">
          <p className="pl-capitales">À retenir</p>
          <p>
            <Txt texte={bloc.texte} />
          </p>
        </div>
      );
    case "note":
      return (
        <aside className="pl-note">
          <Txt texte={bloc.texte} />
        </aside>
      );
    case "figure": {
      const F = module.figures[bloc.figure];
      return (
        <Figure numero={bloc.numero} titre={bloc.titre} legende={bloc.legende} nature={bloc.nature}>
          {F ? createElement(F, { donnees: bloc.donnees, mode: "exploration", revelation: 0 }) : <p className="pl-manquant">Figure « {bloc.figure} » à venir.</p>}
        </Figure>
      );
    }
    case "plusLoin":
      return (
        <details className="pl-plusloin">
          <summary>
            <span className="pl-capitales">Pour aller plus loin</span> <span className="pl-plusloin__titre">{bloc.titre}</span>
          </summary>
          <div className="pl-plusloin__corps">
            <Blocs blocs={bloc.blocs} />
          </div>
        </details>
      );
    case "exercice":
      return <ExerciceChoix exercice={bloc.exercice} />;
    case "officielle":
      return <DefinitionOfficielleVue def={bloc.definition} />;
    case "citation":
      return (
        <figure className="pl-citation">
          {bloc.titre && (
            <figcaption className="pl-capitales">
              <Txt texte={bloc.titre} />
            </figcaption>
          )}
          <blockquote>
            <Txt texte={bloc.texte} />
          </blockquote>
          <p className="pl-citation__source">
            {bloc.url ? (
              <a href={bloc.url} target="_blank" rel="noreferrer">
                {bloc.source}
              </a>
            ) : (
              bloc.source
            )}
          </p>
        </figure>
      );
    case "tableau":
      return (
        <div className="pl-tableau-cadre">
          <table className={bloc.empile ? "pl-tableau pl-tableau--empile" : "pl-tableau"}>
            {bloc.legende && (
              <caption>
                <Txt texte={bloc.legende} />
              </caption>
            )}
            <thead>
              <tr>
                {bloc.entetes.map((e, i) => (
                  <th key={i} scope="col">
                    <Txt texte={e} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bloc.lignes.map((l, i) => (
                <tr key={i}>
                  {l.map((c, j) =>
                    j === 0 ? (
                      <th key={j} scope="row">
                        <Txt texte={c} />
                      </th>
                    ) : (
                      <td key={j} data-titre={bloc.empile ? bloc.entetes[j] : undefined}>
                        <Txt texte={c} />
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
