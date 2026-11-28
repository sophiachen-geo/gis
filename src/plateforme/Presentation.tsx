/**
 * Mode présentation : parcours guidé de 5 à 7 minutes, piloté par l’enseignant.
 * Aucun avancement automatique. Chaque étape peut comporter des révélations successives.
 *
 * Clavier : → Espace Page↓ = suivant · ← Page↑ = précédent · Début / Fin · F plein écran ·
 * N notes · T chronomètre · R remise à zéro du chronomètre · Échap rend la main au diaporama.
 * Les télécommandes de présentation (Page↑ / Page↓) fonctionnent même quand une figure a le focus.
 * La vue des notes (#/notes, dans une autre fenêtre) suit la présentation et peut la piloter.
 */
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useModule, ContexteMode } from "./contexte";
import { aller } from "./routeur";
import { Txt } from "./texte";
import type { EtapePresentation } from "./types";
import { chrono, duree } from "./format";

export function useEtapes(): EtapePresentation[] {
  const module = useModule();
  return useMemo(() => module.chapitres.flatMap((c) => c.presentation ?? []), [module]);
}
/** Nombre de révélations d’une étape ; `revelations: 0` avec des éléments = tous visibles d’emblée. */
export const nbRevelations = (e: EtapePresentation) => e.revelations ?? e.elements?.length ?? 0;

/** Le parcours présenté, sous une forme commune : diaporama du module ou, à défaut, étapes des chapitres. */
export interface PasParcours {
  id: string;
  titre: string;
  notes: string;
  duree: number;
  /** Nombre de révélations. */
  n: number;
  /** Étiquette de regroupement (chapitre), facultative. */
  groupe?: string;
}
export function useParcours(): PasParcours[] {
  const module = useModule();
  const etapes = useEtapes();
  return useMemo(
    () =>
      module.diaporama
        ? module.diaporama.map((d) => ({ id: d.id, titre: d.titre, notes: d.notes, duree: d.duree, n: d.revelations }))
        : etapes.map((e) => ({ id: e.id, titre: e.titre, notes: e.notes, duree: e.duree, n: nbRevelations(e), groupe: `chapitre ${e.chapitre}` })),
    [module, etapes],
  );
}

export type Message = { type: "etat"; etape: number; rev: number; debut: number | null } | { type: "cmd"; cmd: "suivant" | "precedent" | "aller"; etape?: number } | { type: "demande" };

export function useCanal(id: string, surMessage: (m: Message) => void) {
  const ref = useRef<BroadcastChannel | null>(null);
  const cb = useRef(surMessage);
  cb.current = surMessage;
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const c = new BroadcastChannel(`plateforme-presentation-${id}`);
    c.onmessage = (e) => cb.current(e.data as Message);
    ref.current = c;
    return () => c.close();
  }, [id]);
  return useCallback((m: Message) => ref.current?.postMessage(m), []);
}

const CLE_CHRONO = "plateforme-chrono-debut";
export const lireDebut = (): number | null => {
  try {
    const v = sessionStorage.getItem(CLE_CHRONO);
    return v ? Number(v) : null;
  } catch {
    return null;
  }
};
export const ecrireDebut = (v: number | null) => {
  try {
    if (v == null) sessionStorage.removeItem(CLE_CHRONO);
    else sessionStorage.setItem(CLE_CHRONO, String(v));
  } catch {
    /* stockage indisponible */
  }
};
export function useMaintenant(actif: boolean) {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => {
    if (!actif) return;
    const i = setInterval(() => setT(Date.now()), 500);
    return () => clearInterval(i);
  }, [actif]);
  return t;
}

export function Presentation({ etape, rev }: { etape: number; rev: number }) {
  const module = useModule();
  const etapes = useEtapes();
  const i = Math.min(etape, etapes.length - 1);
  const e = etapes[i];
  const n = nbRevelations(e);
  const r = Math.min(rev, n);
  const [notes, setNotes] = useState(false);
  const [voirChrono, setVoirChrono] = useState(false);
  const [debut, setDebut] = useState<number | null>(lireDebut);
  const maintenant = useMaintenant(debut != null && (voirChrono || notes));
  const scene = useRef<HTMLDivElement>(null);

  const allerA = useCallback((et: number, rv: number) => aller({ vue: "presenter", etape: et, rev: rv }, true), []);
  const demarrer = useCallback(() => {
    if (debut == null) {
      const d = Date.now();
      setDebut(d);
      ecrireDebut(d);
    }
  }, [debut]);
  const suivant = useCallback(() => {
    demarrer();
    if (r < n) allerA(i, r + 1);
    else if (i < etapes.length - 1) allerA(i + 1, 0);
  }, [r, n, i, etapes.length, allerA, demarrer]);
  const precedent = useCallback(() => {
    if (r > 0) allerA(i, r - 1);
    else if (i > 0) allerA(i - 1, nbRevelations(etapes[i - 1]));
  }, [r, i, etapes, allerA]);

  const envoyer = useCanal(module.id, (m) => {
    if (m.type === "cmd") {
      if (m.cmd === "suivant") suivant();
      else if (m.cmd === "precedent") precedent();
      else if (m.cmd === "aller" && m.etape != null) allerA(m.etape, 0);
    } else if (m.type === "demande") envoyer({ type: "etat", etape: i, rev: r, debut });
  });
  useEffect(() => {
    envoyer({ type: "etat", etape: i, rev: r, debut });
  }, [i, r, debut, envoyer]);

  useEffect(() => {
    const f = (ev: KeyboardEvent) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const cible = ev.target as HTMLElement | null;
      const saisie = !!cible?.closest("input[type=text], input[type=number], textarea, select, [contenteditable]");
      const controle = !!cible?.closest("button, input, select, textarea, [role=slider], [role=radio], [role=checkbox], summary, a");
      const k = ev.key;
      if (saisie) return;
      if (k === "PageDown" || ((k === "ArrowRight" || k === " ") && !controle)) { ev.preventDefault(); suivant(); }
      else if (k === "PageUp" || (k === "ArrowLeft" && !controle)) { ev.preventDefault(); precedent(); }
      else if (k === "Home" && !controle) { ev.preventDefault(); allerA(0, 0); }
      else if (k === "End" && !controle) { ev.preventDefault(); allerA(etapes.length - 1, 0); }
      else if (k === "Escape") { (document.activeElement as HTMLElement | null)?.blur(); scene.current?.focus(); }
      else if (controle && cible?.closest("button") && (k === " " || k === "Enter")) return;
      else if (k === "f" || k === "F") pleinEcran();
      else if (k === "n" || k === "N") setNotes((v) => !v);
      else if (k === "t" || k === "T") setVoirChrono((v) => !v);
      else if (k === "r" || k === "R") { setDebut(null); ecrireDebut(null); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [suivant, precedent, allerA, etapes.length]);

  const F = e.figure ? module.figures[e.figure.id] : null;
  const chap = module.chapitres.find((c) => c.numero === e.chapitre);
  const prevu = etapes.slice(0, i).reduce((s, x) => s + x.duree, 0);
  const total = etapes.reduce((s, x) => s + x.duree, 0);
  const ecoule = debut != null ? (maintenant - debut) / 1000 : 0;
  const elements = e.elements ?? [];

  return (
    <ContexteMode.Provider value="presentation">
      <div className="pl-pres" ref={scene} tabIndex={-1} data-figure={F ? "oui" : "non"} aria-roledescription="présentation">
        <header className="pl-pres__tete">
          <a className="pl-pres__module" href="#/" title="Quitter la présentation">
            {module.titre}
          </a>
          <ol className="pl-pres__axe" aria-label="Étapes de la présentation">
            {etapes.map((x, j) => (
              <li key={x.id} data-chapitre-debut={j === 0 || etapes[j - 1].chapitre !== x.chapitre || undefined}>
                <button type="button" aria-current={j === i ? "step" : undefined} data-fait={j < i || undefined} onClick={() => allerA(j, 0)} aria-label={`Étape ${j + 1} : ${x.titre}`}>
                  {(j === 0 || etapes[j - 1].chapitre !== x.chapitre) && <i>{x.chapitre}</i>}
                </button>
              </li>
            ))}
          </ol>
        </header>

        <main className="pl-pres__planche" aria-live="polite">
          {F && (
            <div className="pl-pres__figure">
              {createElement(F, { donnees: e.figure!.donnees, mode: "presentation", revelation: r })}
            </div>
          )}
          <div className="pl-pres__marge">
            <p className="pl-capitales">
              Chapitre {e.chapitre}
              {chap ? ` · ${chap.titreCourt}` : ""}
            </p>
            <h1>
              <Txt texte={e.titre} />
            </h1>
            {e.texte && (
              <p className="pl-pres__texte">
                <Txt texte={e.texte} />
              </p>
            )}
            {elements.length > 0 && (
              <ol className="pl-pres__elements" data-numerotes={e.chapitre === 1 || undefined}>
                {elements.map((el, j) => (
                  <li key={j} data-visible={j < r || e.revelations === 0 || undefined} aria-hidden={(j >= r && e.revelations !== 0) || undefined}>
                    <span>
                      <Txt texte={el} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </main>

        <footer className="pl-pres__pied">
          <span className="pl-pres__compteur">
            {i + 1} / {etapes.length}
            {n > 0 && <small> · {r}/{n}</small>}
          </span>
          {voirChrono && (
            <span className="pl-pres__chrono" aria-label="Chronomètre">
              {chrono(ecoule)} <small>prévu {chrono(prevu)} · total {chrono(total)}</small>
            </span>
          )}
          <span className="pl-pres__aide">→ suivant · ← précédent · F plein écran · N notes · T chrono</span>
          <span className="pl-pres__commandes">
            <button type="button" onClick={precedent} disabled={i === 0 && r === 0} aria-label="Précédent">‹</button>
            <button type="button" onClick={suivant} disabled={i === etapes.length - 1 && r === n} aria-label="Suivant">›</button>
            <button type="button" onClick={() => setNotes((v) => !v)} aria-pressed={notes}>Notes</button>
            <button type="button" onClick={() => window.open(`${location.pathname}${location.search}#/notes`, "plateforme-notes", "width=760,height=900")}>Fenêtre des notes</button>
            <button type="button" onClick={pleinEcran}>Plein écran</button>
          </span>
        </footer>

        {notes && (
          <aside className="pl-pres__notes" aria-label="Notes de l’enseignant">
            <p className="pl-capitales">
              Notes · étape {i + 1} · {duree(e.duree)}
              {debut != null && ` · écoulé ${chrono(ecoule)} (prévu ${chrono(prevu)})`}
            </p>
            <p>
              <Txt texte={e.notes} />
            </p>
          </aside>
        )}
      </div>
    </ContexteMode.Provider>
  );
}

export function pleinEcran() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(() => undefined);
}

/** Vue des notes : à ouvrir sur l’écran de l’enseignant pendant que la présentation est projetée. */
export function VueNotes() {
  const module = useModule();
  const etapes = useParcours();
  const [etat, setEtat] = useState<{ etape: number; rev: number; debut: number | null }>({ etape: 0, rev: 0, debut: null });
  const maintenant = useMaintenant(true);
  const envoyer = useCanal(module.id, (m) => {
    if (m.type === "etat") setEtat({ etape: m.etape, rev: m.rev, debut: m.debut });
  });
  useEffect(() => {
    envoyer({ type: "demande" });
  }, [envoyer]);
  const e = etapes[etat.etape];
  const suivante = etapes[etat.etape + 1];
  const prevu = etapes.slice(0, etat.etape).reduce((s, x) => s + x.duree, 0);
  const total = etapes.reduce((s, x) => s + x.duree, 0);
  const ecoule = etat.debut != null ? (maintenant - etat.debut) / 1000 : 0;
  const ecart = ecoule - prevu;
  if (!e) return null;
  return (
    <div className="pl-notes">
      <header>
        <p className="pl-capitales">
          Vue des notes · {module.titre}
        </p>
        <p className="pl-notes__chrono">
          <b>{chrono(ecoule)}</b> écoulé · prévu à cette étape {chrono(prevu)} · total {chrono(total)}
          {etat.debut != null && <span> · {ecart > 0 ? `${chrono(ecart)} de retard` : `${chrono(-ecart)} d’avance`}</span>}
        </p>
      </header>
      <section>
        <p className="pl-capitales">
          Étape {etat.etape + 1} / {etapes.length}
          {e.groupe ? ` · ${e.groupe}` : ""} · {duree(e.duree)}
          {e.n > 0 && ` · révélation ${etat.rev}/${e.n}`}
        </p>
        <h1>
          <Txt texte={e.titre} />
        </h1>
        <p className="pl-notes__texte">
          <Txt texte={e.notes} />
        </p>
      </section>
      {suivante && (
        <p className="pl-notes__suite">
          <span className="pl-capitales">Ensuite</span> <Txt texte={suivante.titre} />
        </p>
      )}
      <nav className="pl-notes__commandes">
        <button type="button" className="pl-bouton" onClick={() => envoyer({ type: "cmd", cmd: "precedent" })}>
          ‹ Précédent
        </button>
        <button type="button" className="pl-bouton" onClick={() => envoyer({ type: "cmd", cmd: "suivant" })}>
          Suivant ›
        </button>
      </nav>
      <ol className="pl-notes__plan">
        {etapes.map((x, j) => (
          <li key={x.id} aria-current={j === etat.etape ? "step" : undefined}>
            <button type="button" onClick={() => envoyer({ type: "cmd", cmd: "aller", etape: j })}>
              {j + 1}. <Txt texte={x.titre} /> <small>{duree(x.duree)}</small>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
