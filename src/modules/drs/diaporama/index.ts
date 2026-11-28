/** Registre des gabarits du diaporama : identifiant → composant. */
import type { GabaritDiapo } from "../../../plateforme/types";
import { Ensembles } from "./Ensembles";
import { Titre, Douze, DeuxFacons, Systeme, Fiche, Representations, Snow, Critique } from "./Diapos";
import { Couches } from "./Couches";
import { Analyse } from "./Analyse";
import "./diaporama.css";

export const GABARITS: Record<string, GabaritDiapo> = {
  titre: Titre,
  ensembles: Ensembles,
  douze: Douze,
  "deux-facons": DeuxFacons,
  systeme: Systeme,
  fiche: Fiche,
  representations: Representations,
  couches: Couches,
  snow: Snow,
  analyse: Analyse,
  critique: Critique,
};
export { CREDITS_IMAGES, PHOTOS, CREDITS_PHOTOS, imageModule, IMAGE_VILLE } from "./images";
