/** Affichage d’une définition officielle (norme, loi), citée mot pour mot avec sa source. */
import type { DefinitionOfficielle } from "./types";

/** Référence courte pour l’étiquette : « ISO 19111 », « ISO/IEC 2382-1 », « RLRQ, c. Q-2, r. 0.1 ». */
export function referenceCourte(source: string): string {
  const iso = source.match(/^ISO(?:\/IEC|\/TS)*\s*[\d-]+/);
  if (iso) return iso[0];
  return source.split(/,\s*art\./)[0];
}

/**
 * Encadré « Définition officielle » : fond neutre (jamais une couleur de sens), étiquette avec la
 * norme ou la loi, terme, citation exacte, traduction libre s’il y a lieu, source cliquable.
 */
export function DefinitionOfficielleVue({ def, compacte = false }: { def: DefinitionOfficielle; compacte?: boolean }) {
  return (
    <figure className="pl-officielle" data-compacte={compacte || undefined}>
      <figcaption>
        <span className="pl-encadre__etiquette">
          Définition officielle · {referenceCourte(def.source)}
          {def.langue === "en" ? " (en anglais)" : ""}
        </span>
        <b className="pl-officielle__terme">{def.terme}</b>
      </figcaption>
      <blockquote lang={def.langue === "en" ? "en" : "fr"}>« {def.texte} »</blockquote>
      {def.traduction && <p className="pl-officielle__traduction">Traduction libre (non officielle) : « {def.traduction} »</p>}
      <p className="pl-officielle__source">
        Source :{" "}
        <a href={def.url} target="_blank" rel="noreferrer">
          {def.source}
        </a>
        {def.ref === "isotc211-mlgt" && <>, d’après le glossaire multilingue ISO/TC 211</>}
        {def.note && <> — {def.note}</>}
      </p>
    </figure>
  );
}
