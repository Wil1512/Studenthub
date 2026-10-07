import React from 'react';

export const GuidesTab: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-6 pt-2">
      <div>
        <h2 className="text-3xl font-extrabold text-[#0f2c59] tracking-tight">
          Guide public d'accueil
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Aperçu de la présentation et des informations d'orientation pour les étudiants.
        </p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-blue-100 shadow-sm space-y-6">
        {/* EN-TÊTE DU GUIDE */}
        <div className="space-y-2 border-b border-gray-100 pb-5">
          <span className="inline-block px-3 py-1 bg-[#10b981] text-white font-extrabold text-xs rounded-full uppercase tracking-wider">
            PUBLIC
          </span>
          <h3 className="text-3xl font-black text-[#0f2c59]">Bienvenue en B1 Info</h3>
        </div>

        {/* DESCRIPTION STRUCTURÉE DE LA PAGE DU GUIDE */}
        <div className="space-y-4 text-gray-600 text-sm leading-relaxed">
          <p>
            Ce guide interactif regroupe l'ensemble des informations et ressources indispensables pour accompagner efficacement les étudiants de première année en Informatique dès leur arrivée.
          </p>

          <div className="bg-[#f8fafc] border border-blue-50 p-5 rounded-2xl space-y-3">
            <h4 className="font-extrabold text-[#0f2c59] text-base">
              Contenu et accompagnement proposé :
            </h4>
            <ul className="space-y-2 text-xs text-gray-600 list-disc list-inside font-medium">
              <li><strong className="text-gray-800">Démarches préalables :</strong> Configuration des comptes, consultation des horaires, matériel requis et accès aux campus.</li>
              <li><strong className="text-gray-800">Intégration initiale :</strong> Repères géographiques, personnes-ressources et points de contact pour la première semaine.</li>
              <li><strong className="text-gray-800">Ressources officielles :</strong> Documents de référence, liens institutionnels et annuaire des services.</li>
              <li><strong className="text-gray-800">Foire aux questions :</strong> Support interactif et Questions régulièrement posées</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};