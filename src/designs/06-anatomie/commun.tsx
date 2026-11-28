/**
 * Pièces communes aux trois fichiers de la direction « SIG déconstruit ».
 * L'écran est l'anatomie d'un SIG, nommée partie par partie, toujours au même endroit :
 *   1 liste des couches · 2 table d'attributs · 3 canevas · 4 chaîne de rendu · 5 barre d'état.
 */
import { useId, useLayoutEffect, useState, useSyncExternalStore, type ReactNode, type RefObject, type SVGProps } from "react";
import { nb } from "../../core/content";
import type { Vue } from "../../core/geo";
import { useFil, type Nature } from "./fil";

export const NOM_NATURE: Record<Nature, string> = {
  D: "descriptif",
  T: "temporel",
  G: "géométrie",
  S: "système de référence",
};

/** Le SCR du projet : celui du canevas, dans lequel toute couche est dessinée. */
export const PROJET = { epsg: 2960, nom: "NAD83 (SCRS) / UTM 19N", meridien: "69° O" };

/** La lettre qui double toujours la couleur : D, T, G ou S. */
export function Marque({ n }: { n: Nature }) {
  return (
    <span className="an-marque" data-n={n} title={NOM_NATURE[n]}>
      <span aria-hidden="true">{n}</span>
      <span className="an-sr">{NOM_NATURE[n]} : </span>
    </span>
  );
}

/** Une des trois grandes parties d'un SIG : liste des couches, table d'attributs, canevas. */
export function Partie({ i, titre, sous, children }: { i: 0 | 1 | 2; titre: string; sous?: ReactNode; children: ReactNode }) {
  return (
    <section className="an-col" data-col={i} aria-label={titre}>
      <h2 className="an-col__titre">
        <span>
          <b className="an-no">{i + 1}</b>
          {titre}
        </span>
        {sous && <small>{sous}</small>}
      </h2>
      <div className="an-col__corps">{children}</div>
    </section>
  );
}

/** Ligne de résultat : le titre du fichier, puis ce qu'il vaut à cet instant (même grammaire dans les trois fichiers). */
export function Enonce({ titre, nom, corps, children }: { titre: string; nom: string; corps?: "geant" | "grand"; children: ReactNode }) {
  return (
    <div className="an-enonce" data-corps={corps}>
      <h1>{titre}</h1>
      <p aria-live="polite">
        <code>{nom} =</code> <span>{children}</span>
      </p>
    </div>
  );
}

// ───────────────────────────────────────────── 4 · la chaîne de rendu

export type EtatEtage = "passe" | "bloque" | "attente";
export interface Etage {
  /** Ce que fait l'étage : données, SCR de la couche, projection, canevas, pixel. */
  nom: string;
  etat: EtatEtage;
  /** Les valeurs réelles de l'entité suivie à cet étage (une par ligne). */
  lignes: ReactNode[];
  /** D'où vient l'étage, ou ce qu'une opération y fait. */
  note?: ReactNode;
  /** Clé du fil : l'élément de l'interface qui porte cette information. */
  cle?: string;
  nature?: Nature;
  /** Où chercher cet élément : dans les parties (à gauche ou à droite) ou dans la barre d'état. */
  vers?: "gauche" | "droite" | "bas";
  /** Fichier II : ce que la dernière opération a fait de cet étage. */
  effet?: "change" | "egal";
  /** Résumé pour les lecteurs d'écran. */
  dit: string;
}

const SIGNE: Record<EtatEtage, string> = { passe: "✓", bloque: "✗", attente: "…" };
const DIT_ETAT: Record<EtatEtage, string> = { passe: "passe", bloque: "bloqué ici", attente: "en attente" };

/**
 * La chaîne de rendu : comment un SIG va d'une coordonnée stockée à un pixel.
 * Cinq étages, toujours les mêmes, avec les chiffres réels de l'entité désignée.
 * Quand un étage bloque, tout ce qui suit attend : c'est pourquoi rien n'est dessiné.
 */
export function Chaine({ entite, etages, legende }: { entite: ReactNode; etages: Etage[]; legende?: ReactNode }) {
  const { lier } = useFil();
  return (
    <section className="an-chaine" aria-label="Chaîne de rendu : de la donnée au pixel">
      <header className="an-chaine__tete">
        <h2>
          <b className="an-no">4</b>chaîne de rendu
        </h2>
        <p>de la donnée au pixel, pour</p>
        <p className="an-chaine__entite" aria-live="polite">
          {entite}
        </p>
        {legende && <p className="an-chaine__leg">{legende}</p>}
      </header>
      <ol>
        {etages.map((e, k) => {
          const lien = e.cle ? lier(e.cle, { nature: e.nature }) : {};
          return (
            <li
              key={k}
              className="an-etage"
              data-etat={e.etat}
              data-effet={e.effet}
              data-n={e.nature}
              tabIndex={0}
              aria-label={`Étage ${k + 1}, ${e.nom} : ${DIT_ETAT[e.etat]}. ${e.dit}`}
              {...lien}
              data-fil-etage={e.cle ? (e.vers ?? "gauche") : undefined}
            >
              <h3>
                <span className="an-etage__no">4.{k + 1}</span>
                <span className="an-etage__nom">{e.nom}</span>
                {e.effet && (
                  <span className="an-etage__effet" title={e.effet === "change" ? "changé par la dernière opération" : "inchangé par la dernière opération"}>
                    {e.effet === "change" ? "≠" : "="}
                  </span>
                )}
                <span className="an-etage__etat" title={DIT_ETAT[e.etat]}>
                  <span aria-hidden="true">{SIGNE[e.etat]}</span>
                </span>
              </h3>
              <div className="an-etage__v">
                {e.lignes.map((l, i) => (
                  <p key={i}>{l}</p>
                ))}
              </div>
              {e.note && <p className="an-etage__note">{e.note}</p>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ───────────────────────────────────────────── 5 · la barre d'état

/** Position du curseur sur le canevas (plan du projet) : un petit magasin, pour ne rien redessiner d'autre. */
type Pos = { E: number; N: number } | null;
let posCurseur: Pos = null;
const abonnes = new Set<() => void>();
export const curseur = {
  poser(p: Pos) {
    if (p === posCurseur || (p && posCurseur && Math.abs(p.E - posCurseur.E) < 0.5 && Math.abs(p.N - posCurseur.N) < 0.5)) return;
    posCurseur = p;
    abonnes.forEach((f) => f());
  },
};
const abonner = (f: () => void) => {
  abonnes.add(f);
  return () => {
    abonnes.delete(f);
  };
};

/** Dénominateur d'échelle arrondi comme l'affiche un SIG. */
export function echelleRonde(d: number): string {
  const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(d)) - 1));
  return nb(Math.round(d / p) * p);
}

function Coordonnees({ repli }: { repli: Pos }) {
  const c = useSyncExternalStore(abonner, () => posCurseur);
  const p = c ?? repli;
  return (
    <>
      <dt className="an-vivant">coordonnées{p ? (c ? " · curseur" : " · entité désignée") : ""}</dt>
      <dd>
        <span className="an-barre__val an-vivant" data-n="G">
          {p ? (
            <>
              E{"\u00a0"}
              {nb(Math.round(p.E))}
              {"\u2003"}N{"\u00a0"}
              {nb(Math.round(p.N))}
            </>
          ) : (
            "—"
          )}
        </span>
      </dd>
    </>
  );
}

/**
 * La barre d'état d'un SIG : coordonnées sous le curseur, échelle du canevas, SCR du projet, message.
 * Même contenu, même place, dans les trois fichiers.
 */
export function BarreEtat({ v, repli, niveau = "info", children }: { v: Vue | null; repli: Pos; niveau?: "info" | "ok" | "alerte"; children: ReactNode }) {
  const { lier } = useFil();
  return (
    <footer className="an-barre" aria-label="Barre d’état">
      <h2>
        <b className="an-no">5</b>barre d’état
      </h2>
      <dl>
        <div className="an-barre__coord">
          {v ? (
            <Coordonnees repli={repli} />
          ) : (
            <>
              <dt>coordonnées</dt>
              <dd>
                <span className="an-barre__val">—</span>
              </dd>
            </>
          )}
        </div>
        <div tabIndex={0} {...lier("echelle")}>
          <dt>échelle</dt>
          <dd>
            <span className="an-barre__val">{v ? `1 : ${echelleRonde(v.denominateur)}` : "—"}</span>
          </dd>
        </div>
        <div tabIndex={0} {...lier("projet", { nature: "S" })} data-n="S">
          <dt>
            <Marque n="S" /> SCR du projet
          </dt>
          <dd>
            <span className="an-barre__val">EPSG:{PROJET.epsg}</span> <small>· UTM 19N</small>
          </dd>
        </div>
      </dl>
      <p className="an-barre__msg" data-niveau={niveau} role="status">
        {children}
      </p>
    </footer>
  );
}

/** Étages 4 et 5, communs aux trois fichiers : du plan du projet au pixel du canevas. */
export function etagesEcran(v: Vue | null, p: { E: number; N: number } | null, o: { bloque?: boolean; symbole?: string; alt?: { E: number; N: number } | null; cle?: string } = {}): [Etage, Etage] {
  if (!v) {
    return [
      { nom: "canevas", etat: "attente", lignes: ["aucune vue"], note: "rien à cadrer", dit: "Aucune vue." },
      { nom: "pixel", etat: "attente", lignes: ["rien à dessiner"], note: "0 entité sur le canevas", dit: "Rien à dessiner." },
    ];
  }
  const o0 = v.inv(0, 0);
  const mpp = 1 / v.k;
  const pas = mpp >= 10 ? nb(mpp, 0) : nb(mpp, 2);
  const canevas: Etage = {
    nom: "canevas",
    etat: o.bloque || !p ? "attente" : "passe",
    lignes: [`1 px = ${pas} m`, `coin E₀ ${nb(Math.round(o0.E))}`, `     N₀ ${nb(Math.round(o0.N))}`],
    note: (
      <>
        x = (E − E₀) ÷ {pas} · y = (N₀ − N) ÷ {pas}
      </>
    ),
    cle: "echelle",
    vers: "bas",
    dit: `Un pixel vaut ${pas} mètres ; le coin haut gauche du canevas est à E ${Math.round(o0.E)}, N ${Math.round(o0.N)}.`,
  };
  const px = p ? v.pt(p.E, p.N) : null;
  const pa = o.alt ? v.pt(o.alt.E, o.alt.N) : null;
  const pixel: Etage =
    px && !o.bloque
      ? {
          nom: "pixel",
          etat: "passe",
          lignes: [`x = ${Math.round(px[0])} px`, `y = ${Math.round(px[1])} px`],
          note: o.symbole ?? "symbole : un carré",
          cle: o.cle,
          nature: "G",
          vers: "droite",
          dit: `Pixel x ${Math.round(px[0])}, y ${Math.round(px[1])}.`,
        }
      : {
          nom: "pixel",
          etat: "attente",
          lignes: px && pa ? [`(${Math.round(px[0])} ; ${Math.round(px[1])}) ?`, `(${Math.round(pa[0])} ; ${Math.round(pa[1])}) ?`] : ["rien à dessiner"],
          note: px && pa ? "deux pixels possibles" : "0 entité sur le canevas",
          cle: px && pa ? o.cle : undefined,
          nature: "G",
          vers: "droite",
          dit: px && pa ? "Deux pixels possibles." : "Rien à dessiner.",
        };
  return [canevas, pixel];
}

// ───────────────────────────────────────────── dessin au trait

/** Hachure d'eau (convention de dessin au trait). */
export function Hachure({ id, pas = 6 }: { id: string; pas?: number }) {
  return (
    <pattern id={id} width={pas} height={pas} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2={pas} y2="0" className="an-hachure" />
    </pattern>
  );
}

const RONDS = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
/** Échelle graphique juste : la plus grande longueur ronde qui tient dans ~28 % de la largeur. */
export function BarreEchelle({ v, x, y }: { v: Vue; x: number; y: number }) {
  const { actif } = useFil();
  const cible = (v.largeur * 0.28) / v.k;
  const L = [...RONDS].reverse().find((r) => r <= cible) ?? RONDS[0];
  const w = L * v.k;
  return (
    <g className="an-echelle" transform={`translate(${x} ${y})`} data-on={actif === "echelle" ? "" : undefined}>
      <path d={`M0 -5V0H${w}V-5M${w / 2} -3V0`} />
      <text x={w + 6} y={0}>
        {L >= 1000 ? `${L / 1000} km` : `${L} m`}
      </text>
    </g>
  );
}

/** Carré centré (symbole ponctuel structurel). */
export function Carre({ x, y, c, ...p }: { x: number; y: number; c: number } & SVGProps<SVGRectElement>) {
  return <rect x={x - c / 2} y={y - c / 2} width={c} height={c} {...p} />;
}

/** Corps (px) de la police d'un élément : les étiquettes SVG se placent en multiples de ce corps. */
export function usePolice(ref: RefObject<Element | null>, dep: unknown): number {
  const [fs, setFs] = useState(14);
  useLayoutEffect(() => {
    if (!ref.current) return;
    const f = parseFloat(getComputedStyle(ref.current).fontSize);
    if (f && Math.abs(f - fs) > 0.2) setFs(f);
  }, [dep, ref, fs]);
  return fs;
}

/** Identifiant sûr pour une référence `url(#…)` dans un SVG. */
export function useIdSvg(prefixe: string): string {
  return prefixe + useId().replace(/[^a-zA-Z0-9_-]/g, "");
}
