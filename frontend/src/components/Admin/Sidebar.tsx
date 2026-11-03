import React from 'react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Tableau de bord' },
  { id: 'tickets', label: 'Signalements & Tickets'},
  { id: 'contents', label: 'Contenus' },
  { id: 'guides', label: 'Guides' },
  { id: 'documents', label: 'Documents' },
  { id: 'publications', label: 'Publications' },
  { id: 'users', label: 'Utilisateurs' },
  { id: 'ai', label: 'Assistant IA' },
  { id: 'settings', label: 'Paramètres' },
];

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <aside className="w-64 bg-[#0f386b] text-white flex flex-col justify-between p-6 shrink-0 shadow-lg">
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
    </aside>
  );
};