import { useState, useEffect } from 'react';
import { Header } from './components/Public/Header';
import { DocumentCard } from './components/Public/DocumentCard';
import { ChatbotWidget } from './components/Public/ChatbotWidget';
import type { PublicDocument } from './types/public';
import { publicService, type NewsItem } from './services/publicApi';

export default function PublicApp() {
  const [searchQuery, setSearchQuery] = useState('');
  const [news, setNews] = useState<NewsItem[]>([]);
  const [documents, setDocuments] = useState<PublicDocument[]>([]);
  const [loading, setLoading] = useState(true);

  // Charger les actualités et les documents
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [newsData, docsData] = await Promise.all([
          publicService.getNews(),
          publicService.getDocuments(),
        ]);
        setNews(newsData);
        setDocuments(docsData);
      } catch (error) {
        console.error('Erreur lors du chargement des données publiques:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Déclaration de la fonction de redirection
  const handleAllPublicationsClick = () => {
    window.location.href = '/publications';
  };

  // Redirection vers la page globale des guides au clic
  const handleAllGuidesClick = () => {
    window.location.href = '/guides';
  };

  // Filtrage dynamique sur les vrais documents
  const filteredDocs = documents.filter(
    (doc) =>
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filtrage des actualités
  const filteredNews = news.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownload = (doc: PublicDocument) => {
    if (doc.downloadUrl) {
      window.open(doc.downloadUrl, '_blank');
    } else {
      alert(`Téléchargement du document : ${doc.title}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-gray-800 flex flex-col font-sans">
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-12">
        {/* BANNIÈRE D'ACCUEIL */}
        <section className="bg-gradient-to-r from-[#0f386b] to-[#2563eb] text-white p-8 sm:p-12 rounded-3xl shadow-sm space-y-4">
          <span className="px-3 py-1 bg-white/20 text-white rounded-full text-xs font-extrabold uppercase tracking-wider backdrop-blur-sm">
            Plateforme Étudiante HEL
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Toutes vos ressources et démarches en un seul endroit.
          </h1>
          <p className="text-blue-100 text-sm sm:text-base max-w-2xl leading-relaxed">
            Accédez aux guides officiels, documents de cours, actualités et démarches administratives.
          </p>
        </section>

        {/* GUIDES & FICHES PRATIQUES (BLOC UNIQUE CLIQUABLE) */}
        <section>
          <button
            onClick={handleAllGuidesClick}
            className="w-full text-left bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group flex items-center justify-between cursor-pointer focus:outline-none"
          >
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-[#0f2c59] group-hover:text-blue-600 transition-colors">
                Guides & Fiches Pratiques
              </h2>
              <p className="text-sm text-gray-500">
                Consultez le guide interactif complet et toutes les fiches d'accueil de la haute école.
              </p>
            </div>

            <div className="flex items-center gap-2 text-blue-600 font-extrabold text-sm group-hover:translate-x-1 transition-transform">
              <span>Accéder aux guides</span>
              <span className="text-lg">&rarr;</span>
            </div>
          </button>
        </section>

        {/* ACTUALITÉS */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-[#0f2c59]">Actualités HEL</h2>
            <span className="text-xs font-semibold text-gray-500">
              {filteredNews.length} actualité(s)
            </span>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Chargement des actualités...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNews.map((item) => (
                <a
                  key={item.id}
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col"
                >
                  <img src={item.imageUrl} alt={item.title} className="h-40 w-full object-cover" />
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full uppercase">
                        {item.category}
                      </span>
                      <h3 className="font-bold text-sm text-gray-900 mt-2 line-clamp-2">
                        {item.title}
                      </h3>
                    </div>
                    <span className="text-xs text-blue-600 font-semibold self-end">
                      En savoir plus &rarr;
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>

        {/* ACTUALITÉS & PUBLICATIONS (BLOC UNIQUE CLIQUABLE) */}
        <section className="mt-6">
          <button
            onClick={handleAllPublicationsClick}
            className="w-full text-left bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group flex items-center justify-between cursor-pointer focus:outline-none"
          >
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-[#0f2c59] group-hover:text-blue-600 transition-colors">
                Actualités & Publications HEL
              </h2>
              <p className="text-sm text-gray-500">
                Restez informé des dernières annonces officielles, événements et informations de la vie étudiante.
              </p>
            </div>

            <div className="flex items-center gap-2 text-blue-600 font-extrabold text-sm group-hover:translate-x-1 transition-transform">
              <span>Explorer les publications</span>
              <span className="text-lg">&rarr;</span>
            </div>
          </button>
        </section>



        {/* VRAIS DOCUMENTS UPLOADÉS DEPUIS L'ADMIN */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-[#0f2c59]">Documents Récents</h2>
            <span className="text-xs font-semibold text-gray-500">
              {filteredDocs.length} document(s) disponible(s)
            </span>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Chargement des documents...</p>
          ) : filteredDocs.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-gray-200">
              <p className="text-sm text-gray-500">Aucun document n'a encore été publié par l'administration.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDocs.map((doc) => (
                <DocumentCard key={doc.id} document={doc} onDownload={handleDownload} />
              ))}
            </div>
          )}
        </section>
      </main>

      <ChatbotWidget />
    </div>
  );
}