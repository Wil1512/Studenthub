import React, { useEffect, useState } from 'react';
import { supabase } from '../../services/supabaseClient';

export interface AdminUserRow {
  id: string;
  full_name: string | null;
  matricule: string | null;
  email: string | null;
}

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAdminUsers() {
      try {
        setLoading(true);
        setError(null);

        const { data, error } = await supabase
          .from('student_profiles')
          .select('id, full_name, matricule, email')
          .order('full_name', { ascending: true });

        if (error) throw error;
        setUsers(data ?? []);
      } catch (err: any) {
        setError(err.message || 'Impossible de charger les utilisateurs.');
      } finally {
        setLoading(false);
      }
    }

    fetchAdminUsers();
  }, []);

  if (loading) {
    return <p className="text-sm text-slate-500 p-4">Chargement des utilisateurs...</p>;
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
        Erreur : {error}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 overflow-x-auto">
      <h2 className="font-bold text-base mb-4">
        Utilisateurs ({users.length})
      </h2>

      {users.length === 0 ? (
        <p className="text-sm text-slate-500">Aucun utilisateur trouvé.</p>
      ) : (
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-4">Nom</th>
              <th className="py-2 pr-4">Matricule</th>
              <th className="py-2">Email</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-slate-100">
                <td className="py-2.5 pr-4 font-medium">{u.full_name || '—'}</td>
                <td className="py-2.5 pr-4">{u.matricule || '—'}</td>
                <td className="py-2.5">{u.email || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};