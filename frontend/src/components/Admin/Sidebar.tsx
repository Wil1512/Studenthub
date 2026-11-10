import React from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../services/supabaseClient'; // Ajustez le chemin vers votre supabaseClient si nécessaire

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Tableau de bord' },
  { id: 'tickets', label: 'Signalements & Tickets' },
  { id: 'contents', label: 'Contenus' },
  { id: 'guides', label: 'Guides' },
  { id: 'documents', label: 'Documents' },
  { id: 'publications', label: 'Publications' },
  { id: 'users', label: 'Utilisateurs' },
  { id: 'ai', label: 'Assistant IA' },
  { id: 'settings', label: 'Paramètres' },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-[#0f386b] text-white flex flex-col justify-between p-6 shrink-0 shadow-lg min-h-screen">
      <div>
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Student HUB</h1>
          <p className="text-xs text-blue-200 mt-0.5 opacity-80">Plateforme étudiante</p>
        </div>

        <nav className="space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === item.id ? 'bg-[#2563eb] text-white shadow-md' : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-sm bg-white/70"></span>
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Bouton de Déconnexion ancré en bas de la Sidebar */}
      <div className="pt-6 border-t border-white/10 mt-6">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-200 hover:bg-red-500/20 hover:text-red-100 transition-all"
        >
          <span className="w-2.5 h-2.5 rounded-sm bg-red-400"></span>
          Se déconnecter
        </button>
      </div>
    </aside>
  );
};