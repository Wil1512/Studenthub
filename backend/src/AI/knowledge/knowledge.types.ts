/** Une "fiche" de connaissance : c'est l'unité que le moteur compare à la question. */
export interface KnowledgeEntry {
  id: string;
  categorie: string;
  titre?: string;
  /** Formulations de questions possibles (plus il y en a, mieux c'est). */
  questions?: string[];
  /** Mots-clés / synonymes qui décrivent la fiche. */
  mots_cles?: string[];
  /** Réponse rédigée (prioritaire). */
  reponse?: string;
  /** Texte long : l'agent en extrait les phrases les plus proches de la question. */
  texte?: string;
  source?: string;
  /** false = fiche ignorée (utile pour désactiver une fiche sans la supprimer). */
  valide?: boolean;
}

export type Level = 'eleve' | 'moyen' | 'faible';

export interface SearchResult {
  answer: string | null;
  confidence: number;
  level: Level;
  docId: string;
  categorie: string;
  titre: string;
  source: string;
  suggestions: string[];
  unknownWords: string[];
}
