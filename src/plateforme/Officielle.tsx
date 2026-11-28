/** Affichage d’une définition officielle (norme, loi), citée mot pour mot avec sa source. */
import type { DefinitionOfficielle } from "./types";

/** Une définition officielle, citée mot pour mot, avec sa source (et la traduction libre si elle n’existe qu’en anglais). */
export function DefinitionOfficielleVue({ def, compacte = false }: { def: DefinitionOfficielle; compacte?: boolean }) {
  return (
    <figure className="pl-officielle" data-compacte={compacte || undefined}>
      <figcaption className="pl-capitales">
        Définition officielle{def.langue === "en" ? " (publiée en anglais)" : ""} · <span className="pl-officielle__terme">{def.terme}</span>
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
