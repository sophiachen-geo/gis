/** Pièces communes aux trois doubles pages du carnet. */
import type { CSSProperties, ReactNode } from "react";

/** Grille imprimée de la page de droite : carreaux de 11,5 unités, origine (20, 60). */
export const CARREAU = 11.5;
export const gx = (i: number) => 20 + CARREAU * i;
export const gy = (j: number) => 60 + CARREAU * j;
/** Dimensions du viewBox d’une page. */
export const PAGE = { l: 500, h: 667 };

/** Texte « écrit » : apparaît de gauche à droite, comme sous le crayon. */
export function Ecrit({ children, couleur = "graphite", bloc = false, className = "", style }: { children: ReactNode; couleur?: "graphite" | "rouge" | "bleu"; bloc?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span className={`d-carnet__ecrit d-carnet__ecrit--${couleur}${bloc ? " d-carnet__ecrit--bloc" : ""} ${className}`} style={style}>
      {children}
    </span>
  );
}

/**
 * Texte « frappé » : ce qui a été saisi au clavier. Dans tout le carnet, le crayon sur papier
 * vert est l’observation de terrain ; la frappe sur papier blanc est la donnée numérique.
 */
export function Frappe({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`d-carnet__frappe ${className}`}>{children}</span>;
}

/** Tampon encreur : ce qui relève de la notion, pas de la mesure. */
export function Tampon({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span className="d-carnet__tampon" style={style}>
      {children}
    </span>
  );
}

/** Réglure imprimée de la page de gauche : marge rouge, six colonnes, lignes horizontales. */
export function ReglureGauche() {
  const lignes: number[] = [];
  for (let y = 64; y <= 640; y += 26) lignes.push(y);
  return (
    <svg className="d-carnet__reglure" viewBox={`0 0 ${PAGE.l} ${PAGE.h}`} preserveAspectRatio="none" aria-hidden="true">
      {lignes.map((y) => (
        <line key={y} x1={6} x2={494} y1={y} y2={y} className="d-carnet__regle" />
      ))}
      {[1, 2, 3, 4, 5].map((k) => (
        <line key={k} x1={46 + 73 * k} x2={46 + 73 * k} y1={64} y2={636} className="d-carnet__regle d-carnet__regle--col" />
      ))}
      <line x1={6} x2={494} y1={64} y2={64} className="d-carnet__regle d-carnet__regle--forte" />
      <line x1={6} x2={494} y1={61} y2={61} className="d-carnet__regle" />
      <line x1={46} x2={46} y1={22} y2={650} className="d-carnet__regle d-carnet__regle--marge" />
    </svg>
  );
}

/** Quadrillage imprimé de la page de droite. */
export function ReglureDroite() {
  const v: number[] = [];
  const h: number[] = [];
  for (let i = 0; i <= 40; i++) v.push(i);
  for (let j = 0; j <= 51; j++) h.push(j);
  return (
    <svg className="d-carnet__reglure" viewBox={`0 0 ${PAGE.l} ${PAGE.h}`} preserveAspectRatio="none" aria-hidden="true">
      {v.map((i) => (
        <line key={"v" + i} x1={gx(i)} x2={gx(i)} y1={gy(0)} y2={gy(51)} className={"d-carnet__regle" + (i % 5 === 0 ? " d-carnet__regle--cinq" : " d-carnet__regle--fine")} />
      ))}
      {h.map((j) => (
        <line key={"h" + j} x1={gx(0)} x2={gx(40)} y1={gy(j)} y2={gy(j)} className={"d-carnet__regle" + (j % 5 === 0 ? " d-carnet__regle--cinq" : " d-carnet__regle--fine")} />
      ))}
    </svg>
  );
}

export interface DoubleProps {
  /** Numéro de la page de gauche. */
  folio: number;
  gauche: ReactNode;
  droite: ReactNode;
  /** Mention imprimée en tête de la page de droite. */
  teteDroite?: string;
}

/** La double page réglementaire : mesures à gauche, croquis à droite. */
export function Double({ folio, gauche, droite, teteDroite = "CROQUIS" }: DoubleProps) {
  return (
    <>
      <section className="d-carnet__page d-carnet__page--g" aria-label="Page de gauche : mesures">
        <ReglureGauche />
        <div className="d-carnet__tete" aria-hidden="true">
          <span className="d-carnet__folio">{folio}</span>
          <span>STATION · DATE · LECTURE · REMARQUES</span>
        </div>
        {gauche}
      </section>
      <section className="d-carnet__page d-carnet__page--d" aria-label="Page de droite : croquis">
        <ReglureDroite />
        <div className="d-carnet__tete d-carnet__tete--d" aria-hidden="true">
          <span>{teteDroite}</span>
          <span className="d-carnet__folio">{folio + 1}</span>
        </div>
        {droite}
      </section>
    </>
  );
}

/** Variables CSS de position sur la grille de la page de gauche. */
export const case_ = (ligne: number, col: number, etendue = 1, lignes = 1): CSSProperties => ({ gridRow: `${ligne} / span ${lignes}`, gridColumn: `${col + 1} / span ${etendue}` });
/** Dans la marge (à gauche du filet rouge). */
export const marge = (ligne: number, lignes = 1): CSSProperties => ({ gridRow: `${ligne} / span ${lignes}`, gridColumn: "1" });
