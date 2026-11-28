/** Revue de direction artistique : constats tirés des captures réelles, direction par direction. */
export interface PointRevue {
  probleme: string;
  pourquoi: string;
  correction: string;
}
export interface RevueDirection {
  /** Identifiant de la première version (noms des captures « avant »). */
  ancien: string;
  /** Nom de la première version, s’il a changé. */
  avantNom?: string;
  constat: string;
  points: PointRevue[];
  reste?: string;
}

export const METHODE = {
  intro:
    "Chaque direction a été ouverte dans un navigateur et jugée sur ses captures, pas sur son code. Une seule question a servi de crible : ce design pourrait-il servir tel quel à un cours d’économie, de médecine ou de marketing ? Chaque fois que la réponse était oui, l’élément a été refait à partir de la géomatique, ou retiré.",
  points: [] as string[],
};
export const TRANSVERSAL: { titre: string; texte: string }[] = [];
export const REVUE: Record<string, RevueDirection> = {};
