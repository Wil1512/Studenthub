import { useState, useEffect } from 'react';
import { Header } from './components/Public/Header';
import { ChatbotWidget } from './components/Public/ChatbotWidget';
import { GuideDetailModal } from './components/Public/GuideDetailModal';
import { publicService, type GuideItem } from './services/publicApi';

export default function GuidesView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [guides, setGuides] = useState<GuideItem[]>([]);
  const [selectedGuide, setSelectedGuide] = useState<GuideItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicService.getGuides().then((data) => {
      setGuides(data);
      setLoading(false);
    });
  }, []);

  const filteredGuides = guides.filter(
    (g) =>
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-gray-800 flex flex-col font-sans">
      <Header searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* EN-TÊTE : S'adapte en colonne sur mobile, en ligne sur PC */}
        <div className="border-b border-gray-200 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f2c59]">
              Guides & Fiches Pratiques
            </h1>
            <p className="text-gray-600 text-xs sm:text-sm mt-1">
              Retrouvez toutes les démarches, aides et informations utiles pour votre scolarité.
            </p>
          </div>
          <a
            href="/"
            className="self-start sm:self-auto text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold px-3 py-2 rounded-xl transition-colors"
          >
            &larr; Retour à l'accueil
          </a>
        </div>

        {/* GRILLE ADAPTATIVE : 
            - 1 colonne sur smartphone (< 640px)
            - 2 colonnes sur tablette (>= 640px)
            - 3 colonnes sur PC portable (>= 768px)
            - 4 colonnes sur grand écran PC (>= 1024px)
        */}
        {loading ? (
          <p className="text-sm text-gray-500 text-center py-8">Chargement des guides...</p>
        ) : filteredGuides.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">Aucun guide ne correspond à votre recherche.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredGuides.map((guide) => (
              <div
                key={guide.id}
                onClick={() => setSelectedGuide(guide)}
                className={`${guide.color || 'bg-blue-600'} text-white p-5 sm:p-6 rounded-2xl shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer flex flex-col justify-between h-40 sm:h-44`}
              >
                <div>
                  <h3 className="font-extrabold text-lg sm:text-xl leading-tight line-clamp-2">
                    {guide.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-white/80 mt-1.5 line-clamp-2">
                    {guide.subtitle}
                  </p>
                </div>
                <span className="text-[11px] font-bold bg-black/20 px-2.5 py-1 rounded-md w-max">
                  {(guide.sources?.length ?? 1)} source(s)
                </span>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* POP-UP DE DÉTAIL DU GUIDE */}
      <GuideDetailModal guide={selectedGuide} onClose={() => setSelectedGuide(null)} />
      
      {/* BOT CHATBOT */}
      <ChatbotWidget />
    </div>
  );
}