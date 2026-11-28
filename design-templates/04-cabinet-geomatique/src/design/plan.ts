/** Petits outils de dessin propres à la direction « Cabinet de géomatique ». */
import type { Trace } from "../moteur/geo";
import { nb } from "../contenu/content";
import { SALLE2, SALLE3 } from "../contenu/textes";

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

/** Traduit une distance en mesure du corps : minutes de marche ou de route (vitesses et libellés : contenu/textes). */
export function mesureDuCorps(m: number): { texte: string; hypothese: string } {
  const T = SALLE2.corps;
  if (m < 1) return { texte: T.memeEndroit, hypothese: "" };
  if (m < 3000) {
    const min = m / T.marcheMParMinute; // 4,8 km/h = 80 m par minute
    return { texte: min < 1.5 ? T.uneMinute : T.minutesMarche(Math.round(min)), hypothese: T.hypotheseMarche };
  }
  const min = m / T.routeMParMinute; // 90 km/h = 1,5 km par minute
  const texte = min < 50 ? T.minutesRoute(Math.round(min / 5) * 5) : min < 70 ? T.uneHeure : T.heuresRoute(nb(min / 60, 1));
  return { texte, hypothese: T.hypotheseRoute };
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Espaces insécables avant la ponctuation double et dans les guillemets (les textes communs n’en portent pas tous). */
export const typo = (s: string) => s.replace(/ ([:;?!»])/g, " $1").replace(/« /g, "« ");

/**
 * Hypsométrie de la terre, dans la gamme du chamois des cartes marines (du plus bas au plus haut).
 * Seule teinte calculée en JS (image du relief) ; les autres teintes sont des variables CSS.
 */
export const TEINTES_RELIEF = ["#fbf4d8", "#f4e6ad", "#ebd487", "#dcbd6b", "#c59f55", "#a67f43"];
/** Paliers (m) : contenu/textes, réglés pour la région. */
const P = SALLE3.paliersRelief;
export const classeRelief = (h: number) => (h < P[0] ? 0 : h < P[1] ? 1 : h < P[2] ? 2 : h < P[3] ? 3 : h < P[4] ? 4 : 5);
