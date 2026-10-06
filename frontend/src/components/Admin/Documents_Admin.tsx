import React from 'react';
import type { DocUploadState } from '../../types/admin';

interface DocumentsTabProps {
  docUploadState: DocUploadState;
  setDocUploadState: React.Dispatch<React.SetStateAction<DocUploadState>>;
  onAddDocument: () => void;
}

export const DocumentsTab: React.FC<DocumentsTabProps> = ({
  docUploadState,
  setDocUploadState,
  onAddDocument,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-extrabold text-[#0f2c59]">Gestion des Documents</h2>
      <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm space-y-4">
        <div className="flex gap-4">
          <button
            onClick={() => setDocUploadState((prev) => ({ ...prev, mode: 'upload' }))}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              docUploadState.mode === 'upload' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            Téléverser Fichier
          </button>
          <button
            onClick={() => setDocUploadState((prev) => ({ ...prev, mode: 'url' }))}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              docUploadState.mode === 'url' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            Lien externe (URL)
          </button>
        </div>

        {docUploadState.mode === 'upload' ? (
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Nom du fichier</label>
            <input
              type="text"
              placeholder="Ex: cours_maths_2026.pdf"
              value={docUploadState.fileName}
              onChange={(e) => setDocUploadState((prev) => ({ ...prev, fileName: e.target.value }))}
              className="w-full p-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">URL du document</label>
            <input
              type="text"
              placeholder="https://..."
              value={docUploadState.url}
              onChange={(e) => setDocUploadState((prev) => ({ ...prev, url: e.target.value }))}
              className="w-full p-2.5 border border-gray-300 rounded-xl text-sm"
            />
          </div>
        )}

        <button
          onClick={onAddDocument}
          className="px-5 py-2.5 bg-[#2563eb] text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-colors"
        >
          Enregistrer le document
        </button>
      </div>
    </div>
  );
};