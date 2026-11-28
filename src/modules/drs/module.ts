/**
 * Module « Cours 1 : Les données à référence spatiale dans un contexte de SIG ».
 * Assemble le contenu (contenu/), les figures (figures/) et les ressources, pour la plateforme.
 */
import type { ModuleDef, Terme, Chapitre, ImageModule } from "../../plateforme/types";
import { GLOSSAIRE } from "./contenu/glossaire";
import { REFERENCES } from "./contenu/references";
import { FIGURES } from "./figures";
import { GABARITS, CREDITS_IMAGES, imageModule, IMAGE_VILLE } from "./diaporama";
import { DIAPORAMA } from "./contenu/diaporama";
import { PAGE_QUEBEC } from "./contenu/quebec";
import * as c01 from "./contenu/ch01";
import * as c02 from "./contenu/ch02";
import * as c03 from "./contenu/ch03";
import * as c04 from "./contenu/ch04";
import * as c05 from "./contenu/ch05";
import * as c06 from "./contenu/ch06";
import * as c07 from "./contenu/ch07";
import * as c08 from "./contenu/ch08";
import * as c09 from "./contenu/ch09";
import * as c10 from "./contenu/ch10";

const CHAPITRES: { chapitre: Chapitre; termes: Terme[] }[] = [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10];

/** Une image par chapitre : bandeau de la page et vignette de l’accueil. */
const IMAGES_CHAPITRES: Record<number, ImageModule> = {
  1: imageModule("quebec-aerien", "50% 62%"),
  2: imageModule("feuilles"),
  3: imageModule("gnss", "50% 30%"),
  4: imageModule("gps-main", "50% 40%"),
  5: imageModule("plaque-champlain"),
  6: imageModule("erable", "50% 35%"),
  7: IMAGE_VILLE,
  8: imageModule("lidar"),
  9: imageModule("gps-faux", "50% 30%"),
  10: imageModule("snow", "50% 45%"),
};

function glossaire(): Terme[] {
  const tous = [...GLOSSAIRE, ...CHAPITRES.flatMap((c) => c.termes)];
  const vus = new Set<string>();
  for (const t of tous) {
    if (vus.has(t.id)) console.warn(`Terme en double dans le glossaire : ${t.id}`);
    vus.add(t.id);
  }
  return tous.filter((t, i) => tous.findIndex((u) => u.id === t.id) === i);
}

export const MODULE_DRS: ModuleDef = {
  id: "donnees-reference-spatiale",
  titre: "Cours 1 : Les données à référence spatiale dans un contexte de SIG",
  sousTitre: "De la donnée à l’information géographique : référencer, représenter, relier, analyser, juger.",
  public: "Technologie de la géomatique · niveau collégial",
  introObjectifs: c01.INTRO_OBJECTIFS,
  objectifs: c01.OBJECTIFS,
  chapitres: CHAPITRES.map((c) => ({ ...c.chapitre, image: IMAGES_CHAPITRES[c.chapitre.numero] })),
  etapes: [
    { id: "donnee", nom: "Donnée", ton: "donnee", chapitres: [1, 2], role: "Une valeur enregistrée, encore sans lieu ni sens." },
    { id: "reference", nom: "Référence spatiale", ton: "reference", chapitres: [3, 4, 5, 6], role: "On rattache la donnée à un lieu : coordonnées ou identifiant." },
    { id: "sig", nom: "SIG", ton: "sig", chapitres: [7, 8], role: "Le lieu commun relie les données entre elles et permet l’analyse." },
    { id: "information", nom: "Information", ton: "information", chapitres: [9, 10], role: "Le résultat, jugé, devient une information fiable." },
  ],
  glossaire: glossaire(),
  references: REFERENCES,
  figures: FIGURES,
  avertissement:
    "Données fictives : le site de l’école, ses arbres, ses mesures, son adresse et son numéro de lot sont inventés pour l’exemple. Les systèmes de référence (NAD83 (SCRS), MTM fuseau 7, UTM fuseau 19N) et tous les calculs sont réels. Les simulations sont simplifiées et l’indiquent.",
  diaporama: DIAPORAMA,
  gabarits: GABARITS,
  credits: CREDITS_IMAGES,
  imageAccueil: imageModule("quebec-aerien", "50% 62%"),
  pages: [{ ...PAGE_QUEBEC, image: imageModule("gnss", "50% 30%") }],
  conclusion:
    "La référence spatiale permet de rattacher les données à l’espace. Le SIG permet notamment d’exploiter cette dimension pour établir des relations, effectuer des analyses et produire de l’information géographique.",
};
