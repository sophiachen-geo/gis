import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType } from "react";
import { FICHES, ficheDe } from "./registry";
import { aller, useRoute, NU, type Route } from "./route";
import type { DesignProps } from "../core/design";
import type { NumExperience } from "../core/content";
import { EXPERIENCES } from "../core/content";
import { Galerie } from "./Galerie";
import { Revue } from "./Revue";

const composants = new Map<string, ComponentType<DesignProps>>();
function composantDe(id: string) {
  if (!composants.has(id)) composants.set(id, lazy(ficheDe(id)!.charger));
  return composants.get(id)!;
}

const dansChamp = (e: KeyboardEvent) => {
  const t = e.target as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
};

/** Ramène les anciens identifiants (alias) à l’identifiant courant de la direction. */
function normaliser(r: Route): Route {
  const c = (id: string) => ficheDe(id)?.id ?? id;
  if (r.page === "design") return { ...r, id: c(r.id) };
  if (r.page === "duo") return { ...r, a: c(r.a), b: c(r.b) };
  return r;
}

export function App() {
  const brute = useRoute();
  const route = useMemo(() => normaliser(brute), [brute]);
  const [barre, setBarre] = useState(true);

  // Raccourcis de comparaison : chiffres = direction, Maj+chiffre = expérience.
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (NU || e.ctrlKey || e.metaKey || e.altKey || dansChamp(e)) return;
      const r = route;
      const m = /^Digit([1-8])$/.exec(e.code);
      if (m) {
        const n = Number(m[1]);
        if (e.shiftKey) {
          if (n <= 3 && (r.page === "design" || r.page === "duo")) aller({ ...r, exp: n as NumExperience });
        } else {
          const id = FICHES[n - 1].id;
          aller(r.page === "duo" ? { ...r, b: id } : { page: "design", id, exp: r.page === "design" ? r.exp : 1 });
        }
        e.preventDefault();
        return;
      }
      if (r.page === "design" && (e.key === "," || e.key === ".")) {
        const i = FICHES.findIndex((x) => x.id === r.id);
        const j = (i + (e.key === "." ? 1 : FICHES.length - 1)) % FICHES.length;
        aller({ ...r, id: FICHES[j].id });
      } else if (e.key === "g" || e.key === "G") aller({ page: "galerie" });
      else if ((e.key === "f" || e.key === "F") && (r.page === "design" || r.page === "duo")) setBarre((b) => !b);
      else if ((e.key === "d" || e.key === "D") && r.page === "design") {
        const i = FICHES.findIndex((x) => x.id === r.id);
        aller({ page: "duo", a: r.id, b: FICHES[(i + 1) % FICHES.length].id, exp: r.exp });
      }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [route]);

  if (route.page === "galerie") return <Galerie />;
  if (route.page === "revue") return <Revue />;
  if (route.page === "design" && !ficheDe(route.id)) return <Galerie />;
  if (route.page === "duo" && (!ficheDe(route.a) || !ficheDe(route.b))) return <Galerie />;

  const montrerBarre = barre && !NU;
  return (
    <div className={"g-cadre" + (montrerBarre ? "" : " g-cadre--nu")}>
      <main className="g-scene">
        {route.page === "design" ? <Scene id={route.id} exp={route.exp} /> : <Duo a={route.a} b={route.b} exp={route.exp} />}
      </main>
      {montrerBarre && <Barre route={route} masquer={() => setBarre(false)} />}
      {!montrerBarre && !NU && (
        <button className="g-rappel" onClick={() => setBarre(true)} aria-label="Afficher la barre de comparaison (F)">
          F
        </button>
      )}
    </div>
  );
}

function Scene({ id, exp }: { id: string; exp: NumExperience }) {
  const C = composantDe(id);
  return (
    <Suspense fallback={<div className="g-attente">Chargement…</div>}>
      <C key={id} exp={exp} surExp={(e) => aller({ page: "design", id, exp: e }, true)} />
    </Suspense>
  );
}

function Duo({ a, b, exp }: { a: string; b: string; exp: NumExperience }) {
  const src = (id: string) => `${location.pathname}?nu#/d/${id}/${exp}`;
  return (
    <div className="g-duo">
      {[a, b].map((id, i) => (
        <iframe key={i + id + exp} title={ficheDe(id)!.nom} src={src(id)} />
      ))}
    </div>
  );
}

function Barre({ route, masquer }: { route: Extract<Route, { page: "design" | "duo" }>; masquer: () => void }) {
  const actif = route.page === "design" ? [route.id] : [route.a, route.b];
  const choisir = (id: string, cote?: "a" | "b") => {
    if (route.page === "design") aller({ ...route, id });
    else aller({ ...route, [cote ?? "b"]: id });
  };
  const exp = useMemo(() => [1, 2, 3] as NumExperience[], []);
  return (
    <nav className="g-barre" aria-label="Comparaison des directions">
      <a className="g-barre__retour" href="#/" title="Galerie (G)">
        Galerie
      </a>
      {route.page === "duo" ? (
        <div className="g-barre__duo">
          {(["a", "b"] as const).map((cote) => (
            <label key={cote}>
              <span>{cote === "a" ? "Gauche" : "Droite"}</span>
              <select value={route[cote]} onChange={(e) => choisir(e.target.value, cote)}>
                {FICHES.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.numero}. {f.nom}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : (
        <ol className="g-barre__dir">
          {FICHES.map((f) => (
            <li key={f.id}>
              <button aria-current={actif.includes(f.id) ? "true" : undefined} onClick={() => choisir(f.id)} title={`${f.nom} — touche ${f.numero}`}>
                <b>{f.numero}</b>
                <span>{f.nom}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      <ol className="g-barre__exp" aria-label="Expérience">
        {exp.map((n) => (
          <li key={n}>
            <button aria-current={route.exp === n ? "true" : undefined} onClick={() => aller({ ...route, exp: n })} title={`${EXPERIENCES[n].titre} — Maj+${n}`}>
              {["I", "II", "III"][n - 1]}
            </button>
          </li>
        ))}
      </ol>
      <div className="g-barre__outils">
        {route.page === "design" ? (
          <button onClick={() => aller({ page: "duo", a: route.id, b: FICHES[(FICHES.findIndex((x) => x.id === route.id) + 1) % FICHES.length].id, exp: route.exp })} title="Deux directions côte à côte (D)">
            Duo
          </button>
        ) : (
          <button onClick={() => aller({ page: "design", id: route.a, exp: route.exp })}>Solo</button>
        )}
        <button onClick={masquer} title="Masquer cette barre pour projeter (F)">
          Masquer
        </button>
      </div>
    </nav>
  );
}
