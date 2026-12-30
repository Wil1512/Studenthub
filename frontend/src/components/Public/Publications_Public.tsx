import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';


interface Publication {
  id: number;
  title: string;
  category: string;
  content: string;
  visibility: 'PUBLIC' | 'PRIVATE';
  created_at: string;
}

export function PublicationsPublic() {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Toutes');

  // Récupération des publications depuis l'API NestJS
  const fetchPublications = async () => {
    try {
      const res = await fetch(`${API_URL}/api/contents`);
      if (res.ok) {
        const data: Publication[] = await res.json();
        // Filtre de sécurité Frontend : Seules les publications à la fois PUBLISHED et PUBLIC sont conservées
        const publishedAndPublic = data.filter(
          (item: any) => item.status === 'PUBLISHED' && item.visibility === 'PUBLIC'
        );
        setPublications(publishedAndPublic);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des publications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublications();
  }, []);

  // Extraire les catégories uniques pour les filtres
  const categories = ['Toutes', ...Array.from(new Set(publications.map((p) => p.category)))];

  const filteredPublications = selectedCategory === 'Toutes'
    ? publications
    : publications.filter((p) => p.category === selectedCategory);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 font-sans">
      {/* En-tête de la section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0f2c59]">Actualités & Publications HEL</h1>
        <p className="text-gray-500 mt-1">
          Consultez les dernières annonces, évènements et informations officielles.
        </p>
      </div>

      {/* Filtres par Catégorie */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              selectedCategory === cat
                ? 'bg-[#0f2c59] text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grille d'affichage des cartes */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl text-center text-gray-500 shadow-sm border border-gray-100">
          Chargement des actualités en cours...
        </div>
      ) : filteredPublications.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl text-center text-gray-500 shadow-sm border border-gray-100">
          Aucune publication disponible pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPublications.map((pub) => (
            <article
              key={pub.id}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden"
            >
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-semibold">
                      {pub.category}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(pub.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                    {pub.title}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-4">
                    {pub.content}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400">
                  <span>Publication officielle</span>
                  <span className="font-semibold text-blue-600 hover:underline cursor-pointer">
                    Lire la suite 
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
