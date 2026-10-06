import React, { useState, useEffect } from 'react';
import { contentService } from './services/api';

interface ContentItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  status: 'DRAFT' | 'REVIEW' | 'PUBLISHED';
  visibility: 'PRIVATE' | 'MEMBERS' | 'UNLISTED_QR' | 'PUBLIC';
  category: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function PubliApp() {
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  // Chargement des contenus
  const loadContents = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await contentService.getAll();
      setContents(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur lors du chargement des publications.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContents();
  }, []);

  // Modification rapide du statut d'une publication
  const handleStatusChange = async (id: string, newStatus: 'DRAFT' | 'REVIEW' | 'PUBLISHED') => {
    try {
      await contentService.updateStatus(id, newStatus);
      setContents((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
    } catch (err: unknown) {
      alert("Impossible de mettre à jour le statut de la publication.");
    }
  };

  // Simulation d'une synchronisation multi-canaux
  const handleTriggerSync = (channelName: string) => {
    setSyncStatus(`Synchronisation avec ${channelName} en cours...`);
    setTimeout(() => {
      setSyncStatus(`✅ Synchronisation terminée avec succès pour ${channelName}.`);
      setTimeout(() => setSyncStatus(null), 4000);
    }, 1500);
  };

  // Filtrage des contenus
  const filteredContents = contents.filter((item) => {
    if (filterStatus === 'ALL') return true;
    return item.status === filterStatus;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* EN-TÊTE DE LA SECTION */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold text-[#0f2c59] tracking-tight">
            Gestion des Publications
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            Supervisez la diffusion multi-canaux et l'état de publication de vos contenus.
          </p>
        </div>

        <button
          onClick={loadContents}
          className="px-4 py-2 bg-blue-50 text-[#2563eb] border border-blue-200 rounded-xl text-xs font-bold hover:bg-blue-100 transition-all"
        >
          🔄 Rafraîchir
        </button>
      </div>

      {/* NOTIFICATION DE SYNCHRONISATION */}
      {syncStatus && (
        <div className="p-4 bg-blue-50 border border-blue-200 text-blue-800 rounded-2xl text-sm font-semibold animate-pulse">
          {syncStatus}
        </div>
      )}

      {/* ERREUR EVENTUELLE */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-2xl text-sm font-semibold">
          ⚠️ {error}
        </div>
      )}

      {/* CANAUX DE DIFFUSION EXTERNES */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { name: 'Portail Web Public', icon: '🌐', color: 'bg-blue-50 text-blue-700 border-blue-200' },
          { name: 'Site WordPress', icon: '📝', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
          { name: 'Guides / QR Code', icon: '📱', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
          { name: 'Base Connaissance IA', icon: '🤖', color: 'bg-purple-50 text-purple-700 border-purple-200' },
        ].map((channel) => (
          <div
            key={channel.name}
            className={`p-4 rounded-2xl border ${channel.color} flex flex-col justify-between space-y-3 bg-white shadow-xs`}
          >
            <div className="flex justify-between items-center">
              <span className="text-2xl">{channel.icon}</span>
              <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-extrabold uppercase">
                Actif
              </span>
            </div>
            <div>
              <h4 className="font-bold text-sm text-gray-900">{channel.name}</h4>
              <p className="text-[11px] text-gray-500 mt-0.5">Diffusion en temps réel</p>
            </div>
            <button
              onClick={() => handleTriggerSync(channel.name)}
              className="w-full py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg text-xs font-semibold border border-gray-200 transition-colors"
            >
              Forcer la synchro
            </button>
          </div>
        ))}
      </div>

      {/* TABLEAU DES PUBLICATIONS */}
      <div className="bg-white rounded-2xl border border-blue-100 shadow-sm overflow-hidden">
        {/* BARRE DE FILTRES ET EN-TÊTE */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="font-bold text-gray-900 text-sm">
            Tous les contenus ({filteredContents.length})
          </h3>

          <div className="flex gap-2">
            {['ALL', 'PUBLISHED', 'REVIEW', 'DRAFT'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  filterStatus === status
                    ? 'bg-[#2563eb] text-white shadow-xs'
                    : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
              >
                {status === 'ALL' ? 'Tous' : status}
              </button>
            ))}
          </div>
        </div>

        {/* LISTE OU ÉTAT VIDE / CHARGEMENT */}
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm font-medium">
            Chargement des publications...
          </div>
        ) : filteredContents.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm font-medium">
            Aucun contenu trouvé pour le statut sélectionné.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {filteredContents.map((item) => (
              <div
                key={item.id}
                className="p-4 hover:bg-blue-50/30 transition-colors flex items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-gray-900">{item.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 font-mono">/{item.slug}</p>
                  <p className="text-xs text-gray-600 line-clamp-1">{item.summary}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {/* VISIBILITÉ */}
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                    {item.visibility}
                  </span>

                  {/* CHANGER LE STATUT */}
                  <select
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(
                        item.id,
                        e.target.value as 'DRAFT' | 'REVIEW' | 'PUBLISHED'
                      )
                    }
                    className={`p-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      item.status === 'PUBLISHED'
                        ? 'bg-green-50 text-green-700 border-green-300'
                        : item.status === 'REVIEW'
                        ? 'bg-amber-50 text-amber-700 border-amber-300'
                        : 'bg-gray-100 text-gray-700 border-gray-300'
                    }`}
                  >
                    <option value="DRAFT">DRAFT</option>
                    <option value="REVIEW">REVIEW</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}