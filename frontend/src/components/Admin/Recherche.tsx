import React from 'react';
import type { SearchResultItem } from '../../types/admin';

interface SearchBarProps {
  searchQuery: string;
  searchResults: SearchResultItem[];
  isSearchOpen: boolean;
  onSearchChange: (query: string) => void;
  onSelectResult: (item: SearchResultItem) => void;
  setIsSearchOpen: (open: boolean) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  searchQuery,
  searchResults,
  isSearchOpen,
  onSearchChange,
  onSelectResult,
  setIsSearchOpen,
}) => {
  return (
    <div className="relative w-full max-w-md">
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        onFocus={() => searchQuery.trim() && setIsSearchOpen(true)}
        placeholder="Que recherchez-vous aujourd'hui..."
        className="w-full pl-4 pr-10 py-2.5 bg-white border border-gray-300 rounded-full text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
      />
      <span className="absolute right-3 top-2.5 text-gray-400 text-sm">🔍</span>

      {isSearchOpen && (
        <div className="absolute left-0 right-0 top-12 bg-white rounded-2xl shadow-xl border border-blue-100 z-50 overflow-hidden max-h-80 overflow-y-auto">
          {searchResults.length > 0 ? (
            <div className="py-2">
              <div className="px-4 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                Résultats de recherche
              </div>
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  onClick={() => onSelectResult(result)}
                  className="w-full px-4 py-2.5 text-left hover:bg-blue-50 flex items-center justify-between text-sm transition-colors"
                >
                  <span className="font-medium text-gray-800">{result.title}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">
                    {result.category}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center text-xs text-gray-500">
              Aucun résultat trouvé pour "{searchQuery}".
            </div>
          )}
        </div>
      )}
    </div>
  );
};