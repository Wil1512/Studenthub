/**
 * Moteur de réponse local de Student HUB : pas de réseau, pas d'Ollama, quelques millisecondes.
 *
 *  1. chaque fiche (KnowledgeEntry) est indexée : mots de ses questions, mots-clés, titre, texte ;
 *  2. la question est nettoyée (accents, mots vides, synonymes, racinisation, fautes de frappe) ;
 *  3. chaque fiche reçoit un score BM25 et un taux de couverture des mots de la question ;
 *  4. si la confiance est suffisante, la réponse est construite à partir de la meilleure fiche ;
 *  5. sinon le niveau est "faible" : l'appelant décide quoi faire (secours, message "je ne sais pas").
 */
import type { KnowledgeEntry, Level, SearchResult } from './knowledge.types.js';
import { normalize, similarity, tokenize } from './text-utils.js';

export interface EngineOptions {
  seuilEleve: number; // >= : réponse directe
  seuilMoyen: number; // >= : réponse avec précaution ; en dessous : "faible"
}

const DEFAULTS: EngineOptions = { seuilEleve: 0.7, seuilMoyen: 0.45 };
const K1 = 1.5;
const B = 0.75;
const POIDS = { question: 3, motCle: 2, titre: 2, corps: 1 };

interface Doc {
  entry: KnowledgeEntry;
  length: number;
  questionKeys: Set<string>;
}

export class KnowledgeEngine {
  private readonly docs: Doc[] = [];
  /** mot -> [(index du document, fréquence pondérée)] : évite de parcourir tous les documents */
  private readonly postings = new Map<string, Array<[number, number]>>();
  private readonly vocab: string[];
  private readonly avgLen: number;
  private readonly opts: EngineOptions;

  constructor(entries: KnowledgeEntry[], options: Partial<EngineOptions> = {}) {
    this.opts = { ...DEFAULTS, ...options };
    for (const entry of entries) {
      if (entry.valide === false) continue;
      if (!entry.reponse && !entry.texte) continue;
      this.addDoc(entry);
    }
    this.vocab = [...this.postings.keys()];
    this.avgLen = this.docs.length ? this.docs.reduce((s, d) => s + d.length, 0) / this.docs.length : 1;
  }

  get size(): number {
    return this.docs.length;
  }

  private addDoc(entry: KnowledgeEntry): void {
    const tf = new Map<string, number>();
    const add = (tokens: string[], w: number) => {
      for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + w);
    };
    const questionKeys = new Set<string>();
    for (const q of entry.questions ?? []) {
      const toks = tokenize(q, true);
      questionKeys.add([...new Set(toks)].sort().join(' '));
      add(toks, POIDS.question);
    }
    for (const k of entry.mots_cles ?? []) add(tokenize(k, true), POIDS.motCle);
    add(tokenize(entry.titre ?? '', true), POIDS.titre);
    add(tokenize(entry.reponse || entry.texte || '', true), POIDS.corps);

    const idx = this.docs.length;
    let length = 0;
    for (const [t, f] of tf) {
      length += f;
      let list = this.postings.get(t);
      if (!list) this.postings.set(t, (list = []));
      list.push([idx, f]);
    }
    this.docs.push({ entry, length, questionKeys });
  }

  private idf(token: string): number {
    const n = this.postings.get(token)?.length ?? 0;
    const N = Math.max(this.docs.length, 1);
    return Math.log(1 + (N - n + 0.5) / (n + 0.5));
  }

  /** Nettoie la question et corrige les fautes de frappe grâce au vocabulaire connu. */
  private queryTokens(query: string): { tokens: string[]; unknown: string[] } {
    let toks = tokenize(query);
    if (toks.length === 0) toks = tokenize(query, true);
    const tokens: string[] = [];
    const unknown: string[] = [];
    for (const t of toks) {
      if (this.postings.has(t) || /^\d+$/.test(t) || t.length < 5) {
        tokens.push(t);
        if (!this.postings.has(t) && !/^\d+$/.test(t)) unknown.push(t);
        continue;
      }
      let best = '';
      let bestScore = 0.84;
      for (const v of this.vocab) {
        const s = similarity(t, v);
        if (s >= bestScore && s > (best ? similarity(t, best) : 0)) {
          best = v;
          bestScore = s;
        }
      }
      if (best) tokens.push(best);
      else {
        tokens.push(t);
        unknown.push(t);
      }
    }
    return { tokens, unknown };
  }

  search(query: string, maxSuggestions = 2): SearchResult {
    const vide: SearchResult = {
      answer: null, confidence: 0, level: 'faible', docId: '', categorie: '', titre: '',
      source: '', suggestions: [], unknownWords: [],
    };
    const { tokens, unknown } = this.queryTokens(query);
    if (tokens.length === 0 || this.docs.length === 0) return vide;

    const unique = [...new Set(tokens)];
    const weights = new Map(unique.map((t) => [t, this.idf(t)] as const));
    const totalWeight = [...weights.values()].reduce((a, b) => a + b, 0) || 1;

    const bm25 = new Map<number, number>();
    const covered = new Map<number, number>();
    for (const [t, w] of weights) {
      for (const [di, f] of this.postings.get(t) ?? []) {
        const d = this.docs[di];
        const s = (w * f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.length) / this.avgLen));
        bm25.set(di, (bm25.get(di) ?? 0) + s);
        covered.set(di, (covered.get(di) ?? 0) + w);
      }
    }
    if (bm25.size === 0) return { ...vide, unknownWords: unknown };

    const queryKey = [...new Set(tokens)].sort().join(' ');
    const maxBm25 = Math.max(...bm25.values()) || 1;
    const ranked = [...bm25.keys()]
      .map((di) => {
        let coverage = (covered.get(di) ?? 0) / totalWeight;
        if (this.docs[di].questionKeys.has(queryKey)) coverage = 1; // question identique à une question connue
        return { di, coverage, rank: 0.6 * coverage + (0.4 * (bm25.get(di) ?? 0)) / maxBm25 };
      })
      .sort((a, b) => b.rank - a.rank);

    const best = ranked[0];
    const doc = this.docs[best.di].entry;
    const level: Level =
      best.coverage >= this.opts.seuilEleve ? 'eleve' : best.coverage >= this.opts.seuilMoyen ? 'moyen' : 'faible';

    const suggestions: string[] = [];
    for (const r of ranked.slice(1, 8)) {
      if (suggestions.length >= maxSuggestions) break;
      if (r.coverage < this.opts.seuilMoyen * 0.9) continue;
      const e = this.docs[r.di].entry;
      const label = e.questions?.[0] ?? e.titre ?? '';
      if (label && !suggestions.includes(label)) suggestions.push(label);
    }

    return {
      answer: level === 'faible' ? null : this.buildAnswer(doc, tokens),
      confidence: Math.round(best.coverage * 1000) / 1000,
      level,
      docId: doc.id,
      categorie: doc.categorie,
      titre: doc.titre ?? '',
      source: doc.source ?? '',
      suggestions,
      unknownWords: unknown,
    };
  }

  private buildAnswer(doc: KnowledgeEntry, qtoks: string[]): string {
    if (doc.reponse) return doc.reponse.trim();
    const extrait = this.extract(doc.texte ?? '', qtoks);
    return doc.titre ? `${doc.titre} : ${extrait}` : extrait;
  }

  /** Réponse extractive : garde les phrases qui contiennent le plus de mots de la question. */
  private extract(texte: string, qtoks: string[], maxPhrases = 3, maxChars = 700): string {
    const phrases = texte.split(/(?<=[.!?])\s+|\n+/).map((p) => p.trim()).filter((p) => p.length > 20);
    if (phrases.length === 0) return texte.slice(0, maxChars);
    if (texte.length <= maxChars) return texte.trim();
    const qset = new Set(qtoks);
    const notes = phrases.map((p, i) => {
      const toks = new Set(tokenize(p, true));
      let score = 0;
      for (const t of toks) if (qset.has(t)) score += this.idf(t);
      return { score, i };
    });
    const retenues = [...notes].sort((a, b) => b.score - a.score).slice(0, maxPhrases).sort((a, b) => a.i - b.i);
    const out = retenues.map((r) => phrases[r.i]).join(' ');
    return out.length > maxChars ? out.slice(0, maxChars).trimEnd() + '…' : out;
  }

  /** Texte final envoyé à l'étudiant (avec prudence et suggestions si la confiance est moyenne). */
  formatAnswer(r: SearchResult): string {
    if (!r.answer) return '';
    if (r.level !== 'moyen') return r.answer;
    let out = `D'après les informations dont je dispose : ${r.answer}`;
    if (r.suggestions.length) {
      out += `\n\nSi ce n'est pas ce que vous cherchiez, vous pouvez demander : ` +
        r.suggestions.map((s) => `« ${s} »`).join(' / ');
    }
    return out;
  }
}

export { normalize };
