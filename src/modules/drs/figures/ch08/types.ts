/** Contrat des données du laboratoire SIG : tout le texte du scénario vient du contenu (ch08.ts). */
import type { CoucheId, ConfigRevelation, Scenario } from "./labo.ts";
import type { Point } from "../../../../geometrie/plan.ts";

export interface EtapeLabo {
  /** Libellé court du pas à pas. */
  court: string;
  /** Question posée à l’étape. */
  question: string;
  /** Consigne (balisage minimal permis). */
  texte?: string;
  /** Réponse attendue, montrée à la demande (exploration). */
  reponse?: string;
}

export interface Essai {
  libelle: string;
  modification: { id: string; position?: Point; hauteur?: number };
}

export interface DonneesLabo {
  /** Nom du repère, pour la barre d’état et l’inspecteur. */
  repere: string;
  scenario: Scenario;
  batiment: {
    id: string;
    /** Étiquette sur la carte. */
    libelle: string;
    /** Attributs enregistrés : [nom du champ, valeur]. */
    attributs: [string, string][];
  };
  /** Noms des champs de la table des arbres. */
  champs: { id: string; essence: string; hauteur: string; position: string; distance: string; marge: string; atteinte: string; atteintPar: string; emprise: string };
  couches: Record<CoucheId, { nom: string; geometrie: string }>;
  /** Les six étapes de la séquence : données, ce qui manque, démarche, prédiction, analyse, modifier. */
  etapes: EtapeLabo[];
  traitements: {
    tampon: { nom: string; detail: string; action: string };
    intersection: { nom: string; detail: string; action: string };
    /** État après l’exécution : le recalcul suit les données. */
    enDirect: string;
    /** Pourquoi les traitements sont verrouillés. */
    verrou: string;
  };
  textes: {
    /** Gabarit du bilan, {liste} = arbres dont la zone tampon intersecte le bâtiment. */
    bilan: string;
    aucun: string;
    oui: string;
    non: string;
    contact: string;
    /** Étiquettes du verdict sur la carte. */
    verdictOui: string;
    verdictNon: string;
    predictionOui: string;
    predictionNon: string;
    /** Le point de la question (« d = ? ») avant tout calcul. */
    inconnu: string;
    /** Bouton de mesure rapide, {id} = arbre. */
    mesureArbre: string;
    /** Nom court de la marge, sur la carte. */
    marge: string;
    /** Les deux formulations du même test, dans l’inspecteur. */
    test1: string;
    test2: string;
    /** Phrase qui constate l’accord des deux tests. */
    memeTest: string;
    /** Inspecteur sans sélection. */
    rienChoisi: string;
    /** Valeur calculée absente : les traitements n’ont pas été lancés. */
    nonCalcule: string;
    /** Donnée modifiée (renvoi sous la table). */
    modifiee: string;
    /** Valeur initiale (inspecteur). */
    initiale: string;
  };
  /** Modifications proposées à l’étape 6. */
  essais: Essai[];
  /** Présentation : état imposé à chaque révélation (0, 1, 2…). */
  presentation?: ConfigRevelation[];
}
