import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';


interface Ticket {
  id: number;
  ticket_number: string;
  student_name: string;
  email: string;
  category: string;
  description: string;
  status: string;
  created_at: string;
}

export function TicketsTab() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchTickets = async () => {
    try {
      const res = await fetch(`${API_URL}/api/tickets`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (err) {
      console.error('Erreur lors du chargement des tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour changer le statut via l'API
  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      const res = await fetch(`${API_URL}/api/tickets/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        // Met à jour localement l'affichage sans recharger toute la page
        setTickets(tickets.map(t => t.id === id ? { ...t, status: newStatus } : t));
      } else {
        alert('Erreur lors de la mise à jour du statut');
      }
    } catch (err) {
      console.error('Erreur réseau:', err);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto font-sans">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-[#0f2c59]">Signalements & Tickets</h2>
          <p className="text-sm text-gray-500">Gérez et suivez l'état des requêtes étudiantes.</p>
        </div>
        <button
          onClick={fetchTickets}
          className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-all"
        >
          🔄 Rafraîchir
        </button>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-2xl text-center text-gray-500">Chargement...</div>
      ) : tickets.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl text-center text-gray-500 border border-gray-100">
          Aucun signalement enregistré.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-gray-600 font-semibold">
                <th className="p-4">N° Ticket</th>
                <th className="p-4">Étudiant</th>
                <th className="p-4">Catégorie</th>
                <th className="p-4">Description</th>
                <th className="p-4">Statut (Modifiable)</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tickets.map((t) => (
                <tr key={t.id} className="hover:bg-blue-50/30 transition-all">
                  <td className="p-4 font-mono font-bold text-blue-600">{t.ticket_number}</td>
                  <td className="p-4">
                    <div className="font-semibold text-gray-900">{t.student_name}</div>
                    <div className="text-xs text-gray-400">{t.email}</div>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                      {t.category}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600 max-w-xs">{t.description}</td>
                  <td className="p-4">
                    {/* Sélecteur dynamique pour changer de statut en un clic */}
                    <select
                      value={t.status}
                      onChange={(e) => handleStatusChange(t.id, e.target.value)}
                      className={`p-2 rounded-xl text-xs font-semibold border focus:ring-2 focus:ring-blue-500 ${
                        t.status === 'Résolu'
                          ? 'bg-green-100 text-green-700 border-green-200'
                          : t.status === 'En cours'
                          ? 'bg-blue-100 text-blue-700 border-blue-200'
                          : 'bg-amber-100 text-amber-700 border-amber-200'
                      }`}
                    >
                      <option value="En attente">En attente</option>
                      <option value="En cours">En cours</option>
                      <option value="Résolu">Résolu</option>
                    </select>
                  </td>
                  <td className="p-4 text-xs text-gray-400">
                    {new Date(t.created_at).toLocaleDateString('fr-FR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
