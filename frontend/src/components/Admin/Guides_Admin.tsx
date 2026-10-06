import React from 'react';

export const GuidesTab: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-6 pt-2">
      <div>
        <h2 className="text-3xl font-extrabold text-[#0f2c59] tracking-tight">
          Guide public avec sections et QR
        </h2>
        <p className="text-gray-500 text-sm mt-1">
          Le QR donne accès à une URL ; il ne remplace jamais la sécurité.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6 items-start">
        <div className="col-span-7 bg-white p-6 rounded-3xl border border-blue-100 shadow-sm space-y-5">
          <div>
            <span className="inline-block px-3 py-1 bg-[#10b981] text-white font-extrabold text-xs rounded-full uppercase tracking-wider mb-3">
              PUBLIC
            </span>
            <h3 className="text-2xl font-black text-[#0f2c59]">Bienvenue en B1 Info</h3>
            <p className="text-gray-400 text-xs font-semibold mt-1">
              Sections ordonnées + documents + sources.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <div className="p-4 bg-[#f8fafc] border border-blue-50 rounded-2xl hover:bg-blue-50/40 transition-colors">
              <h4 className="font-extrabold text-[#0f2c59] text-sm">1. Avant la rentrée</h4>
              <p className="text-gray-400 text-xs font-medium mt-0.5">Compte, horaires, matériel, accès.</p>
            </div>

            <div className="p-4 bg-[#f8fafc] border border-blue-50 rounded-2xl hover:bg-blue-50/40 transition-colors">
              <h4 className="font-extrabold text-[#0f2c59] text-sm">2. Première semaine</h4>
              <p className="text-gray-400 text-xs font-medium mt-0.5">Où aller, qui contacter, demander de l'aide.</p>
            </div>

            <div className="p-4 bg-[#f8fafc] border border-blue-50 rounded-2xl hover:bg-blue-50/40 transition-colors">
              <h4 className="font-extrabold text-[#0f2c59] text-sm">3. Ressources utiles</h4>
              <p className="text-gray-400 text-xs font-medium mt-0.5">Documents, liens officiels, contacts.</p>
            </div>

            <div className="p-4 bg-[#f8fafc] border border-blue-50 rounded-2xl hover:bg-blue-50/40 transition-colors">
              <h4 className="font-extrabold text-[#0f2c59] text-sm">4. Questions fréquentes</h4>
              <p className="text-gray-400 text-xs font-medium mt-0.5">FAQ reprise par l'assistant IA.</p>
            </div>
          </div>
        </div>

        <div className="col-span-5 bg-white p-6 rounded-3xl border border-blue-100 shadow-sm text-center space-y-6">
          <h3 className="text-xl font-extrabold text-[#0f2c59] text-left">Bloc QR / Partage</h3>

          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="p-4 border-2 border-blue-100 rounded-3xl bg-white shadow-sm inline-block">
              <div className="w-36 h-36 bg-gray-900 rounded-xl p-2 flex flex-wrap gap-1 justify-between items-center">
                <div className="w-10 h-10 bg-white rounded-md border-4 border-gray-900"></div>
                <div className="w-10 h-10 bg-white rounded-md border-4 border-gray-900"></div>
                <div className="w-10 h-10 bg-white rounded-md border-4 border-gray-900"></div>
                <div className="w-8 h-8 bg-white rounded-md"></div>
              </div>
            </div>
            <p className="text-xs text-gray-500 font-medium max-w-xs">
              Scannez pour accéder directement au guide d'accueil sur mobile.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};