import React from 'react';
import type { GuideItem } from '../../services/publicApi';
import { GUIDES_DATA } from '../../data/guidesData';

interface GuideDetailModalProps {
  guide: GuideItem | null;
  onClose: () => void;
}

export const GuideDetailModal: React.FC<GuideDetailModalProps> = ({ guide, onClose }) => {
  if (!guide) return null;

  // Récupération des détails riches via le titre du guide
  const detail = GUIDES_DATA[guide.title];

  // Données de secours si le guide n'est pas trouvé dans GUIDES_DATA
  const content = detail?.content || {
    overview: "Informations pratiques concernant " + guide.title,
    sections: [],
    usefulLinks: []
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* En-tête coloré */}
        <div className={`${guide.color || 'bg-blue-600'} text-white p-6 relative flex-shrink-0`}>
          <button
            onClick={onClose}
            className="absolute top-4 right-4 bg-black/20 hover:bg-black/40 text-white rounded-full w-8 h-8 flex items-center justify-center transition-colors text-lg"
          >
            ✕
          </button>
          <span className="text-xs font-semibold bg-white/20 uppercase tracking-wider px-3 py-1 rounded-full">
            Fiche Pratique
          </span>
          <h2 className="text-2xl font-bold mt-2">{guide.title}</h2>
          <p className="text-white/80 text-sm mt-1">{guide.subtitle}</p>
        </div>

        {/* Contenu de la réponse */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <p className="text-gray-700 font-medium text-base leading-relaxed border-l-4 border-blue-600 pl-4 py-1 bg-blue-50/50 rounded-r-lg">
            {content.overview}
          </p>

          <div className="space-y-5">
            {content.sections.map((section, idx) => (
              <div key={idx} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <h3 className="font-bold text-gray-900 text-md mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  {section.title}
                </h3>
                <ul className="space-y-2 pl-4">
                  {section.items.map((item, itemIdx) => (
                    <li key={itemIdx} className="text-sm text-gray-600 list-disc">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {content.usefulLinks && content.usefulLinks.length > 0 && (
            <div className="pt-2 border-t border-gray-100">
              <h4 className="text-xs font-semibold uppercase text-gray-500 mb-2">Liens utiles</h4>
              <div className="flex flex-wrap gap-2">
                {content.usefulLinks.map((link, linkIdx) => (
                  <a
                    key={linkIdx}
                    href={link.url}
                    className="text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                  >
                    <span>🔗</span> {link.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Pied de la modale */}
        <div className="bg-gray-50 p-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium px-5 py-2 rounded-xl text-sm transition-colors"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
};