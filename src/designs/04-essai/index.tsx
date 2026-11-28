/**
 * Direction « Essai visuel » : un récit que l’on fait défiler.
 *
 * La racine est le conteneur de défilement. Chaque chapitre est une section haute dont la scène
 * reste collée à l’écran ; sa progression t (en « pas ») est tirée de scrollTop à chaque image.
 * Rien n’est déclenché : tout est piloté par le défilement, dans les deux sens.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import "@fontsource-variable/literata/opsz.css";
import "@fontsource-variable/literata/opsz-italic.css";
import "./essai.css";
import type { DesignProps } from "../../core/design";
import { EXPERIENCES, MODULE, type NumExperience } from "../../core/content";
import { ATTRIBUTION } from "../../core/geo";
import { useMouvementReduit, useTaille } from "../../core/hooks";
import { borne, PALIER } from "./outils";
import { Chapitre1, N1 } from "./Chapitre1";
import { Chapitre2, N2 } from "./Chapitre2";
import { Chapitre3, N3 } from "./Chapitre3";

const NB = [N1, N2, N3];
const ROMAINS = ["I", "II", "III"];
const NUMS: NumExperience[] = [1, 2, 3];
const ONDES = 6; // deux marées par chapitre le long du repère

export default function Essai({ exp, surExp }: DesignProps) {
  const [refRacine, taille] = useTaille<HTMLDivElement>();
  const refChap = useRef<(HTMLElement | null)[]>([null, null, null]);
  const [etat, setEtat] = useState({ t: [0, 0, 0], f: 0, marques: [0, 0.37, 0.69], chapitre: exp });
  const reduit = useMouvementReduit();
  const reduitRef = useRef(reduit);
  reduitRef.current = reduit;
  const courant = useRef<NumExperience>(exp); // chapitre à l’écran
  const visee = useRef<NumExperience | null>(null); // défilement programmé en cours
  const pret = useRef(false);
  const ancre = useRef({ c: 0, t: 0 }); // où l’on est, pour s’y replacer après un redimensionnement
  const rappel = useRef(surExp);
  rappel.current = surExp;
  const W = taille.largeur, H = taille.hauteur;

  const lire = useCallback(() => {
    const r = refRacine.current;
    if (!r) return;
    const h = r.clientHeight;
    if (!h) return;
    const y = r.scrollTop, max = Math.max(1, r.scrollHeight - h);
    const hauts = refChap.current.map((el) => el?.offsetTop ?? 0);
    const t = hauts.map((haut, i) => borne((y - haut) / h, 0, NB[i] - 1 + PALIER));
    let c: NumExperience = 1;
    if (y + h * 0.5 >= hauts[1]) c = 2;
    if (y + h * 0.5 >= hauts[2]) c = 3;
    ancre.current = { c: c - 1, t: (y - hauts[c - 1]) / h };
    const f = y / max;
    setEtat((p) => (p.f === f && p.chapitre === c && p.t.every((v, i) => v === t[i]) ? p : { t, f, marques: hauts.map((haut) => haut / max), chapitre: c }));
    if (!pret.current) return;
    if (visee.current != null) {
      if (Math.abs(y - hauts[visee.current - 1]) < 3) visee.current = null;
      return;
    }
    if (c !== courant.current) {
      courant.current = c;
      rappel.current(c);
    }
  }, [refRacine]);

  // Le défilement, lu au plus une fois par image.
  useEffect(() => {
    const r = refRacine.current;
    if (!r) return;
    let raf = 0;
    const surDefilement = () => {
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; lire(); });
    };
    const liberer = () => { visee.current = null; };
    // Au clavier (ou à la télécommande de présentation), on avance d’un pas exactement :
    // Espace, Page suivante, → ; retour : Maj+Espace, Page précédente, ←. Les flèches ↑ ↓ défilent finement.
    const surTouche = (ev: KeyboardEvent) => {
      visee.current = null;
      if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      const cible = ev.target as HTMLElement | null;
      // Hors de l’essai (barre de la galerie, par exemple) : ne rien intercepter.
      if (cible && cible !== document.body && cible !== document.documentElement && !r.contains(cible)) return;
      if (cible && cible !== r && cible.closest?.("button, a, input, select, textarea, [role='slider']") && ev.key !== "PageDown" && ev.key !== "PageUp") return;
      const sens = ev.key === "PageDown" || ev.key === "ArrowRight" || (ev.key === " " && !ev.shiftKey) ? 1 : ev.key === "PageUp" || ev.key === "ArrowLeft" || (ev.key === " " && ev.shiftKey) ? -1 : 0;
      if (!sens) return;
      const h = r.clientHeight;
      const arrets = refChap.current.flatMap((el, c) => (el ? Array.from({ length: NB[c] }, (_, i) => el.offsetTop + i * h) : []));
      const y = r.scrollTop;
      const but = sens > 0 ? arrets.find((a) => a > y + 4) : [...arrets].reverse().find((a) => a < y - 4);
      ev.preventDefault();
      if (but == null) {
        if (sens > 0) r.scrollTo({ top: r.scrollHeight, behavior: reduitRef.current ? "auto" : "smooth" });
        return;
      }
      r.scrollTo({ top: but, behavior: reduitRef.current ? "auto" : "smooth" });
    };
    r.addEventListener("scroll", surDefilement, { passive: true });
    r.addEventListener("wheel", liberer, { passive: true });
    r.addEventListener("touchstart", liberer, { passive: true });
    window.addEventListener("keydown", surTouche);
    return () => {
      cancelAnimationFrame(raf);
      r.removeEventListener("scroll", surDefilement);
      r.removeEventListener("wheel", liberer);
      r.removeEventListener("touchstart", liberer);
      window.removeEventListener("keydown", surTouche);
    };
  }, [lire, refRacine]);

  const allerA = useCallback(
    (haut: number, doux = true) => {
      const r = refRacine.current;
      if (!r) return;
      r.scrollTo({ top: haut, behavior: doux && !reduit ? "smooth" : "auto" });
    },
    [reduit, refRacine],
  );

  // La coquille demande un chapitre : s’y rendre (sans boucle avec surExp).
  const mesure = H > 0;
  useLayoutEffect(() => {
    const r = refRacine.current, el = refChap.current[exp - 1];
    if (!r || !el || !mesure) return;
    if (!pret.current) {
      if (exp !== 1) r.scrollTop = el.offsetTop;
      courant.current = exp;
      pret.current = true;
      lire();
      return;
    }
    if (exp === courant.current) return;
    courant.current = exp;
    visee.current = exp;
    allerA(el.offsetTop);
    const id = window.setTimeout(() => { visee.current = null; }, 2600);
    return () => window.clearTimeout(id);
  }, [exp, mesure, allerA, lire, refRacine]);

  // La scène change de taille (barre masquée, duo) : rester au même endroit du récit.
  useLayoutEffect(() => {
    const r = refRacine.current, el = refChap.current[ancre.current.c];
    if (!r || !el || !pret.current || !H) return;
    r.scrollTop = el.offsetTop + ancre.current.t * r.clientHeight;
    lire();
  }, [W, H, lire, refRacine]);

  const allerChapitre = (n: NumExperience) => {
    const el = refChap.current[n - 1];
    if (!el) return;
    courant.current = n;
    visee.current = n;
    rappel.current(n);
    allerA(el.offsetTop);
    window.setTimeout(() => { visee.current = null; }, 2600);
  };
  // Aller au pas i d’un chapitre (fragments de la phrase finale, focus au clavier dans un « à vous »).
  const allers = useMemo(
    () =>
      NUMS.map((n) => (i: number, doux = true) => {
        const el = refChap.current[n - 1], r = refRacine.current;
        if (el && r) allerA(el.offsetTop + i * r.clientHeight, doux);
      }),
    [allerA, refRacine],
  );

  // Le repère de progression : une courbe de marée le long du bord gauche.
  const courbe = useMemo(() => {
    let d = "";
    for (let i = 0; i <= 240; i++) {
      const f = i / 240;
      d += (i ? "L" : "M") + (20 + 9 * Math.sin(2 * Math.PI * ONDES * f)).toFixed(2) + " " + (50 + 900 * f).toFixed(1);
    }
    return d;
  }, []);
  const xRepere = (f: number) => 50 + 22.5 * Math.sin(2 * Math.PI * ONDES * f);
  const yRepere = (f: number) => 5 + 90 * f;

  return (
    <div ref={refRacine} className="d-essai" tabIndex={0} role="region" aria-label={`${MODULE.titre} — essai à faire défiler`}>
      <nav className="d-essai__repere" aria-label="Chapitres">
        <div className="d-essai__repere-in">
          <svg viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true">
            <path d={courbe} className="d-essai__repere-cerne" />
            <path d={courbe} className="d-essai__repere-trait" />
          </svg>
          {NUMS.map((n) => (
            <button
              key={n}
              type="button"
              style={{ top: `${yRepere(etat.marques[n - 1])}%`, left: `${xRepere(etat.marques[n - 1])}%` } as CSSProperties}
              aria-current={etat.chapitre === n ? "true" : undefined}
              aria-label={`Chapitre ${ROMAINS[n - 1]} : ${EXPERIENCES[n].titre}`}
              onClick={() => allerChapitre(n)}
            >
              {ROMAINS[n - 1]}
            </button>
          ))}
          <span className="d-essai__repere-point" style={{ top: `${yRepere(etat.f)}%`, left: `${xRepere(etat.f)}%` }} />
        </div>
      </nav>

      {NUMS.map((n) => (
        <article key={n} ref={(el) => { refChap.current[n - 1] = el; }} className="d-essai__bloc">
          {n === 1 && (
            <>
              <h1 className="d-essai__titre">
                <b>{MODULE.titre}</b> <span>{MODULE.sousTitre}</span>
              </h1>
              <p className="d-essai__defiler" aria-hidden="true">
                Faites défiler, ou avancez pas à pas avec la barre d’espace <span>↓</span>
              </p>
            </>
          )}
          {W > 0 && H > 0 && (n === 1 ? <Chapitre1 t={etat.t[0]} W={W} H={H} aller={allers[0]} reduit={reduit} /> : n === 2 ? <Chapitre2 t={etat.t[1]} W={W} H={H} aller={allers[1]} reduit={reduit} /> : <Chapitre3 t={etat.t[2]} W={W} H={H} aller={allers[2]} reduit={reduit} />)}
        </article>
      ))}

      <footer className="d-essai__pied">
        <p>{MODULE.avertissement}</p>
        <p>{ATTRIBUTION} Courbe de marée : onde semi-diurne simplifiée, à titre d’exemple.</p>
      </footer>
    </div>
  );
}
