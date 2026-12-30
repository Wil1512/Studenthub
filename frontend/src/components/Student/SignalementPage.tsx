import React, { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';


export default function SignalementPage() {
  const [form, setForm] = useState({
    student_name: '',
    email: '',
    category: 'Problème technique',
    description: '',
  });

  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/api/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok && data.ticket) {
        setSubmittedTicket(data.ticket.ticket_number);
      } else {
        throw new Error(data.message || "Erreur lors de l'enregistrement");
      }
    } catch (err: any) {
      setError(err.message || 'Impossible d’envoyer le signalement.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmittedTicket(null);
    setForm({
      student_name: '',
      email: '',
      category: 'Problème technique',
      description: '',
    });
  };

  return (
    <div className="min-h-screen bg-[#f4f7fc] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-[#0f2c59] text-center mb-2">
           Signaler un problème
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Un souci avec vos cours, un accès Wi-Fi ou du matériel ? Remplissez ce formulaire.
        </p>

        {submittedTicket ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center space-y-4">
            <div className="text-4xl">✅</div>
            <h2 className="text-xl font-bold text-green-800">Signalement transmis !</h2>
            <p className="text-sm text-gray-600">
              Votre demande a bien été enregistrée. Voici votre numéro de ticket :
            </p>
            <div className="inline-block bg-white px-6 py-3 border border-green-300 rounded-xl text-2xl font-mono font-bold text-blue-600 shadow-sm">
              {submittedTicket}
            </div>
            <p className="text-xs text-gray-500">
              Un e-mail de confirmation à été adressé à <strong>{form.email}</strong>.
            </p>
            <button
              onClick={handleReset}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition-all text-sm"
            >
              Faire un autre signalement
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Nom & Prénom
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Tatebong Wilson"
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                value={form.student_name}
                onChange={(e) => setForm({ ...form, student_name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Adresse Mail Étudiante
              </label>
              <input
                type="email"
                required
                placeholder="Ex: t.wilson@student.hel.be"
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Catégorie
              </label>
              <select
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm bg-white"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Problème technique">Problème technique (PC, Wi-Fi, Imprimante)</option>
                <option value="Cours & Horaires">Question sur un cours / Horaire</option>
                <option value="Administratif">Demande Administrative</option>
                <option value="Autre">Autre demande</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Description du problème
              </label>
              <textarea
                required
                rows={4}
                placeholder="Décrivez votre problème en quelques phrases..."
                className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0f2c59] hover:bg-blue-900 text-white font-bold py-3 rounded-xl transition-all text-sm shadow-md"
            >
              {loading ? 'Envoi en cours...' : 'Envoyer le signalement'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
