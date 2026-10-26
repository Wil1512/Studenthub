import type { Content, CreateContentDto, ContentStatus } from '../types/content';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const contentService = {
  // Récupérer tous les contenus
  async getAll(): Promise<Content[]> {
    const response = await fetch(`${API_URL}/admin/contents`);
    if (!response.ok) throw new Error('Erreur lors du chargement des contenus');
    return response.json();
  },

  // Créer un nouveau contenu
  async create(data: CreateContentDto): Promise<Content> {
    const response = await fetch(`${API_URL}/admin/contents`, {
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
  async updateStatus(id: string, status: ContentStatus): Promise<Content> {
    const response = await fetch(`${API_URL}/admin/contents/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error('Erreur lors de la mise à jour du statut');
    return response.json();
  },
};

export const publicationService = {
  // Récupérer les publications enregistrées
  async getSavedPublications(): Promise<Content[]> {
    const response = await fetch(`${API_URL}/admin/publications`);
    if (!response.ok) throw new Error('Erreur lors du chargement des publications');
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