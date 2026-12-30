import type { Content, CreateContentDto } from '../types/content';
import type { StatusType, VisibilityType } from '../types/admin';
import { supabase } from './supabaseClient';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const contentService = {
  // Récupérer tous les contenus
  async getAll(): Promise<Content[]> {
    const response = await fetch(`${API_URL}/api/contents`);
    if (!response.ok) throw new Error('Erreur lors du chargement des contenus');
    return response.json();
  },

  

  async updateVisibility(id: string, visibility: VisibilityType): Promise<Content> {
    const response = await fetch(`${API_URL}/api/contents/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visibility }),
    });
    if (!response.ok) throw new Error('Erreur lors de la mise à jour de la visibilité');
    return response.json();
  },

  // Créer un nouveau contenu
  async create(data: CreateContentDto): Promise<Content> {
    const response = await fetch(`${API_URL}/api/contents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const message = Array.isArray(errorBody?.message)
        ? errorBody.message.join(', ')
        : errorBody?.message || 'Erreur lors de la création';
      throw new Error(message);
    }

    return response.json();
  },

  // Mettre à jour le statut
  async updateStatus(id: string, status: StatusType): Promise<Content> {
  const { data: { session } } = await supabase.auth.getSession();
  const response = await fetch(`${API_URL}/api/contents/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.access_token ?? ''}`,
    },
    body: JSON.stringify({ status }),
  });
  
  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Détail exact du backend :', errorBody); 
    throw new Error('Erreur lors de la mise à jour du statut');
  }
  
  return response.json();
  }
};

export const publicationService = {
  // Récupérer les publications enregistrées
  async getSavedPublications(): Promise<Content[]> {
    const response = await fetch(`${API_URL}/api/contents`);
    if (!response.ok) throw new Error('Erreur lors du chargement des publications');
    return response.json();
  },

// Pour la PAGE PUBLIQUE des étudiants : Récupère uniquement les publiés/publics
  async getPublicPublications(): Promise<Content[]> {
    const response = await fetch(`${API_URL}/api/contents/public`); // 👈 Route filtrée
    if (!response.ok) throw new Error('Erreur lors du chargement des publications publiques');
    return response.json();
  },
};

// Ajout du service dédié à l'Assistant IA
export const aiService = {
  async askAssistant(question: string) {
    const response = await fetch(`${API_URL}/api/ai/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      throw new Error(errorBody?.message || "Erreur lors de la communication avec l'assistant");
    }

    return response.json();
  },
};
