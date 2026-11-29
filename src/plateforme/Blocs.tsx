/**
 * Rendu des blocs de contenu (mode exploration).
 *
 * Deux mises en page :
 * - « pile » : les blocs les uns sous les autres (corps d’un « pour aller plus loin »…) ;
 * - « article » : mise en page magazine. Les blocs de lecture (texte, intertitre, liste) forment
 *   une colonne de texte, avec les extraits de loi ; les ENCADRÉS qui les suivent (définition,
 *   définition officielle, note, à retenir) se placent dans la colonne latérale, à côté du texte
 *   qu’ils accompagnent ; figures, tableaux, exercices, grilles de cartes, définitions en série et
 *   « pour aller plus loin » occupent toute la largeur. L’ordre du document (lecteurs d’écran, téléphone) reste celui du contenu.
 */
import { createElement, type ReactNode } from "react";
import type { Bloc, DefinitionOfficielle } from "./types";
import { Txt } from "./texte";
import { Figure, ExerciceChoix } from "./ui";
import { DefinitionOfficielleVue } from "./Officielle";
import { useModule } from "./contexte";
import { styleGrille } from "./grille";

type Mise = "pile" | "article";

export function Blocs({ blocs, mise = "pile", niveau = 2 }: { blocs: Bloc[]; mise?: Mise; niveau?: 2 | 3 }) {
  if (mise === "pile") return <>{blocs.map((b, i) => <UnBloc key={i} bloc={b} niveau={niveau} />)}</>;
  return (
    <>
      {grouper(blocs).map((r, i) =>
        r.encadres ? (
          <div key={i} className="pl-rangee pl-rangee--pleine">
            <div className="pl-grille-cadre">
              <ul className="pl-grille pl-encadres" style={styleGrille(r.encadres.length, 3)}>
                {r.encadres.map((e, j) => (
                  <li key={j}>
                    <UnBloc bloc={e} niveau={niveau} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : r.pleine ? (
          <div key={i} className="pl-rangee pl-rangee--pleine">
            <UnBloc bloc={r.pleine} niveau={niveau} />
          </div>
        ) : (
          <div key={i} className={"pl-rangee" + (r.marge.length ? "" : " pl-rangee--seule")}>
            {r.texte.length > 0 && (
              <div className="pl-rangee__texte">
                {r.texte.map((b, j) => (
                  <UnBloc key={j} bloc={b} niveau={niveau} />
                ))}
              </div>
            )}
            {r.marge.length > 0 && (
              <div className="pl-rangee__marge">
                {r.marge.map((b, j) => (
                  <UnBloc key={j} bloc={b} niveau={niveau} />
                ))}
              </div>
            )}
          </div>
        ),
      )}
    </>
  );
}

// ───────────────────────────────────────────── mise en page « article »

/** Liste de cartes : chaque élément commence par un terme en gras (« **Terme** — explication »). */
function estCartes(b: Bloc): boolean {
  return b.type === "liste" && b.items.length >= 2 && b.items.every((it) => /^\s*\*\*[^*]+\*\*/.test(it));
}
/** Encadré de définition (du module ou officielle) : plusieurs à la suite forment une grille. */
function estDefinition(b: Bloc): boolean {
  return b.type === "officielle" || b.type === "definition";
}
/**
 * Où va un bloc. Les extraits de loi et de fiches officielles restent dans la colonne de texte :
 * ils se lisent dans l’ordre, avec le texte qui les présente.
 */
function genre(b: Bloc): "pleine" | "marge" | "texte" {
  if (b.type === "figure" || b.type === "tableau" || b.type === "exercice" || b.type === "plusLoin" || estCartes(b)) return "pleine";
  if (b.type === "note" || b.type === "retenir" || estDefinition(b)) return "marge";
  return "texte";
}

interface Rangee {
  texte: Bloc[];
  marge: Bloc[];
  pleine?: Bloc;
  /** Plusieurs définitions à la suite : grille équilibrée pleine largeur. */
  encadres?: Bloc[];
}
/** Regroupe les blocs en rangées : [texte…] + [encadrés qui suivent] ; les blocs pleine largeur à part. */
function grouper(blocs: Bloc[]): Rangee[] {
  const sortie: Rangee[] = [];
  let r: Rangee = { texte: [], marge: [] };
  const vider = () => {
    if (r.texte.length || r.marge.length) sortie.push(r);
    r = { texte: [], marge: [] };
  };
  for (let i = 0; i < blocs.length; i++) {
    const b = blocs[i];
    // deux définitions ou plus à la suite → une rangée de cartes, plutôt qu’une longue pile en marge
    if (estDefinition(b) && i + 1 < blocs.length && estDefinition(blocs[i + 1])) {
      let j = i;
      while (j < blocs.length && estDefinition(blocs[j])) j++;
      vider();
      sortie.push({ texte: [], marge: [], encadres: blocs.slice(i, j) });
      i = j - 1;
      continue;
    }
    const g = genre(b);
    if (g === "pleine") {
      vider();
      sortie.push({ texte: [], marge: [], pleine: b });
    } else if (g === "marge") {
      r.marge.push(b);
    } else {
      // un intertitre ouvre une nouvelle rangée ; un texte après des encadrés aussi, sauf si la
      // rangée n’a encore aucun texte courant (rien, ou un intertitre seul) : il vient alors se
      // placer à côté de ces encadrés plutôt que de laisser un vide dans la colonne de texte
      const sansTexte = r.texte.every((x) => x.type === "intertitre");
      if (b.type === "intertitre" || (r.marge.length && !sansTexte)) vider();
      r.texte.push(b);
    }
  }
  vider();
  return sortie;
}

// ───────────────────────────────────────────── un bloc

/** « **Terme** [ref:x] — explication » → { titre, reste } */
function decouper(item: string): { titre: string; reste: string } {
  const m = item.match(/^\s*\*\*(.+?)\*\*((?:\s*\[ref:[^\]]+\])*)\s*(?:[—–:]\s*)?([\s\S]*)$/);
  if (!m) return { titre: "", reste: item };
  return { titre: m[1] + (m[2] ?? ""), reste: m[3] ?? "" };
}

function Cartes({ items, ordonnee }: { items: string[]; ordonnee?: boolean }) {
  const L = ordonnee ? "ol" : "ul";
  return (
    <div className="pl-grille-cadre">
      <L className="pl-grille pl-cartes" style={styleGrille(items.length, 4)} data-ordonnee={ordonnee || undefined}>
        {items.map((it, i) => {
          const { titre, reste } = decouper(it);
          return (
            <li key={i} className="pl-carte">
              {ordonnee && <i className="pl-carte__num" aria-hidden="true">{i + 1}</i>}
              <b className="pl-carte__titre">
                <Txt texte={titre} />
              </b>
              {reste && (
                <span className="pl-carte__texte">
                  <Txt texte={reste} />
                </span>
              )}
            </li>
          );
        })}
      </L>
    </div>
  );
}

/** Étiquette d’un extrait officiel : texte de loi ou fiche officielle. */
function natureCitation(source: string): string {
  return /RLRQ|L\.R\.C\.|DORS|Code civil|Charte|Loi |Règlement/.test(source) ? "Texte de loi" : "Source officielle";
}

function UnBloc({ bloc, niveau }: { bloc: Bloc; niveau: 2 | 3 }): ReactNode {
  const module = useModule();
  switch (bloc.type) {
    case "texte":
      return (
        <p className="pl-p">
          <Txt texte={bloc.texte} />
        </p>
      );
    case "intertitre": {
      const H = niveau === 2 ? "h2" : "h3";
      return (
        <H className="pl-intertitre" id={bloc.id}>
          <Txt texte={bloc.texte} />
        </H>
      );
    }
    case "liste": {
      if (estCartes(bloc)) return <Cartes items={bloc.items} ordonnee={bloc.ordonnee} />;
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
    case "definition":
      return (
        <div className="pl-definition">
          <p className="pl-encadre__etiquette">Définition</p>
          <p className="pl-definition__terme">
            <dfn>{bloc.terme}</dfn>
          </p>
          <p className="pl-definition__texte">
            <Txt texte={bloc.texte} />
          </p>
          {bloc.source && (
            <p className="pl-definition__source">
              <Txt texte={bloc.source} />
            </p>
          )}
        </div>
      );
    case "retenir":
      return (
        <div className="pl-retenir">
          <p className="pl-encadre__etiquette">À retenir</p>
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
            <span className="pl-plusloin__signe" aria-hidden="true" />
            <span className="pl-encadre__etiquette">Pour aller plus loin</span> <span className="pl-plusloin__titre">{bloc.titre}</span>
          </summary>
          <div className="pl-plusloin__corps">
            <Blocs blocs={bloc.blocs} mise="article" niveau={3} />
          </div>
        </details>
      );
    case "exercice":
      return <ExerciceChoix exercice={bloc.exercice} />;
    case "officielle":
      return <DefinitionOfficielleVue def={bloc.definition as DefinitionOfficielle} />;
    case "citation":
      return (
        <figure className="pl-citation">
          <figcaption>
            <span className="pl-encadre__etiquette">{natureCitation(bloc.source)}</span>
            {bloc.titre && (
              <b className="pl-citation__titre">
                <Txt texte={bloc.titre} />
              </b>
            )}
          </figcaption>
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
