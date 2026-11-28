/** Registre des gabarits du diaporama : identifiant → composant. */
import type { GabaritDiapo } from "../../../plateforme/types";
import { Ensembles } from "./Ensembles";
import { Titre, Douze, DeuxFacons, Systeme, Fiche, Representations, Critique, Loi, Definitions } from "./Diapos";
import { Couches } from "./Couches";
import { Rive } from "./Rive";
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
  loi: Loi,
  rive: Rive,
  critique: Critique,
  definitions: Definitions,
};
export { CREDITS_IMAGES, PHOTOS, CREDITS_PHOTOS, imageModule, IMAGE_VILLE } from "./images";
