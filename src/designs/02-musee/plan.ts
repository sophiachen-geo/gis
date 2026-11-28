/** Petits outils de dessin propres à la direction « Cabinet de géomatique ». */
import type { Trace } from "../../core/geo";
import { nb } from "../../core/content";

/**
 * Chemin SVG en coordonnées LOCALES (mètres autour d’une origine, y vers le bas).
 * On peut alors zoomer avec une simple transformation de groupe, sans recalculer le chemin,
 * et les nombres restent assez petits pour la précision du moteur SVG.
 */
export function cheminLocal(traces: Trace[], ox: number, oy: number, fermer: boolean, decimales = 0): string {
  const f = 10 ** decimales;
  let d = "";
  for (const t of traces) {
    for (let i = 0; i < t.length; i += 2) d += (i ? "L" : "M") + Math.round((t[i] - ox) * f) / f + " " + Math.round((oy - t[i + 1]) * f) / f;
    if (fermer) d += "Z";
  }
  return d;
}

/** Traduit une distance en mesure du corps : minutes de marche (4,8 km/h) ou de route (90 km/h). */
export function mesureDuCorps(m: number): { texte: string; hypothese: string } {
  if (m < 1) return { texte: "au même endroit, au mètre près", hypothese: "" };
  if (m < 3000) {
    const min = m / 80; // 4,8 km/h = 80 m par minute
    return { texte: min < 1.5 ? "environ une minute de marche" : `environ ${Math.round(min)} minutes de marche`, hypothese: "à pied, à 4,8 km/h" };
  }
  const min = m / 1500; // 90 km/h = 1,5 km par minute
  const texte = min < 50 ? `environ ${Math.round(min / 5) * 5} minutes de route` : min < 70 ? "près d’une heure de route" : `environ ${nb(min / 60, 1)} heures de route`;
  return { texte, hypothese: "en voiture, à 90 km/h" };
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Espaces insécables avant la ponctuation double et dans les guillemets (les textes communs n’en portent pas tous). */
export const typo = (s: string) => s.replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");

/**
 * Hypsométrie de la terre, dans la gamme du chamois des cartes marines (du plus bas au plus haut).
 * Seule teinte calculée en JS (image du relief) ; les autres teintes sont des variables CSS.
 */
export const TEINTES_RELIEF = ["#fbf4d8", "#f4e6ad", "#ebd487", "#dcbd6b", "#c59f55", "#a67f43"];
export const classeRelief = (h: number) => (h < 10 ? 0 : h < 75 ? 1 : h < 150 ? 2 : h < 300 ? 3 : h < 450 ? 4 : 5);
