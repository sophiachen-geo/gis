/**
 * Images embarquées du diaporama : photographies (Wikimedia Commons, licences libres) et
 * imagerie (Sentinel-2 2016, EOX, CC BY 4.0 ; relief Terrarium). Voir scripts/build-photos.mjs
 * et scripts/build-imagerie.py. Chaque image garde son crédit (credits.json).
 */
import type { CreditImage, ImageModule } from "../../../plateforme/types";
import credits from "../images/credits.json";
import cartes from "../images/cartes/cartes.json";
import quebecAerien from "../images/photos/quebec-aerien.jpg";
import erable from "../images/photos/erable.jpg";
import feuilles from "../images/photos/feuilles.jpg";
import gnss from "../images/photos/gnss.jpg";
import gpsMain from "../images/photos/gps-main.jpg";
import plaque from "../images/photos/plaque.jpg";
import plaqueChamplain from "../images/photos/plaque-champlain.jpg";
import borne from "../images/photos/borne.jpg";
import route from "../images/photos/route.jpg";
import frontenac from "../images/photos/frontenac.jpg";
import lidar from "../images/photos/lidar.jpg";
import snow from "../images/photos/snow.jpg";
import gpsFaux from "../images/photos/gps-faux.jpg";
import regionS2 from "../images/cartes/region-s2.jpg";
import villeS2 from "../images/cartes/ville-s2.jpg";
import regionRelief from "../images/cartes/region-relief.jpg";
import vieuxQuebecPixels from "../images/cartes/vieux-quebec-pixels.png";
import type { Emprise } from "../../../core/geo";

export const PHOTOS = {
  "quebec-aerien": quebecAerien,
  erable,
  feuilles,
  gnss,
  "gps-main": gpsMain,
  plaque,
  "plaque-champlain": plaqueChamplain,
  borne,
  route,
  frontenac,
  lidar,
  snow,
  "gps-faux": gpsFaux,
} as const;
export type IdPhoto = keyof typeof PHOTOS;

type Brut = { titre: string; auteur: string; licence: string; licenceUrl: string | null; source: string; largeur: number; hauteur: number };
export const CREDITS_PHOTOS = credits as Record<IdPhoto, Brut>;

export interface ImageCarte {
  src: string;
  emprise: Emprise;
  largeur: number;
  hauteur: number;
  /** Taille d’un pixel au sol (m). */
  resolution: number;
}
const C = cartes as Record<string, { emprise: Emprise; largeur: number; hauteur: number; resolution: number }>;
export const CARTES = {
  region: { src: regionS2, ...C["region-s2"] },
  ville: { src: villeS2, ...C["ville-s2"] },
  relief: { src: regionRelief, ...C["region-relief"] },
  pixels: { src: vieuxQuebecPixels, ...C["vieux-quebec-pixels"] },
} satisfies Record<string, ImageCarte>;

export const CREDIT_SENTINEL = "Sentinel-2 cloudless 2016 · EOX IT Services (données Copernicus modifiées) · CC BY 4.0";
export const CREDIT_OSM = "© contributeurs OpenStreetMap (ODbL)";

/** Liste des crédits pour la page des références. */
export const CREDITS_IMAGES: CreditImage[] = [
  ...(Object.entries(CREDITS_PHOTOS) as [IdPhoto, Brut][]).map(([id, c]) => ({ id, titre: c.titre, auteur: c.auteur, licence: c.licence, licenceUrl: c.licenceUrl, source: c.source })),
  {
    id: "sentinel-2",
    titre: "Imagerie satellite de la région de Québec (mosaïque sans nuages, 2016), reprojetée en UTM fuseau 19N",
    auteur: "EOX IT Services GmbH — Sentinel-2 cloudless, https://s2maps.eu (contient des données Copernicus Sentinel 2016 modifiées)",
    licence: "CC BY 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    source: "https://s2maps.eu",
  },
  {
    id: "osm",
    titre: "Eau, routes, bâtiments et lieux de la région de Québec",
    auteur: "© les contributeurs d’OpenStreetMap",
    licence: "ODbL 1.0",
    licenceUrl: "https://opendatacommons.org/licenses/odbl/",
    source: "https://www.openstreetmap.org/copyright",
  },
  {
    id: "relief",
    titre: "Relief ombré de la région de Québec (grille de 300 m)",
    auteur: "Tuiles Terrarium (Mapzen) : RNCan (MNEC), SRTM",
    licence: "Données ouvertes (attribution)",
    licenceUrl: "https://github.com/tilezen/joerd/blob/master/docs/attribution.md",
    source: "https://github.com/tilezen/joerd",
  },
];

/** Une photo prête pour la plateforme (bandeaux, accueil), avec son crédit court. */
export function imageModule(id: IdPhoto, position?: string): ImageModule {
  const c = CREDITS_PHOTOS[id];
  return { src: PHOTOS[id], alt: c.titre, credit: `${c.auteur} · ${c.licence}`, source: c.source, position };
}
/** L’image satellite de la ville, pour un bandeau. */
export const IMAGE_VILLE: ImageModule = { src: villeS2, alt: "Image satellite de Québec (Sentinel-2, 2016)", credit: "Sentinel-2 cloudless 2016 · EOX · CC BY 4.0", source: "https://s2maps.eu", position: "60% 40%" };
