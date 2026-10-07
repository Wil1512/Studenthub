import React from 'react';
import type { PublicDocument } from '../../types/public';

interface DocumentCardProps {
  document: PublicDocument;
  onDownload?: (doc: PublicDocument) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({ document, onDownload }) => {
  return (
    <div className="bg-white p-5 rounded-2xl border border-blue-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="px-2.5 py-1 text-[11px] font-bold bg-blue-50 text-blue-700 rounded-full border border-blue-100 uppercase tracking-wider">
            {document.category}
          </span>
          <span className="text-[11px] text-gray-400 font-medium">{document.updatedAt}</span>
        </div>
        <h3 className="font-extrabold text-gray-900 text-base line-clamp-1">{document.title}</h3>
        <p className="text-gray-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
          {document.description}
        </p>
      </div>

      <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
        <div className="text-[11px] font-bold text-gray-400">
          {document.fileType || 'PDF'} • {document.fileSize || '1.2 Mo'}
        </div>
        <button
          onClick={() => onDownload?.(document)}
          className="px-3 py-1.5 bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1"
        >
          <span>📥</span> Télécharger
        </button>
      </div>
    </div>
  );
};