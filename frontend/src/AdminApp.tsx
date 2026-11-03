import React, { useState, useEffect } from 'react';
import { contentService } from './services/api';
import type { SearchResultItem, StatusType, ContentFormData, Stats, DocUploadState } from './types/admin';
import { Sidebar } from './components/Admin/Sidebar';
import { SearchBar } from './components/Admin/Recherche';
import { RealtimeChart } from './components/Admin/Chart_temp_r';
import { ContentFormTab } from './components/Admin/ContentForm';
import { GuidesTab } from './components/Admin/Guides_Admin';
import { DocumentsTab } from './components/Admin/Documents_Admin';
import { QRCodeGenerator } from './components/Admin/QRCodeGenerator';
import { PublicationsTab } from './components/Admin/Publications_Admin';
import { TicketsTab } from './components/Admin/Tickets_Admin';

const ADMIN_SEARCH_DATABASE: SearchResultItem[] = [
  { id: 'nav-1', title: 'Tableau de bord', category: 'Navigation', type: 'navigation', tabTarget: 'dashboard' },
  { id: 'nav-2', title: 'Créer / Modifier Contenu', category: 'Navigation', type: 'navigation', tabTarget: 'contents' },
  { id: 'nav-3', title: 'Gestion des Documents', category: 'Navigation', type: 'navigation', tabTarget: 'documents' },
  { id: 'nav-4', title: 'Assistant IA', category: 'Navigation', type: 'navigation', tabTarget: 'ai' },
  { id: 'nav-5', title: 'Paramètres du système', category: 'Navigation', type: 'navigation', tabTarget: 'settings' },
  { id: 'doc-1', title: 'Guide_aides_financieres_2026.pdf', category: 'Document', type: 'document', tabTarget: 'documents' },
  { id: 'usr-1', title: 'Sophie Martin (Relectrice)', category: 'Utilisateur', type: 'user', tabTarget: 'users' },
];

export default function AdminApp() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [stats, setStats] = useState<Stats>({
    contentsCount: 0,
    reviewersCount: 0,
    documentsCount: 0,
    aiJobsCount: 18,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Le champ visibility est déjà centralisé et géré ici dans le state du formulaire
  const [formData, setFormData] = useState<ContentFormData>({
    id: '',
    title: '',
    slug: '',
    summary: '',
    body: '',
    status: 'DRAFT',
    visibility: 'PRIVATE', // Valeur par défaut
    category: 'Aides',
    channels: {
      publicWeb: true,
      wordPress: false,
      ai: true,
      guideQr: false,
    },
  });

  const [docUploadState, setDocUploadState] = useState<DocUploadState>({
    mode: 'upload',
    url: '',
    fileName: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [chartData, setChartData] = useState<number[]>([30, 45, 40, 55, 60, 75, 85]);

  useEffect(() => {
    const fetchRealtimeData = async () => {
      try {
        const contents = await contentService.getAll();
        const storedReviewers = localStorage.getItem('sh_reviewers_count');
        const storedDocs = localStorage.getItem('sh_docs_count');

        setStats((prev) => ({
          ...prev,
          contentsCount: contents.length,
          reviewersCount: storedReviewers ? parseInt(storedReviewers, 10) : prev.reviewersCount,
          documentsCount: storedDocs ? parseInt(storedDocs, 10) : prev.documentsCount,
        }));
      } catch (err) {
        console.error('Erreur de synchronisation:', err);
      }
    };

    fetchRealtimeData();
    const interval = setInterval(fetchRealtimeData, 3000);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'sh_docs_count' && e.newValue) {
        setStats((prev) => ({ ...prev, documentsCount: parseInt(e.newValue || '0', 10) }));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const chartInterval = setInterval(() => {
      setChartData((prev) => {
        const nextVal = Math.min(100, Math.max(20, prev[prev.length - 1] + (Math.random() * 20 - 10)));
        return [...prev.slice(1), Math.round(nextVal)];
      });
    }, 3000);

    return () => clearInterval(chartInterval);
  }, []);

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length === 0) {
      setSearchResults([]);
      setIsSearchOpen(false);
      return;
    }

    const filtered = ADMIN_SEARCH_DATABASE.filter(
      (item) =>
        item.title.toLowerCase().includes(query.toLowerCase()) ||
        item.category.toLowerCase().includes(query.toLowerCase())
    );

    setSearchResults(filtered);
    setIsSearchOpen(true);
  };

  const handleSelectSearchResult = (item: SearchResultItem) => {
    if (item.tabTarget) setActiveTab(item.tabTarget);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim() || formData.title.length < 5) {
      newErrors.title = 'Le titre est obligatoire (minimum 5 caractères).';
    }
    if (!formData.slug.trim() || !/^[a-z0-9-]+$/.test(formData.slug)) {
      newErrors.slug = 'Le slug doit contenir uniquement des minuscules et des tirets.';
    }
    if (!formData.summary.trim()) newErrors.summary = 'Le résumé est obligatoire.';
    if (!formData.body.trim()) newErrors.body = 'Le corps du contenu est obligatoire.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.SyntheticEvent, targetStatus?: StatusType) => {
    e.preventDefault();
    setSuccessMessage('');

    if (!validateForm()) return;

    const statusToApply = targetStatus || formData.status;

    try {
      if (formData.id) {
        await contentService.updateStatus(formData.id, statusToApply);
        setFormData((prev) => ({ ...prev, status: statusToApply }));
        setSuccessMessage(`Statut mis à jour : ${statusToApply}`);
      } else {
        const created = await contentService.create({
          title: formData.title,
          slug: formData.slug,
          summary: formData.summary,
          body: formData.body,
          category: formData.category,
          status: statusToApply,
          visibility: formData.visibility,
        });
        setFormData((prev) => ({ ...prev, id: created.id, status: statusToApply }));
        setSuccessMessage(`Enregistré sous le statut : ${statusToApply}`);
      }

      const contents = await contentService.getAll();
      setStats((prev) => ({ ...prev, contentsCount: contents.length }));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.';
      setErrors({ global: message });
    }
  };

  const handleAddDocument = () => {
    if (docUploadState.fileName || docUploadState.url) {
      const newDocsCount = stats.documentsCount + 1;
      localStorage.setItem('sh_docs_count', newDocsCount.toString());
      setStats((prev) => ({ ...prev, documentsCount: newDocsCount }));
      setDocUploadState({ mode: 'upload', url: '', fileName: '' });
      setSuccessMessage('Document ajouté à la base de données.');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f4f7fc] font-sans text-gray-800">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 p-8 overflow-y-auto">
        {/* TAB 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 max-w-6xl mx-auto">
            <SearchBar
              searchQuery={searchQuery}
              searchResults={searchResults}
              isSearchOpen={isSearchOpen}
              onSearchChange={handleSearchChange}
              onSelectResult={handleSelectSearchResult}
              setIsSearchOpen={setIsSearchOpen}
            />

            <div>
              <h2 className="text-3xl font-extrabold text-[#0f2c59]">Bonjour !</h2>
              <p className="text-gray-500 text-sm mt-1">Bienvenue sur l'espace d'administration Student HUB.</p>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-blue-50 shadow-sm">
                <div className="text-3xl font-extrabold text-gray-900">{stats.contentsCount}</div>
                <div className="text-xs font-semibold text-[#2563eb] mt-1 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                  Contenus en temps réel
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-blue-50 shadow-sm">
                <div className="text-3xl font-extrabold text-gray-900">{stats.reviewersCount}</div>
                <div className="text-xs font-semibold text-[#f59e0b] mt-1 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  Personnes ayant relu
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-blue-50 shadow-sm">
                <div className="text-3xl font-extrabold text-gray-900">{stats.documentsCount}</div>
                <div className="text-xs font-semibold text-[#10b981] mt-1 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  Cours / Docs en base
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-blue-50 shadow-sm">
                <div className="text-3xl font-extrabold text-gray-900">{stats.aiJobsCount}</div>
                <div className="text-xs font-semibold text-[#8b5cf6] mt-1 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
                  Jobs IA en cours
                </div>
              </div>
            </div>

            <RealtimeChart chartData={chartData} />

            {/* TEST VISIBLE - GESTION ET AFFICHAGE DES ERREURS DE SAISIE */}
            {Object.keys(errors).length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-5 shadow-sm space-y-2">
                <h3 className="text-base font-bold text-red-700 flex items-center gap-2">
                  <span>⚠️</span> Tests visibles (Erreurs de saisie détectées)
                </h3>
                <ul className="list-disc list-inside text-sm text-red-600 space-y-1">
                  {Object.entries(errors).map(([field, err]) => (
                    <li key={field}>
                      <strong className="capitalize">{field} :</strong> {err}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-white p-4 rounded-2xl border border-blue-100 shadow-sm">
              <h3 className="text-base font-extrabold text-[#0f2c59] mb-3">Accès rapides</h3>
              <div className="flex flex-wrap gap-2">
                {[
                  { target: 'contents', label: 'Créer contenu' },
                  { target: 'guides', label: 'Gérer guides' },
                  { target: 'documents', label: 'Importer docs' },
                  { target: 'publications', label: 'Publications' },
                  { target: 'users', label: 'Ajouter utilisateurs' },
                  { target: 'ai', label: 'Assistant IA' },
                  { target: 'settings', label: 'Paramètres' },
                ].map((quick) => (
                  <button
                    key={quick.target}
                    onClick={() => setActiveTab(quick.target)}
                    className="px-3.5 py-1.5 bg-blue-50/80 hover:bg-blue-100 text-blue-900 border border-blue-100 rounded-full text-xs font-semibold transition-all"
                  >
                    {quick.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CONTENTS */}
        {activeTab === 'tickets' && <TicketsTab />}


        {/* TAB 3: CONTENTS */}
        {activeTab === 'contents' && (
          <ContentFormTab
            formData={formData}
            setFormData={setFormData}
            errors={errors}
            setErrors={setErrors}
            successMessage={successMessage}
            onSubmit={handleSubmit}
          />
        )}

        {/* TAB 4: GUIDES & QR CODE */}
        {activeTab === 'guides' && (
          <div className="space-y-8 max-w-6xl mx-auto">
            <GuidesTab />
            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-xl font-bold text-[#0f2c59] mb-4">Générateur de QR Code</h3>
              <QRCodeGenerator />
            </div>
          </div>
        )}

        {/* TAB 5: DOCUMENTS */}
        {activeTab === 'documents' && (
          <DocumentsTab
            docUploadState={docUploadState}
            setDocUploadState={setDocUploadState}
            onAddDocument={handleAddDocument}
          />
        )}

        {/* TAB 6: PUBLICATIONS */}
        {activeTab === 'publications' && (
         <PublicationsTab />
        )}

        {/* TABS 7, 8 & 9: PAGES EN DÉVELOPPEMENT */}
        {['users', 'ai', 'settings'].includes(activeTab) && (
          <div className="max-w-6xl mx-auto flex flex-col items-center justify-center min-h-[400px] bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
            <div className="text-4xl mb-3">🛠️</div>
            <h2 className="text-xl font-bold text-[#0f2c59]">Cette page est encore en développement</h2>
            <p className="text-sm text-gray-500 mt-1">Revenez bientôt pour accéder à ces fonctionnalités.</p>
          </div>
        )}
      </main>
    </div>
  );
}