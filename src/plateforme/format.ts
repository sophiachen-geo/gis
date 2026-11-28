/** Mise en forme française (Québec) des nombres et des mesures. */

/** Espace fine insécable (séparateur de milliers, avant ; ? !). */
export const FINE = " ";
/** Espace insécable (avant les unités et le deux-points). */
export const INSEC = " ";

/** 4.38 → « 4,38 » ; milliers séparés par une espace fine ; signe moins typographique. */
export function nb(n: number, decimales = 0): string {
  const s = Math.abs(n).toFixed(decimales);
  const [ent, dec] = s.split(".");
  const groupe = ent.replace(/\B(?=(\d{3})+(?!\d))/g, FINE);
  const zero = Number(s) === 0;
  return (n < 0 && !zero ? "−" : "") + groupe + (dec ? "," + dec : "");
}
/** Nombre avec le minimum de décimales utiles (au plus `max`). */
export function nbSouple(n: number, max = 2): string {
  for (let d = 0; d <= max; d++) if (Math.abs(Number(n.toFixed(d)) - n) < 1e-9) return nb(n, d);
  return nb(n, max);
}
/** 12 → « 12 m » */
export const metres = (n: number, decimales = 0) => nb(n, decimales) + INSEC + "m";
/** Mètres, avec le minimum de décimales utiles. */
export const m = (n: number, max = 1) => nbSouple(n, max) + INSEC + "m";
/** (50, 48) → « (50 ; 48) » — le point-virgule évite l’ambiguïté avec la virgule décimale. */
export const couple = (x: number, y: number, max = 1) => `(${nbSouple(x, max)}${INSEC};${INSEC}${nbSouple(y, max)})`;
/** 46.81117 → « 46,81117° N » */
export function degres(v: number, axe: "lat" | "lon", decimales = 5): string {
  const h = axe === "lat" ? (v >= 0 ? "N" : "S") : v >= 0 ? "E" : "O";
  return nb(Math.abs(v), decimales) + "°" + INSEC + h;
}
/** Secondes → « 6 min 30 s » ou « 45 s ». */
export function duree(s: number): string {
  const mn = Math.floor(s / 60), sec = Math.round(s % 60);
  if (!mn) return `${sec}${INSEC}s`;
  return sec ? `${mn}${INSEC}min${INSEC}${String(sec).padStart(2, "0")}${INSEC}s` : `${mn}${INSEC}min`;
}
/** Secondes → « 2:05 » (chronomètre). */
export const chrono = (s: number) => `${s < 0 ? "−" : ""}${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, "0")}`;
