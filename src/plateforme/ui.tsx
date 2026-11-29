/**
 * Composants d’interface de la plateforme, dans le langage de « Grammaire de l’espace » :
 * plan blanc, encre noire, filets, capitales espacées, aucun aplat de couleur, aucune icône
 * générique. Chaque contrôle est un vrai élément HTML accessible au clavier.
 */
import { useId, useState, type ReactNode, type ButtonHTMLAttributes } from "react";
import { Txt } from "./texte";
import type { ExerciceChoix as TypeExerciceChoix } from "./types";

// ───────────────────────────────────────────── figure

const NATURE: Record<string, string> = {
  simulation: "Simulation simplifiée",
  illustration: "Illustration conceptuelle",
  "donnees-fictives": "Données fictives",
};

/** Cadre d’une figure : le contenu, puis « FIG. 2.1 — TITRE », la légende et la nature des données. */
export function Figure({ numero, titre, legende, nature, children, className }: { numero?: string; titre: string; legende?: string; nature?: string; children: ReactNode; className?: string }) {
  return (
    <figure className={"pl-figure" + (className ? " " + className : "")}>
      <div className="pl-figure__corps">{children}</div>
      <figcaption>
        <span className="pl-fig">
          {numero ? `Fig. ${numero} — ` : ""}
          {titre}
        </span>
        {nature && <span className="pl-fig pl-fig--nature">{NATURE[nature] ?? nature}</span>}
        {legende && (
          <span className="pl-figure__legende">
            <Txt texte={legende} />
          </span>
        )}
      </figcaption>
    </figure>
  );
}

// ───────────────────────────────────────────── contrôles

/** Bouton : filet de 1,5 px, inversion au survol. `discret` : texte souligné, sans cadre. */
export function Bouton({ children, discret, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { discret?: boolean }) {
  return (
    <button type="button" className={"pl-bouton" + (discret ? " pl-bouton--discret" : "") + (className ? " " + className : "")} {...rest}>
      {children}
    </button>
  );
}

/** Bascule (couche, option) : case cochée ou barrée ; le libellé est barré quand elle est désactivée. */
export function Bascule({ actif, onChange, libelle, detail, echantillon, disabled }: { actif: boolean; onChange: (v: boolean) => void; libelle: ReactNode; detail?: ReactNode; echantillon?: ReactNode; disabled?: boolean }) {
  return (
    <button type="button" className="pl-bascule" aria-pressed={actif} onClick={() => onChange(!actif)} disabled={disabled}>
      <svg className="pl-bascule__case" viewBox="0 0 20 20" aria-hidden="true">
        <rect x="1.5" y="1.5" width="17" height="17" />
        {actif && <path d="M5 5 L15 15 M15 5 L5 15" />}
      </svg>
      {echantillon && <span className="pl-bascule__echantillon" aria-hidden="true">{echantillon}</span>}
      <span className="pl-bascule__texte">
        <b>{libelle}</b>
        {detail && <small>{detail}</small>}
      </span>
    </button>
  );
}

export interface OptionChoix<T extends string> {
  valeur: T;
  libelle: ReactNode;
  detail?: ReactNode;
  disabled?: boolean;
}
/** Choix exclusif (boutons radio) : cercle creux, plein quand choisi. */
export function Choix<T extends string>({ legende, valeur, options, onChange, horizontal }: { legende: ReactNode; valeur: T | null; options: OptionChoix<T>[]; onChange: (v: T) => void; horizontal?: boolean }) {
  const nom = useId();
  return (
    <fieldset className={"pl-choix" + (horizontal ? " pl-choix--horizontal" : "")}>
      <legend className="pl-capitales">{legende}</legend>
      <div className="pl-choix__options">
        {options.map((o) => (
          <label key={o.valeur} className="pl-choix__option" data-choisi={valeur === o.valeur || undefined} data-inactif={o.disabled || undefined}>
            <input type="radio" name={nom} value={o.valeur} checked={valeur === o.valeur} disabled={o.disabled} onChange={() => onChange(o.valeur)} />
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" />
              {valeur === o.valeur && <circle cx="10" cy="10" r="4" className="pl-plein" />}
            </svg>
            <span>
              <b>{o.libelle}</b>
              {o.detail && <small>{o.detail}</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Curseur gradué (input range natif, stylé). */
export function Curseur({ libelle, valeur, min, max, pas = 1, onChange, format, id }: { libelle: ReactNode; valeur: number; min: number; max: number; pas?: number; onChange: (v: number) => void; format?: (v: number) => string; id?: string }) {
  const auto = useId();
  const ident = id ?? auto;
  const texte = format ? format(valeur) : String(valeur);
  return (
    <div className="pl-curseur">
      <label htmlFor={ident} className="pl-capitales">
        {libelle}
      </label>
      <output htmlFor={ident}>{texte}</output>
      <input id={ident} type="range" min={min} max={max} step={pas} value={valeur} aria-valuetext={texte} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/** Lecture : paires libellé / valeur, alignées (chiffres tabulaires). */
export function Lecture({ items, className }: { items: [ReactNode, ReactNode][]; className?: string }) {
  return (
    <dl className={"pl-lecture" + (className ? " " + className : "")}>
      {items.map(([l, v], i) => (
        <div key={i}>
          <dt>{l}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Pas à pas sur un axe gradué : une graduation par étape, l’étape courante marquée d’un trait fort. */
export function Etapes({ libelle, etapes, courant, onChange }: { libelle: string; etapes: string[]; courant: number; onChange: (i: number) => void }) {
  return (
    <nav className="pl-etapes" aria-label={libelle}>
      <button type="button" className="pl-etapes__sens" onClick={() => onChange(courant - 1)} disabled={courant <= 0} aria-label="Étape précédente">
        ‹
      </button>
      <ol style={{ gridTemplateColumns: `repeat(${etapes.length}, minmax(0, 1fr))` }}>
        {etapes.map((e, i) => (
          <li key={i}>
            <button type="button" aria-current={i === courant ? "step" : undefined} data-fait={i < courant || undefined} onClick={() => onChange(i)}>
              <i>{i + 1}</i>
              <span>{e}</span>
            </button>
          </li>
        ))}
      </ol>
      <button type="button" className="pl-etapes__sens" onClick={() => onChange(courant + 1)} disabled={courant >= etapes.length - 1} aria-label="Étape suivante">
        ›
      </button>
    </nav>
  );
}

// ───────────────────────────────────────────── prédiction et exercices

/**
 * Prédire avant de voir. Exploration : l’élève choisit, puis vérifie. Présentation : la classe
 * répond de vive voix ; `revele` (piloté par l’enseignant) montre le résultat.
 * `enfants(choix)` reçoit la prédiction (null si aucune) une fois le résultat révélé.
 */
export function Prediction({ question, options, revele, retroaction, enfants, avant, surRevele }: {
  question: string;
  options: { id: string; texte: string }[];
  /** Fourni en présentation : la révélation est pilotée de l’extérieur. */
  revele?: boolean;
  /** Commentaire selon la prédiction choisie (exploration). */
  retroaction?: (choix: string | null) => ReactNode;
  enfants: (choix: string | null) => ReactNode;
  /** Ce qui reste visible avant la révélation (les données, par exemple). */
  avant?: ReactNode;
  /** Exploration : appelé quand l’élève vérifie (choix) ou recommence (null). */
  surRevele?: (choix: string | null, revele: boolean) => void;
}) {
  const [choix, setChoix] = useState<string | null>(null);
  const [vu, setVu] = useState(false);
  const pilote = revele !== undefined;
  const montre = pilote ? revele : vu;
  return (
    <div className="pl-prediction" data-revele={montre || undefined}>
      <div className="pl-prediction__question">
        <p className="pl-capitales">Prédiction</p>
        <p className="pl-prediction__texte">
          <Txt texte={question} />
        </p>
        {pilote ? (
          <ol className="pl-prediction__options pl-prediction__options--orales">
            {options.map((o) => (
              <li key={o.id}>{o.texte}</li>
            ))}
          </ol>
        ) : (
          <>
            <Choix legende="Votre prédiction" valeur={choix} onChange={(v) => setChoix(v)} options={options.map((o) => ({ valeur: o.id, libelle: o.texte, disabled: vu }))} />
            <div className="pl-prediction__actions">
              {!vu ? (
                <Bouton onClick={() => { setVu(true); surRevele?.(choix, true); }} disabled={!choix}>
                  Vérifier
                </Bouton>
              ) : (
                <Bouton discret onClick={() => { setVu(false); setChoix(null); surRevele?.(null, false); }}>
                  Recommencer
                </Bouton>
              )}
            </div>
          </>
        )}
        {montre && !pilote && retroaction && <div className="pl-retroaction" role="status">{retroaction(choix)}</div>}
      </div>
      {avant}
      {montre && <div className="pl-prediction__resultat">{enfants(pilote ? null : choix)}</div>}
    </div>
  );
}

/** Question à choix avec rétroaction expliquée pour chaque option. */
export function ExerciceChoix({ exercice }: { exercice: TypeExerciceChoix }) {
  const [choisis, setChoisis] = useState<number[]>([]);
  const [valide, setValide] = useState(false);
  const basculer = (i: number) => {
    if (valide) return;
    setChoisis((c) => (exercice.multiple ? (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]) : [i]));
  };
  const bonnes = exercice.options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0);
  const reussi = valide && bonnes.length === choisis.length && bonnes.every((i) => choisis.includes(i));
  return (
    <section className="pl-exercice" aria-labelledby={`ex-${exercice.id}`}>
      <p className="pl-capitales">Exercice</p>
      {exercice.mise && (
        <p className="pl-exercice__mise">
          <Txt texte={exercice.mise} />
        </p>
      )}
      <p className="pl-exercice__question" id={`ex-${exercice.id}`}>
        <Txt texte={exercice.question} />
        {exercice.multiple && <span className="pl-exercice__consigne"> Plusieurs réponses possibles.</span>}
      </p>
      <ol className="pl-exercice__options">
        {exercice.options.map((o, i) => {
          const pris = choisis.includes(i);
          return (
            <li key={i} data-pris={pris || undefined} data-juste={valide ? (o.correct ? "oui" : "non") : undefined}>
              <button type="button" role={exercice.multiple ? "checkbox" : "radio"} aria-checked={pris} onClick={() => basculer(i)} disabled={valide}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  {exercice.multiple ? <rect x="1.5" y="1.5" width="17" height="17" /> : <circle cx="10" cy="10" r="7.5" />}
                  {pris && (exercice.multiple ? <path d="M5 5 L15 15 M15 5 L5 15" /> : <circle cx="10" cy="10" r="4" className="pl-plein" />)}
                </svg>
                <span>
                  <Txt texte={o.texte} />
                </span>
              </button>
              {valide && (pris || o.correct) && (
                <p className="pl-exercice__retro">
                  <b>{o.correct ? (pris ? "Juste." : "À retenir aussi.") : "Non."}</b> <Txt texte={o.retroaction} />
                </p>
              )}
            </li>
          );
        })}
      </ol>
      <div className="pl-exercice__actions">
        {!valide ? (
          <Bouton onClick={() => setValide(true)} disabled={choisis.length === 0}>
            Vérifier
          </Bouton>
        ) : (
          <>
            <p role="status" className="pl-exercice__bilan">
              {reussi ? "Réponse juste." : "Relisez les explications ci-dessus."}
            </p>
            <Bouton discret onClick={() => { setValide(false); setChoisis([]); }}>
              Recommencer
            </Bouton>
          </>
        )}
      </div>
      {valide && exercice.explication && (
        <p className="pl-exercice__explication">
          <Txt texte={exercice.explication} />
        </p>
      )}
    </section>
  );
}

// ───────────────────────────────────────────── composantes d’une donnée (outil d’inspection)

/**
 * Les six composantes d’une donnée à référence spatiale, codées d’abord par la FORME (chaque
 * glyphe dessine ce qu’il désigne), doublée de la couleur de sens du cours (plateforme.css) :
 * bleu pour la référence spatiale et la géométrie, noir pour les attributs et le temps, gris pour
 * les métadonnées et la qualité.
 */
export type TypeComposante = "reference" | "geometrie" | "attributs" | "temps" | "metadonnees" | "qualite";
export const COMPOSANTES: Record<TypeComposante, { lettre: string; nom: string }> = {
  reference: { lettre: "R", nom: "Référence spatiale" },
  geometrie: { lettre: "G", nom: "Géométrie" },
  attributs: { lettre: "A", nom: "Attributs" },
  temps: { lettre: "T", nom: "Temps" },
  metadonnees: { lettre: "M", nom: "Métadonnées" },
  qualite: { lettre: "Q", nom: "Qualité" },
};
export function GlypheComposante({ type, taille = "1.3em" }: { type: TypeComposante; taille?: string }) {
  const tr = { fill: "none", stroke: "currentColor", strokeWidth: 1.6 } as const;
  return (
    <svg className="pl-glyphe" viewBox="0 0 24 24" width={taille} height={taille} aria-hidden="true">
      {type === "reference" && (
        <>
          <path d="M5 20 V4 M5 20 H21" {...tr} />
          <circle cx="5" cy="20" r="2.2" fill="currentColor" />
          <path d="M3 6 L5 3.5 L7 6 M19 18 L21.5 20 L19 22" {...tr} />
        </>
      )}
      {type === "geometrie" && (
        <>
          <circle cx="5" cy="18" r="2.4" fill="currentColor" />
          <path d="M9 18 L14 9 L20 13" {...tr} />
          <path d="M13 3 H21 V8 H13 Z" {...tr} />
        </>
      )}
      {type === "attributs" && <path d="M3 4 H21 V20 H3 Z M3 9.5 H21 M3 15 H21 M10 4 V20" {...tr} />}
      {type === "temps" && <path d="M2 14 H22 M6 10 V14 M12 7 V14 M18 10 V14" {...tr} />}
      {type === "metadonnees" && <path d="M8 3 H4 V21 H8 M16 3 H20 V21 H16 M8 9 H16 M8 15 H14" {...tr} />}
      {type === "qualite" && (
        <>
          <ellipse cx="12" cy="12" rx="9" ry="5.5" {...tr} strokeDasharray="2 2.5" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
/** Marque d’une composante : glyphe + lettre (+ nom). */
export function Composante({ type, avecNom = true }: { type: TypeComposante; avecNom?: boolean }) {
  const c = COMPOSANTES[type];
  return (
    <span className="pl-composante" data-type={type}>
      <GlypheComposante type={type} />
      <b>{c.lettre}</b>
      {avecNom && <span>{c.nom}</span>}
    </span>
  );
}
