import { Injectable, Logger } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { KnowledgeEngine } from './knowledge/knowledge-engine.js';
import type { KnowledgeEntry, SearchResult } from './knowledge/knowledge.types.js';
import { HEL_BASE } from './knowledge/hel-base.data.js';
import { CONVERSATION_BASE, STUDENTHUB_BASE } from './knowledge/studenthub.data.js';

const TTL_MS = Number(process.env.KNOWLEDGE_TTL_MS ?? 5 * 60 * 1000);
/** Nom de la table qui contient les pages HEL découpées (remplie par ingest.py) : à adapter si besoin. */
const HEL_TABLE = process.env.HEL_DOCUMENTS_TABLE ?? 'hel_documents';

const STATIC_ENTRIES: KnowledgeEntry[] = [...CONVERSATION_BASE, ...HEL_BASE, ...STUDENTHUB_BASE];

/** Enlève le HTML / markdown pour ne garder que du texte lisible. */
function cleanText(value: unknown): string {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_`>]+/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

@Injectable()
export class LocalSearchService {
  private readonly logger = new Logger(LocalSearchService.name);
  private readonly supabase: SupabaseClient | null;
  private engine = new KnowledgeEngine(STATIC_ENTRIES);
  private loadedAt = 0;
  private loading: Promise<void> | null = null;

  constructor() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    this.supabase = url && key ? createClient(url, key) : null;
    this.logger.log(`Moteur local prêt avec ${this.engine.size} fiches intégrées.`);
  }

  async search(question: string): Promise<SearchResult> {
    await this.ensureFresh();
    return this.engine.search(question);
  }

  format(result: SearchResult): string {
    return this.engine.formatAnswer(result);
  }

  /** Premier appel : on attend le chargement. Ensuite : rafraîchissement discret toutes les 5 minutes. */
  private async ensureFresh(): Promise<void> {
    if (!this.supabase) return;
    if (!this.loadedAt) return this.refresh();
    if (Date.now() - this.loadedAt > TTL_MS) void this.refresh();
  }

  private refresh(): Promise<void> {
    if (!this.loading) {
      this.loading = this.loadFromSupabase().finally(() => {
        this.loadedAt = Date.now();
        this.loading = null;
      });
    }
    return this.loading;
  }

  private async loadFromSupabase(): Promise<void> {
    if (!this.supabase) return;
    const dynamic: KnowledgeEntry[] = [];

    // 1) Contenus publiés et publics (guides, publications...)
    const contents = await this.supabase
      .from('contents')
      .select('id,title,slug,summary,body,category')
      .eq('status', 'PUBLISHED')
      .eq('visibility', 'PUBLIC');
    if (contents.error) this.logger.warn(`contents : ${contents.error.message}`);
    for (const c of contents.data ?? []) {
      dynamic.push({
        id: `content-${c.id}`,
        categorie: 'contenu',
        titre: c.title,
        questions: [c.title],
        mots_cles: [c.category, ...String(c.slug ?? '').split('-')].filter(Boolean),
        texte: cleanText(`${c.summary}. ${c.body}`),
        source: c.title,
      });
    }

    // 2) Pages du site HEL déjà découpées par ingest.py (le texte suffit, pas besoin des embeddings)
    const pages = await this.supabase.from(HEL_TABLE).select('content,source_url').range(0, 4999);
    if (pages.error) this.logger.warn(`${HEL_TABLE} : ${pages.error.message}`);
    (pages.data ?? []).forEach((p: { content?: string; source_url?: string }, i: number) => {
      const texte = cleanText(p.content);
      if (texte.length < 40) return;
      dynamic.push({
        id: `hel-page-${i}`,
        categorie: 'site_hel',
        titre: '',
        texte,
        source: p.source_url ?? 'Site officiel HEL',
      });
    });

    this.engine = new KnowledgeEngine([...STATIC_ENTRIES, ...dynamic]);
    this.logger.log(`Base de connaissances rechargée : ${this.engine.size} fiches (${dynamic.length} venant de Supabase).`);
  }

  /** Mémorise les questions sans réponse : c'est la liste de ce qu'il faut ajouter à la base. */
  async logUnanswered(question: string, r: SearchResult): Promise<void> {
    this.logger.warn(`Question sans réponse locale : "${question}" (confiance ${r.confidence}, fiche proche ${r.docId || '-'})`);
    if (!this.supabase) return;
    try {
      await this.supabase.from('ai_unanswered_questions').insert({
        question, level: r.level, confidence: r.confidence, nearest_doc: r.docId,
      });
    } catch {
      /* la table est facultative : on ignore l'erreur */
    }
  }
}
