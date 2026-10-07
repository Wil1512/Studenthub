import React, { useRef } from 'react';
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
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setDocUploadState((prev) => ({
        ...prev,
        fileName: file.name,
      }));
    }
  };

  const handleReset = () => {
    setDocUploadState((prev) => ({
      ...prev,
      fileName: '',
      url: '',
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isSubmitDisabled =
    docUploadState.mode === 'upload'
      ? !docUploadState.fileName.trim()
      : !docUploadState.url.trim();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-extrabold text-[#0f2c59]">Gestion des Documents</h2>

      <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm space-y-5">
        {/* Choix du mode */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => setDocUploadState((prev) => ({ ...prev, mode: 'upload' }))}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              docUploadState.mode === 'upload'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Téléverser Fichier
          </button>
          <button
            type="button"
            onClick={() => setDocUploadState((prev) => ({ ...prev, mode: 'url' }))}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
              docUploadState.mode === 'url'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Lien externe (URL)
          </button>
        </div>

        {/* Mode Fichier Local */}
        {docUploadState.mode === 'upload' ? (
          <div className="space-y-3">
            <label className="block text-xs font-bold text-gray-700">
              Sélectionnez un fichier
            </label>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Nom du fichier retenu
              </label>
              <input
                type="text"
                placeholder="Ex: cours_maths_2026.pdf"
                value={docUploadState.fileName}
                onChange={(e) =>
                  setDocUploadState((prev) => ({ ...prev, fileName: e.target.value }))
                }
                className="w-full p-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        ) : (
          /* Mode Lien Web */
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              URL du document
            </label>
            <input
              type="url"
              placeholder="https://exemple.com/document.pdf"
              value={docUploadState.url}
              onChange={(e) =>
                setDocUploadState((prev) => ({ ...prev, url: e.target.value }))
              }
              className="w-full p-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onAddDocument}
            disabled={isSubmitDisabled}
            className={`px-5 py-2.5 text-xs font-bold rounded-xl transition-colors ${
              isSubmitDisabled
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-[#2563eb] text-white hover:bg-blue-700'
            }`}
          >
            Enregistrer le document
          </button>

          {(docUploadState.fileName || docUploadState.url) && (
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-bold rounded-xl transition-colors"
            >
              Annuler
            </button>
          )}
        </div>
      </div>
    </div>
  );
};