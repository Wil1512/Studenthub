// PublicApi.ts
export interface NewsItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  link: string;
}

export interface GuideItem {
  id: string;
  title: string;
  subtitle: string;
  color: string;
  sources: string[];
}

export interface AiResponse {
  answer: string;
  sources: string[];
  refused: boolean;
}

export interface PublicDocument {
  id: string;
  title: string;
  category: string;
  description: string;
  fileType: string;
  fileSize: string;
  updatedAt: string;
  url?: string;
}

const PUBLIC_API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';


export const publicService = {
  // Récupérer les actualités réelles HEL
  async getNews(): Promise<NewsItem[]> {
    try {
      const res = await fetch(`${PUBLIC_API_BASE}/news`);
      if (!res.ok) throw new Error('Erreur API');
      return await res.json();
    } catch {
      return [
        {
          id: '1',
          title: "Besoin d'un coup de pouce pendant tes études ?",
          category: 'Accompagnement',
          imageUrl: '/images/coup_de_pouce.jpg',
          link: 'https://www.hel.be/coup-de-pouce/'
        },
        {
          id: '2',
          title: 'Nos étudiants ont beaucoup de talent !',
          category: 'Vie étudiante',
          imageUrl: '/images/Capture.png',
          link: 'https://www.hel.be/nos-etudiants-ont-du-talent/'
        },
        {
          id: '3',
          title: "SÉANCES D'INFORMATION",
          category: 'Orientation',
          imageUrl: '/images/secance_info_pole.jpg',
          link: 'https://www.hel.be/seances-dinformation/'
        },
        {
          id: '4',
          title: 'Nouveaux certificats organisés à partir de janvier 2026 !',
          category: 'Formation',
          imageUrl: '/images/S2-horaire-adapté-980x615.jpg',
          link: 'https://www.hel.be/nouveaux-certificats-janvier/'
        },
        {
          id: '5',
          title: 'SIEP Bruxelles & SIEP Namur',
          category: 'Salons',
          imageUrl: '/images/siep_bruxelles.jpg',
          link: 'https://www.hel.be/siep-bruxelles-2/'
        },
        {
          id: '6',
          title: 'Nouvelle cafétéria à Hazinelle',
          category: 'Campus',
          imageUrl: '/images/Réfactoire-153-154-Hazinelle-entre-sol.jpg',
          link: 'https://www.hel.be/nouvelle-cafeteria-a-hazinelle/'
        }
      ];
    }
  },

  // Récupérer les guides
  async getGuides(): Promise<GuideItem[]> {
    try {
      const res = await fetch(`${PUBLIC_API_BASE}/guides`);
      if (!res.ok) throw new Error('Erreur API');
      return await res.json();
    } catch {
      return [
        {
          id: 'inscription',
          title: "S'inscrire",
          subtitle: 'Étapes, minerval',
          color: 'bg-blue-600',
          sources: ['https://www.hel.be/inscriptions']
        },
        {
          id: 'finances',
          title: 'Financer',
          subtitle: 'Aides, jobs, bourses',
          color: 'bg-emerald-600',
          sources: ['Service Social HEL', 'Fédération Wallonie-Bruxelles']
        },
        {
          id: 'logement',
          title: 'Se loger',
          subtitle: 'Kots Liège & conseils',
          color: 'bg-amber-500',
          sources: ['Logements HEL / Service Étudiant']
        },
        {
          id: 'vie-etudiante',
          title: 'Vie étudiante',
          subtitle: 'Événements, cercles',
          color: 'bg-purple-600',
          sources: ['Conseil des Étudiants HEL']
        },
        {
          id: 'examens',
          title: 'Examens & Cours',
          subtitle: 'Calendrier, ECTS',
          color: 'bg-[#0f2c59]',
          sources: ['Règlement des Etudes HEL']
        },
        {
          id: 'mobilite',
          title: 'Transports & Aks',
          subtitle: 'TEC, SNCB, Campus',
          color: 'bg-indigo-600',
          sources: ['Info Campus HEL']
        }
      ];
    }
  },

  // Poser une question à l'Assistant IA
  async askAi(question: string): Promise<AiResponse> {
    try {
      const res = await fetch(`${PUBLIC_API_BASE}/ai/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
      });
      return await res.json();
    } catch {
      const q = question.toLowerCase();

      if (q.includes('bourse') || q.includes('aide') || q.includes('financement')) {
        return {
          answer: "Voici les étapes principales :\n1. vérifier les conditions ;\n2. rassembler les documents ;\n3. déposer la demande à temps.",
          sources: ["Guide des aides financières", "Page officielle HEL / service social"],
          refused: false
        };
      }

      return {
        answer: "Désolé, je ne peux pas répondre à cette question. Aucune source autorisée disponible dans la base de données ne permet de vous fournir une réponse vérifiée.",
        sources: [],
        refused: true
      };
    }
  },

  async getDocuments(): Promise<PublicDocument[]> {
    try {
      const res = await fetch('http://localhost:4000/api/documents');
      if (!res.ok) throw new Error('Erreur lors de la récupération des documents');
      return await res.json();
    } catch {
      // Fallback si le serveur backend n'est pas encore démarré
      return [];
    }

  }
};