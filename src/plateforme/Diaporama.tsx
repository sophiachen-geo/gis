/**
 * Diaporama : le parcours de présentation imagé, qui s’adapte au projecteur, à l’ordinateur,
 * à la tablette et au téléphone.
 *
 * Avancer : → Espace Page↓, toucher la droite de la diapo, balayer vers la gauche.
 * Reculer : ← Page↑, toucher le tiers gauche, balayer vers la droite.
 * Début / Fin · F plein écran · N notes · T chronomètre · R remise à zéro du chronomètre.
 * Rien n’avance seul. La vue des notes (#/notes) suit le diaporama et peut le piloter.
 */
import { createElement, useCallback, useEffect, useRef, useState } from "react";
import { useModule, ContexteMode } from "./contexte";
import { aller } from "./routeur";
import { Txt } from "./texte";
import { chrono, duree } from "./format";
import { useCanal, lireDebut, ecrireDebut, useMaintenant, pleinEcran } from "./Presentation";
import type { Diapo } from "./types";

const INTERACTIF = "a, button, input, select, textarea, summary, label, [role=slider], [role=button], [data-interactif]";

export function Diaporama({ etape, rev }: { etape: number; rev: number }) {
  const module = useModule();
  const diapos = module.diaporama as Diapo[];
  const i = Math.min(etape, diapos.length - 1);
  const d = diapos[i];
  const n = d.revelations;
  const r = Math.min(rev, n);
  const [notes, setNotes] = useState(false);
  const [voirChrono, setVoirChrono] = useState(false);
  const [debut, setDebut] = useState<number | null>(lireDebut);
  const maintenant = useMaintenant(debut != null && (voirChrono || notes));
  const scene = useRef<HTMLDivElement>(null);
  const sens = useRef<1 | -1>(1);

  const allerA = useCallback((et: number, rv: number) => aller({ vue: "presenter", etape: et, rev: rv }, true), []);
  const demarrer = useCallback(() => {
    if (debut == null) {
      const t = Date.now();
      setDebut(t);
      ecrireDebut(t);
    }
  }, [debut]);
  const suivant = useCallback(() => {
    demarrer();
    sens.current = 1;
    if (r < n) allerA(i, r + 1);
    else if (i < diapos.length - 1) allerA(i + 1, 0);
  }, [r, n, i, diapos.length, allerA, demarrer]);
  const precedent = useCallback(() => {
    sens.current = -1;
    if (r > 0) allerA(i, r - 1);
    else if (i > 0) allerA(i - 1, diapos[i - 1].revelations);
  }, [r, i, diapos, allerA]);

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
      if (cible?.closest("input[type=text], input[type=number], textarea, select, [contenteditable]")) return;
      const controle = !!cible?.closest(INTERACTIF);
      const k = ev.key;
      if (k === "PageDown" || ((k === "ArrowRight" || k === " ") && !controle)) { ev.preventDefault(); suivant(); }
      else if (k === "PageUp" || (k === "ArrowLeft" && !controle)) { ev.preventDefault(); precedent(); }
      else if (k === "Home" && !controle) { ev.preventDefault(); allerA(0, 0); }
      else if (k === "End" && !controle) { ev.preventDefault(); allerA(diapos.length - 1, 0); }
      else if (k === "Escape") { (document.activeElement as HTMLElement | null)?.blur(); scene.current?.focus(); setNotes(false); }
      else if (controle && (k === " " || k === "Enter")) return;
      else if (k === "f" || k === "F") pleinEcran();
      else if (k === "n" || k === "N") setNotes((v) => !v);
      else if (k === "t" || k === "T") setVoirChrono((v) => !v);
      else if (k === "r" || k === "R") { setDebut(null); ecrireDebut(null); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [suivant, precedent, allerA, diapos.length]);

  // toucher et balayer
  const depart = useRef<{ x: number; y: number; t: number; id: number } | null>(null);
  const surBas = (ev: React.PointerEvent) => {
    if (!ev.isPrimary || (ev.pointerType === "mouse" && ev.button !== 0)) return;
    if ((ev.target as HTMLElement).closest(INTERACTIF)) return;
    depart.current = { x: ev.clientX, y: ev.clientY, t: Date.now(), id: ev.pointerId };
  };
  const surHaut = (ev: React.PointerEvent) => {
    const p = depart.current;
    depart.current = null;
    if (!p || p.id !== ev.pointerId) return;
    const dx = ev.clientX - p.x, dy = ev.clientY - p.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
      if (dx < 0) suivant();
      else precedent();
      return;
    }
    if (Math.hypot(dx, dy) > 10 || Date.now() - p.t > 600) return;
    if (window.getSelection()?.toString()) return;
    const boite = (ev.currentTarget as HTMLElement).getBoundingClientRect();
    if (ev.clientX - boite.left < boite.width * 0.28) precedent();
    else suivant();
  };

  const G = module.gabarits?.[d.gabarit];
  const prevu = diapos.slice(0, i).reduce((s, x) => s + x.duree, 0);
  const total = diapos.reduce((s, x) => s + x.duree, 0);
  const ecoule = debut != null ? (maintenant - debut) / 1000 : 0;

  return (
    <ContexteMode.Provider value="presentation">
      <div className="dp" ref={scene} tabIndex={-1} data-theme={d.theme ?? "clair"} aria-roledescription="présentation" aria-label={module.titre}>
        <header className="dp__tete">
          <a className="dp__quitter" href="#/" aria-label="Quitter la présentation" title="Quitter la présentation">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
          </a>
          <ol className="dp__progres" aria-label="Diapositives">
            {diapos.map((x, j) => {
              const part = j < i ? 1 : j > i ? 0 : n === 0 ? 1 : (r + 1) / (n + 1);
              return (
                <li key={x.id}>
                  <button type="button" onClick={() => allerA(j, 0)} aria-current={j === i ? "step" : undefined} aria-label={`Diapositive ${j + 1} : ${x.titre}`} title={x.titre}>
                    <span style={{ transform: `scaleX(${part})` }} />
                  </button>
                </li>
              );
            })}
          </ol>
          <span className="dp__compteur" aria-hidden="true">
            {i + 1}<small>/{diapos.length}</small>
          </span>
        </header>

        <main className="dp__scene" onPointerDown={surBas} onPointerUp={surHaut} onPointerCancel={() => (depart.current = null)}>
          <section key={d.id} className="dp__diapo" data-gabarit={d.gabarit} data-sens={sens.current} data-revelation={r} aria-roledescription="diapositive" aria-label={`${i + 1} sur ${diapos.length} : ${d.titre}`} aria-live="polite">
            {G ? createElement(G, { donnees: d.donnees, revelation: r }) : <p className="pl-manquant">Gabarit « {d.gabarit} » à venir.</p>}
          </section>
        </main>

        <footer className="dp__pied">
          {voirChrono && (
            <span className="dp__chrono" aria-label="Chronomètre">
              {chrono(ecoule)} <small>prévu {chrono(prevu)} · total {chrono(total)}</small>
            </span>
          )}
          <span className="dp__commandes">
            <button type="button" className="dp__outil" onClick={() => setNotes((v) => !v)} aria-pressed={notes} title="Notes de l’enseignant (N)">
              Notes
            </button>
            <button type="button" className="dp__outil dp__outil--large" onClick={() => window.open(`${location.pathname}${location.search}#/notes`, "plateforme-notes", "width=760,height=900")} title="Ouvrir les notes dans une autre fenêtre">
              Fenêtre des notes
            </button>
            <button type="button" className="dp__outil dp__outil--large" onClick={pleinEcran} title="Plein écran (F)">
              Plein écran
            </button>
            <button type="button" className="dp__fleche" onClick={precedent} disabled={i === 0 && r === 0} aria-label="Précédent">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4L6.5 10l6 6" /></svg>
            </button>
            <button type="button" className="dp__fleche dp__fleche--suivant" data-plus={r < n || undefined} onClick={suivant} disabled={i === diapos.length - 1 && r === n} aria-label="Suivant">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4l6 6-6 6" /></svg>
            </button>
          </span>
        </footer>

        {notes && (
          <aside className="dp__notes" aria-label="Notes de l’enseignant">
            <p className="pl-capitales">
              Notes · {i + 1}/{diapos.length} · {duree(d.duree)}
              {debut != null && ` · écoulé ${chrono(ecoule)} (prévu ${chrono(prevu)})`}
            </p>
            <p>
              <Txt texte={d.notes} />
            </p>
            <button type="button" className="dp__outil" onClick={() => setNotes(false)}>Fermer</button>
          </aside>
        )}
      </div>
    </ContexteMode.Provider>
  );
}
