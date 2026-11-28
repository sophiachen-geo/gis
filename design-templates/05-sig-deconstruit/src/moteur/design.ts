import type { NumExperience } from "../contenu/content";

/** Contrat commun : chaque prototype est un composant React qui remplit son conteneur. */
export interface DesignProps {
  /** Expérience affichée (1 : la valeur, 2 : les systèmes, 3 : les couches). */
  exp: NumExperience;
  /** À appeler quand la navigation propre au prototype change d'expérience. */
  surExp: (e: NumExperience) => void;
}
