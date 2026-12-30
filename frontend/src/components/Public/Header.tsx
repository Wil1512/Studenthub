import React from 'react';
import { Link } from 'react-router-dom';

interface HeaderProps {
  onSearchChange?: (query: string) => void;
  searchQuery?: string;
}

export const Header: React.FC<HeaderProps> = ({ onSearchChange, searchQuery = '' }) => {
  return (
    <header className="bg-[#0f386b] text-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <span>Student HUB</span>
          </Link>
          <span className="hidden md:inline-block text-xs bg-blue-500/30 text-blue-200 px-2.5 py-1 rounded-full font-semibold border border-blue-400/20">
            Espace Étudiant
          </span>
        </div>

        {onSearchChange && (
          <div className="flex-1 max-w-md mx-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Rechercher un document, cours, aide..."
                className="w-full pl-10 pr-4 py-2 bg-white/10 text-white placeholder-blue-200 border border-blue-400/30 rounded-xl text-sm focus:outline-none focus:bg-white focus:text-gray-900 focus:placeholder-gray-400 transition-all"
              />
              <span className="absolute left-3.5 top-2.5 text-blue-200 text-sm"></span>
            </div>
          </div>
        )}

        <nav className="flex items-center gap-4 text-sm font-semibold">
          <Link
            to="http://localhost/hel-hub/"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            Acceuil
          </Link>
          <Link to="/signalement" className="hover:text-blue-200 transition-colors">
            Signaler un problème
          </Link>
          <Link
            to="/StudentAuth"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            Espace Comptes
          </Link>
        </nav>
      </div>
    </header>
  );
};