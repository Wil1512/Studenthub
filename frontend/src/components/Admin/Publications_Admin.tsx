import React, { useState, useEffect } from 'react';
import { contentService } from '../../services/api';
import { publicationService } from '../../services/api';
import type { StatusType, VisibilityType } from '../../types/admin';

export const PublicationsTab: React.FC = () => {
  const [contentsList, setContentsList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchContents = async () => {
    try {
      setLoading(true);

      const data = await publicationService.getSavedPublications();
      setContentsList(data);
    } catch (err) {
      console.error('Erreur chargement publications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContents();
  }, []);

  const handleStatusChange = async (id: string, newStatus: StatusType) => {
    try {
      setUpdatingId(id);
      await contentService.updateStatus(id, newStatus);
      setContentsList((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
    } catch (err) {
      console.error('Erreur lors de la mise à jour du statut:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleVisibilityToggle = async (item: any) => {
    const newVisibility: VisibilityType = item.visibility === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC';
    try {
      setUpdatingId(item.id);

      // Appel sécurisé si updateVisibility ou update existe côté API
      const api = contentService as any;
      if (typeof api.updateVisibility === 'function') {
        await api.updateVisibility(item.id, newVisibility);
      } else if (typeof api.update === 'function') {
        await api.update(item.id, { visibility: newVisibility });
      }

      setContentsList((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, visibility: newVisibility } : c))
      );
    } catch (err) {
      console.error('Erreur lors de la mise à jour de la visibilité:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-[#0f2c59]">Gestion des Publications</h2>
          <p className="text-sm text-gray-500 mt-1">
            Visualisez et gérez le statut de publication ainsi que la visibilité de vos contenus enregistrés en BDD.
          </p>
        </div>
        <button
          onClick={fetchContents}
          className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold text-xs rounded-xl transition-all flex items-center gap-2"
        >
          🔄 Actualiser les données
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-gray-500">Chargement des données...</div>
        ) : contentsList.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">
            Aucun contenu disponible pour le moment.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-700 border-collapse">
              <thead>
                <tr className="border-b border-gray-200 text-xs text-gray-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Titre</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Catégorie</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4">Visibilité</th>
                  <th className="py-3 px-4 text-right">Changer de Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {contentsList.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-4 font-bold text-gray-900">{item.title}</td>
                    <td className="py-4 px-4 text-xs text-gray-500 font-mono">{item.slug}</td>
                    <td className="py-4 px-4 text-xs font-medium">
                      <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md">
                        {item.category || 'Général'}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2.5 py-1 text-xs font-extrabold rounded-full ${item.status === 'PUBLISHED'
                            ? 'bg-green-100 text-green-700'
                            : item.status === 'REVIEW'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => handleVisibilityToggle(item)}
                        disabled={updatingId === item.id}
                        className={`px-2.5 py-1 text-xs font-bold rounded-full transition-all ${item.visibility === 'PUBLIC'
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                          }`}
                      >
                        {item.visibility === 'PUBLIC' ? '🌐 PUBLIC' : '🔒 PRIVATE'}
                      </button>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value as StatusType)}
                        disabled={updatingId === item.id}
                        className="p-1.5 border border-gray-300 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-500 bg-white shadow-sm cursor-pointer"
                      >
                        <option value="DRAFT">DRAFT</option>
                        <option value="REVIEW">REVIEW</option>
                        <option value="PUBLISHED">PUBLISHED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};