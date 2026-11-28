import { useEffect, useState } from "react";
import type { NumExperience } from "../core/content";

export type Route =
  | { page: "galerie" }
  | { page: "revue" }
  | { page: "design"; id: string; exp: NumExperience }
  | { page: "duo"; a: string; b: string; exp: NumExperience };

const exp = (s: string | undefined): NumExperience => (s === "2" ? 2 : s === "3" ? 3 : 1);

export function lireRoute(hash: string): Route {
  const p = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (p[0] === "revue") return { page: "revue" };
  if (p[0] === "d" && p[1]) return { page: "design", id: p[1], exp: exp(p[2]) };
  if (p[0] === "duo" && p[1] && p[2]) return { page: "duo", a: p[1], b: p[2], exp: exp(p[3]) };
  return { page: "galerie" };
}
export function ecrireRoute(r: Route): string {
  if (r.page === "design") return `#/d/${r.id}/${r.exp}`;
  if (r.page === "duo") return `#/duo/${r.a}/${r.b}/${r.exp}`;
  if (r.page === "revue") return "#/revue";
  return "#/";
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
    return () => { window.removeEventListener("hashchange", f); window.removeEventListener("popstate", f); };
  }, []);
  return r;
}
/** `?nu` : affichage sans barre (captures d'écran, vue en duo, projection). */
export const NU = new URLSearchParams(location.search).has("nu");
