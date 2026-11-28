/** Étapes de l’échelle du cours (de la donnée à l’information) et leur couleur. */
import type { Etape, ModuleDef } from "./types";

/** L’étape à laquelle appartient un chapitre. */
export function etapeDuChapitre(module: ModuleDef, n: number): Etape | undefined {
  return module.etapes?.find((e) => e.chapitres.includes(n));
}

/** Couleur (variable CSS) et teinte pâle de chaque ton : le code de couleur du cours. */
export const COULEUR_TON: Record<Etape["ton"], { fort: string; pale: string }> = {
  donnee: { fort: "var(--donnee)", pale: "var(--donnee-pale)" },
  reference: { fort: "var(--reference)", pale: "var(--reference-pale)" },
  sig: { fort: "var(--sig)", pale: "var(--sig-pale)" },
  information: { fort: "var(--info)", pale: "var(--info-pale)" },
};

/** Style à poser sur un conteneur pour que ses enfants utilisent --ton et --ton-pale. */
export function styleTon(ton: Etape["ton"] | undefined): Record<string, string> | undefined {
  if (!ton) return undefined;
  return { "--ton": COULEUR_TON[ton].fort, "--ton-pale": COULEUR_TON[ton].pale } as Record<string, string>;
}
