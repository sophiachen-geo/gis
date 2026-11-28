import { useEffect, useState } from "react";

export type Route =
  | { vue: "accueil" }
  | { vue: "chapitre"; n: number }
  | { vue: "presenter"; etape: number; rev: number }
  | { vue: "notes" }
  | { vue: "glossaire"; terme?: string }
  | { vue: "references"; ref?: string }
  | { vue: "resume" }
  | { vue: "page"; id: string };

export function lireRoute(hash: string): Route {
  const p = hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  switch (p[0]) {
    case "chapitre": return { vue: "chapitre", n: Math.max(1, Number(p[1]) || 1) };
    case "presenter": return { vue: "presenter", etape: Math.max(0, (Number(p[1]) || 1) - 1), rev: Math.max(0, Number(p[2]) || 0) };
    case "notes": return { vue: "notes" };
    case "glossaire": return { vue: "glossaire", terme: p[1] };
    case "references": return { vue: "references", ref: p[1] };
    case "resume": return { vue: "resume" };
    case "page": return p[1] ? { vue: "page", id: p[1] } : { vue: "accueil" };
    default: return { vue: "accueil" };
  }
}
export function ecrireRoute(r: Route): string {
  switch (r.vue) {
    case "chapitre": return `#/chapitre/${r.n}`;
    case "presenter": return `#/presenter/${r.etape + 1}${r.rev ? "/" + r.rev : ""}`;
    case "notes": return "#/notes";
    case "glossaire": return r.terme ? `#/glossaire/${r.terme}` : "#/glossaire";
    case "references": return r.ref ? `#/references/${r.ref}` : "#/references";
    case "resume": return "#/resume";
    case "page": return `#/page/${r.id}`;
    default: return "#/";
  }
}
export function aller(r: Route, remplacer = false) {
  const h = ecrireRoute(r);
  if (location.hash === h) return;
  if (remplacer) history.replaceState(null, "", h);
  else history.pushState(null, "", h);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}
export function useRoute(): Route {
  const [r, setR] = useState(() => lireRoute(location.hash));
  useEffect(() => {
    const f = () => setR(lireRoute(location.hash));
    window.addEventListener("hashchange", f);
    window.addEventListener("popstate", f);
    return () => {
      window.removeEventListener("hashchange", f);
      window.removeEventListener("popstate", f);
    };
  }, []);
  return r;
}
