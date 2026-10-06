import React from 'react';
import type { ContentFormData, StatusType, VisibilityType } from '../../types/admin';

interface ContentFormTabProps {
  formData: ContentFormData;
  setFormData: React.Dispatch<React.SetStateAction<ContentFormData>>;
  errors: Record<string, string>;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  successMessage: string;
  onSubmit: (e: React.SyntheticEvent, targetStatus?: StatusType) => void;
}

export const ContentFormTab: React.FC<ContentFormTabProps> = ({
  formData,
  setFormData,
  errors,
  setErrors,
  successMessage,
  onSubmit,
}) => {
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const generatedSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');

    setFormData((prev) => ({ ...prev, title, slug: generatedSlug }));
    if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-extrabold text-[#0f2c59] tracking-tight">Créer / Modifier un contenu</h2>
        <p className="text-gray-500 text-sm mt-1">Workflow Complet : Brouillon, Relecture, Publication et Visibilité</p>
      </div>

      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm font-semibold">
          ✅ {successMessage}
        </div>
      )}

      <div className="grid grid-cols-12 gap-6 items-start">
        <form onSubmit={(e) => onSubmit(e)} className="col-span-8 bg-white p-6 rounded-2xl border border-blue-100 shadow-sm space-y-5">
          <div>
            <label className="block text-xs font-bold text-gray-900 mb-1">Titre *</label>
            <input
              type="text"
              value={formData.title}
              onChange={handleTitleChange}
              className={`w-full p-2.5 border rounded-xl text-sm bg-gray-50/50 ${errors.title ? 'border-red-500' : 'border-blue-100'}`}
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-900 mb-1">Slug *</label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, slug: e.target.value }));
                if (errors.slug) setErrors((prev) => ({ ...prev, slug: '' }));
              }}
              className={`w-full p-2.5 border rounded-xl text-sm font-mono bg-gray-50/50 ${errors.slug ? 'border-red-500' : 'border-blue-100'}`}
            />
            {errors.slug && <p className="text-red-500 text-xs mt-1">{errors.slug}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-900 mb-1">Résumé *</label>
            <textarea
              rows={2}
              value={formData.summary}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, summary: e.target.value }));
                if (errors.summary) setErrors((prev) => ({ ...prev, summary: '' }));
              }}
              className={`w-full p-2.5 border rounded-xl text-sm bg-gray-50/50 ${errors.summary ? 'border-red-500' : 'border-blue-100'}`}
            />
            {errors.summary && <p className="text-red-500 text-xs mt-1">{errors.summary}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-900 mb-1">Corps du contenu *</label>
            <textarea
              rows={5}
              value={formData.body}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, body: e.target.value }));
                if (errors.body) setErrors((prev) => ({ ...prev, body: '' }));
              }}
              className={`w-full p-3 border rounded-xl text-sm bg-gray-50/50 ${errors.body ? 'border-red-500' : 'border-blue-100'}`}
            />
            {errors.body && <p className="text-red-500 text-xs mt-1">{errors.body}</p>}
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">Statut Éditorial</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value as StatusType }))}
                className="w-full p-2 border border-blue-100 rounded-xl text-xs font-bold text-amber-600 bg-white"
              >
                <option value="DRAFT">DRAFT</option>
                <option value="REVIEW">REVIEW</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">Visibilité</label>
              <select
                value={formData.visibility}
                onChange={(e) => setFormData((prev) => ({ ...prev, visibility: e.target.value as VisibilityType }))}
                className="w-full p-2 border border-blue-100 rounded-xl text-xs font-bold text-purple-600 bg-white"
              >
                <option value="PRIVATE">PRIVATE</option>
                <option value="MEMBERS">MEMBERS</option>
                <option value="UNLISTED_QR">UNLISTED_QR</option>
                <option value="PUBLIC">PUBLIC</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">Catégorie</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full p-2 border border-blue-100 rounded-xl text-xs font-semibold text-blue-600 bg-white"
              />
            </div>
          </div>

          <div className="pt-3 flex gap-2">
            <button type="button" onClick={(e) => onSubmit(e, 'DRAFT')} className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-xs">
              Sauvegarder DRAFT
            </button>
            <button type="button" onClick={(e) => onSubmit(e, 'REVIEW')} className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs">
              Envoyer en REVIEW
            </button>
            <button type="button" onClick={(e) => onSubmit(e, 'PUBLISHED')} className="flex-1 py-2.5 bg-[#2563eb] hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md">
              Valider & PUBLISHED
            </button>
          </div>
        </form>

        <div className="col-span-4 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-sm">
            <h4 className="font-bold text-xs text-gray-900 mb-2">Flux de validation</h4>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500">
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700">DRAFT</span>
              <span>→</span>
              <span className="text-gray-400">REVIEW</span>
              <span>→</span>
              <span className="text-gray-400">PUBLISHED</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-sm space-y-2">
            <h4 className="font-bold text-xs text-gray-900">Canaux de diffusion</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="flex items-center gap-1.5 font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={formData.channels.publicWeb}
                  onChange={(e) => setFormData((prev) => ({ ...prev, channels: { ...prev.channels, publicWeb: e.target.checked } }))}
                  className="rounded text-blue-600"
                />
                Public Web
              </label>
              <label className="flex items-center gap-1.5 font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={formData.channels.wordPress}
                  onChange={(e) => setFormData((prev) => ({ ...prev, channels: { ...prev.channels, wordPress: e.target.checked } }))}
                  className="rounded text-blue-600"
                />
                WordPress
              </label>
              <label className="flex items-center gap-1.5 font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={formData.channels.guideQr}
                  onChange={(e) => setFormData((prev) => ({ ...prev, channels: { ...prev.channels, guideQr: e.target.checked } }))}
                  className="rounded text-blue-600"
                />
                Guide / QR
              </label>
              <label className="flex items-center gap-1.5 font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={formData.channels.ai}
                  onChange={(e) => setFormData((prev) => ({ ...prev, channels: { ...prev.channels, ai: e.target.checked } }))}
                  className="rounded text-blue-600"
                />
                Assistant IA
              </label>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-sm">
            <h4 className="font-bold text-xs text-gray-900 mb-2">Aperçu direct</h4>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
              <div className="text-xs font-bold text-blue-800">{formData.title || '(Titre du contenu)'}</div>
              <div className="text-[11px] text-gray-500 mt-1 line-clamp-2">{formData.summary || 'Résumé visible sur les différents canaux.'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};