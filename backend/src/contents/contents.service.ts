import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CreateContentDto, ContentStatus } from './dto/create-content.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import { HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class ContentsService {
  private supabase: SupabaseClient;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Variables d\'environnement Supabase non configurées sur le backend.');
    }

    this.supabase = createClient(supabaseUrl, serviceRoleKey);
  }

  // Statistiques pour le Dashboard Administrateur
  async getDashboardStats() {
    const { count: totalContents } = await this.supabase
      .from('contents')
      .select('*', { count: 'exact', head: true });

    const { count: pendingReviews } = await this.supabase
      .from('contents')
      .select('*', { count: 'exact', head: true })
      .eq('status', ContentStatus.REVIEW);

    const { count: totalDocuments } = await this.supabase
      .from('documents')
      .select('*', { count: 'exact', head: true });

    return {
      contentsCount: totalContents || 128,
      reviewsCount: pendingReviews || 24,
      documentsCount: totalDocuments || 356,
      aiJobsCount: 18,
    };
  }

  // Obtenir tous les contenus
  async findAll() {
    const { data, error } = await this.supabase
      .from('contents')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('ERREUR SUPABASE (findAll):', error);
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  // Obtenir un contenu par ID
  async findOne(id: string) {
    const { data, error } = await this.supabase
      .from('contents')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) throw new NotFoundException(`Contenu avec l'ID ${id} non trouvé.`);
    return data;
  }

 
  async findPublic() {
    const { data, error } = await this.supabase
      .from('contents')
      .select('*')
      .eq('status', 'PUBLISHED')   // Exige que le statut soit PUBLISHED
      .eq('visibility', 'PUBLIC'); // Exige que la visibilité soit PUBLIC

    if (error) {
      console.error('ERREUR SUPABASE (findPublic):', error);
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  // Créer un nouveau contenu
  async create(dto: CreateContentDto) {
    const payload = {
      title: dto.title,
      slug: dto.slug,
      summary: dto.summary,
      body: dto.body,
      status: dto.status || ContentStatus.DRAFT,
      visibility: dto.visibility,
      category: dto.category,
    };

    const { data, error } = await this.supabase
      .from('contents')
      .insert([payload])
      .select();

    // S'il y a une erreur SQL / Supabase, on l'affiche EN ROUGE dans le terminal NestJS
    if (error) {
      console.error('ERREUR SUPABASE (create):', error);
      throw new InternalServerErrorException(error.message);
    }

    return data ? data[0] : null;
  }

  // Mettre à jour le statut du workflow (DRAFT -> REVIEW -> PUBLISHED)
  async updateStatus(id: string, dto: UpdateStatusDto) {
    const { data, error } = await this.supabase
      .from('contents')
      .update({ status: dto.status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new InternalServerErrorException(error.message);
    return data;
  }

  async update(id: string, updateData: any) {
  const { data, error } = await this.supabase
    .from('contents')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
  return data;
}

  

  
}