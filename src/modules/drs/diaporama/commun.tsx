/** Éléments communs aux diapositives : photo créditée, révélation, petites icônes. */
import type { CSSProperties, ReactNode } from "react";
import { PHOTOS, CREDITS_PHOTOS, type IdPhoto } from "./images";
import type { DefinitionOfficielle } from "../../../plateforme/types";
import { Txt } from "../../../plateforme/texte";

/** Attributs d’un élément révélé à partir de la révélation `k`. */
export const montre = (r: number, k: number, effet?: "zoom" | "gauche" | "fondu") => ({ "data-montre": r >= k, "data-effet": effet });

export function Photo({
  id,
  className = "",
  position,
  coin = "bd",
  alt,
  style,
  children,
  sur,
}: {
  id: IdPhoto;
  className?: string;
  /** object-position */
  position?: string;
  /** coin du crédit : bas droite, bas gauche, haut droite, haut gauche */
  coin?: "bd" | "bg" | "hd" | "hg";
  alt?: string;
  style?: CSSProperties;
  children?: ReactNode;
  /** Surcouche SVG en pixels de l’image (cadrage centré, comme object-fit: cover). */
  sur?: ReactNode;
}) {
  const c = CREDITS_PHOTOS[id];
  return (
    <figure className={`dpm-photo ${className}`} style={style}>
      <img src={PHOTOS[id]} alt={alt ?? c.titre} style={position ? { objectPosition: position } : undefined} draggable={false} decoding="async" />
      {sur && (
        <svg className="dpm-photo__sur" viewBox={`0 0 ${c.largeur} ${c.hauteur}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          {sur}
        </svg>
      )}
      {children}
      <figcaption className="dp-credit" data-coin={coin}>
        <a href={c.source} target="_blank" rel="noreferrer" title={`${c.titre} — ${c.auteur}, ${c.licence} (Wikimedia Commons)`}>
          {c.auteur} · {c.licence}
        </a>
      </figcaption>
    </figure>
  );
}

/** Texte balisé (gras, italique, termes) d’une diapo. */
export const T = ({ t }: { t: string }) => <Txt texte={t} />;

/** Épingle « où » (référence spatiale). */
export const Epingle = ({ className = "" }: { className?: string }) => (
  <svg className={`dpm-epingle ${className}`} viewBox="0 0 16 20" aria-hidden="true">
    <path d="M8 19.2s6.2-6.6 6.2-11A6.2 6.2 0 0 0 1.8 8.2c0 4.4 6.2 11 6.2 11z" />
    <circle cx="8" cy="8" r="2.3" />
  </svg>
);

/** Étiquette (identifiant). */
export const Etiquette = ({ className = "" }: { className?: string }) => (
  <svg className={`dpm-etiquette ${className}`} viewBox="0 0 20 20" aria-hidden="true">
    <path d="M2.5 3.5h7.6l7.4 7.4-6.6 6.6-7.4-7.4z" />
    <circle cx="6.6" cy="7.6" r="1.4" />
  </svg>
);

/** Couches empilées (SIG). */
export const Couches = ({ className = "" }: { className?: string }) => (
  <svg className={`dpm-ico-couches ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3l9 4.6-9 4.6-9-4.6z" />
    <path d="M3 12.2l9 4.6 9-4.6" />
    <path d="M3 16.6l9 4.6 9-4.6" />
  </svg>
);

/** Carte « Définition officielle » : citation exacte et source cliquable (jamais tronquée). */
export function DefCarte({ def, className = "", attrs }: { def: DefinitionOfficielle; className?: string; attrs?: Record<string, unknown> }) {
  return (
    <figure className={`dpm-def ${className}`} {...attrs}>
      <figcaption>
        <span className="dpm-def__etiquette">Définition officielle</span> <b>{def.terme}</b>
      </figcaption>
      <blockquote lang={def.langue === "en" ? "en" : "fr"}>« {def.texte} »</blockquote>
      {def.traduction && <p className="dpm-def__trad">Traduction libre : « {def.traduction} »</p>}
      <p className="dpm-def__source">
        <a href={def.url} target="_blank" rel="noreferrer">
          {def.source}
        </a>
      </p>
    </figure>
  );
}
