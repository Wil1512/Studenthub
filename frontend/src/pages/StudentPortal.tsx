
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { HEL_COURSES, HEL_SAMPLE_GRADES } from '../types/helStudent';
import type { AdminDocumentRequest, ExamGrade, HelBloc, HelCourse } from '../types/helStudent';

const MAX_PAE_ECTS = 60;
const BLOCS: HelBloc[] = ['Bloc 1', 'Bloc 2', 'Bloc 3'];

// Anneau de focus visible au clavier (accessibilité), partagé par tous les boutons
const FOCUS_RING =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1';

function selectCoursesWithinLimit(
  courses: HelCourse[],
  primaryBloc: HelBloc,
  allowedIds?: Set<string>
): string[] {
  const pool = allowedIds ? courses.filter((c) => allowedIds.has(c.id)) : courses;
  // Priorise les cours du bloc principal de l'étudiant, puis les autres blocs
  const ordered = [
    ...pool.filter((c) => c.bloc === primaryBloc),
    ...pool.filter((c) => c.bloc !== primaryBloc),
  ];

  const selected: string[] = [];
  let sum = 0;
  for (const course of ordered) {
    if (sum + course.ects <= MAX_PAE_ECTS) {
      selected.push(course.id);
      sum += course.ects;
    }
  }
  return selected;
}

// Badge de statut d'une note (utilisé par le tableau PC et les cartes mobile)
function GradeStatus({ score }: { score: number | null }) {
  if (score === null) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600 whitespace-nowrap">
        Non publiée
      </span>
    );
  }
  if (score >= 10) {
    return (
      <span className="px-2.5 py-0.5 rounded-full text-xs bg-emerald-100 text-emerald-800 font-semibold whitespace-nowrap">
        Crédit acquis
      </span>
    );
  }
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs bg-amber-100 text-amber-800 font-semibold whitespace-nowrap">
      Seconde session
    </span>
  );
}


type SaveState = 'idle' | 'saving' | 'saved' | 'error';
type QuadriFilter = 'ALL' | 'Q1' | 'Q2';
type StatusFilter = 'ALL' | 'SELECTED' | 'AVAILABLE';

/** minuscules et sans accents : "Réseaux" est trouvé en tapant "reseaux" */
const fold = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="inline-block h-3.5 w-3.5 -mt-0.5 ml-0.5"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${FOCUS_RING} ${
        active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
      }`}
    >
      {children}
    </button>
  );
}

function SaveBadge({ state }: { state: SaveState }) {
  if (state === 'idle') return <span className="h-5" aria-hidden="true" />;
  const map = {
    saving: ['Enregistrement…', 'text-slate-500'],
    saved: ['✓ Enregistré', 'text-emerald-700'],
    error: ['⚠ Non enregistré', 'text-red-700'],
  } as const;
  const [label, color] = map[state];
  return <span role="status" className={`text-xs font-medium ${color}`}>{label}</span>;
}

interface PaePanelProps {
  chosenCourses: HelCourse[];
  totalEcts: number;
  remainingEcts: number;
  theoryHours: number;
  labHours: number;
  saveState: SaveState;
  onRemove: (course: HelCourse) => void;
}

/** Résumé du PAE : colonne de droite sur PC, tiroir sur mobile. */
function PaePanel({ chosenCourses, totalEcts, remainingEcts, theoryHours, labHours, saveState, onRemove }: PaePanelProps) {
  const full = totalEcts === MAX_PAE_ECTS;
  const q = (quadri: 'Q1' | 'Q2') =>
    chosenCourses.filter((c) => c.quadrimestre === quadri).reduce((s, c) => s + c.ects, 0);
  const groups = BLOCS.map((b) => ({ bloc: b, courses: chosenCourses.filter((c) => c.bloc === b) })).filter(
    (g) => g.courses.length > 0
  );

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-base">Mon PAE</h3>
          <span
            className={`px-3 py-1 rounded-full text-sm font-bold whitespace-nowrap ${
              full ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-blue-50 text-blue-800'
            }`}
          >
            {totalEcts} / {MAX_PAE_ECTS} ECTS
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Crédits du PAE"
          aria-valuemin={0}
          aria-valuemax={MAX_PAE_ECTS}
          aria-valuenow={totalEcts}
          className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden"
        >
          <div
            className={`h-full transition-all ${full ? 'bg-emerald-600' : 'bg-blue-700'}`}
            style={{ width: `${Math.min(100, (totalEcts / MAX_PAE_ECTS) * 100)}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-slate-600">
            {full ? 'PAE complet.' : <>Il reste <strong>{remainingEcts} ECTS</strong> à placer.</>}
          </span>
          <SaveBadge state={saveState} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-slate-50 border border-slate-100 py-2">
          <p className="text-lg font-bold text-slate-900">{q('Q1')}</p>
          <p className="text-xs text-slate-500">ECTS au Q1</p>
        </div>
        <div className="rounded-lg bg-slate-50 border border-slate-100 py-2">
          <p className="text-lg font-bold text-slate-900">{q('Q2')}</p>
          <p className="text-xs text-slate-500">ECTS au Q2</p>
        </div>
      </div>
      <p className="text-xs text-slate-500">
        {chosenCourses.length} UE • {theoryHours}h théorie • {labHours}h laboratoire
      </p>

      {groups.length === 0 ? (
        <p className="text-sm text-slate-500">Aucune UE sélectionnée pour l’instant.</p>
      ) : (
        groups.map((g) => (
          <div key={g.bloc}>
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5">
              {g.bloc} — {g.courses.reduce((s, c) => s + c.ects, 0)} ECTS
            </h4>
            <ul className="space-y-1.5">
              {g.courses.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 pl-3 pr-1 py-1"
                >
                  <span className="min-w-0 text-sm text-slate-800 break-words">
                    {c.title}
                    <span className="ml-1.5 text-xs text-slate-500">{c.quadrimestre} • {c.ects} ECTS</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(c)}
                    aria-label={`Retirer ${c.title} du PAE`}
                    className={`shrink-0 h-8 w-8 rounded-md text-slate-500 hover:bg-red-50 hover:text-red-700 text-lg leading-none cursor-pointer ${FOCUS_RING}`}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}

export const StudentPortal: React.FC = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [fullName, setFullName] = useState('Étudiant HEL');
  const [matricule, setMatricule] = useState('HEL-20260');

  const [bloc, setBloc] = useState<HelBloc>('Bloc 1');
  const [catalogFilter, setCatalogFilter] = useState<HelBloc | 'ALL'>('Bloc 1');
  const [activeTab, setActiveTab] = useState<'courses' | 'organization' | 'grades' | 'documents'>(
    'courses'
  );

  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);
  const [ectsWarning, setEctsWarning] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [quadriFilter, setQuadriFilter] = useState<QuadriFilter>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [paeOpen, setPaeOpen] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [dbGrades, setDbGrades] = useState<ExamGrade[]>(HEL_SAMPLE_GRADES);

  const [docType, setDocType] = useState('Attestation d’inscription HEL');
  const [docComment, setDocComment] = useState('');
  const [docRequests, setDocRequests] = useState<AdminDocumentRequest[]>([]);
  const [docSavedMsg, setDocSavedMsg] = useState<string | null>(null);

  // La notification disparaît toute seule ; « Enregistré » aussi.
  useEffect(() => {
    if (!ectsWarning) return;
    const t = window.setTimeout(() => setEctsWarning(null), 7000);
    return () => window.clearTimeout(t);
  }, [ectsWarning]);

  useEffect(() => {
    if (saveState !== 'saved') return;
    const t = window.setTimeout(() => setSaveState('idle'), 2500);
    return () => window.clearTimeout(t);
  }, [saveState]);

  // Tiroir « Mon PAE » (mobile) : Échap pour fermer, page bloquée derrière, fermé si on change d'onglet ou d'écran.
  useEffect(() => {
    if (!paeOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPaeOpen(false);
    const mq = window.matchMedia('(min-width: 1024px)');
    const onResize = () => mq.matches && setPaeOpen(false);
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onResize);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onResize);
      document.body.style.overflow = previous;
    };
  }, [paeOpen]);

  useEffect(() => {
    if (activeTab !== 'courses') setPaeOpen(false);
  }, [activeTab]);

  useEffect(() => {
    async function loadStudentData() {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) return;

      setUserId(user.id);
      setUserEmail(user.email || '');

      let resolvedName = (user.user_metadata?.full_name as string) || 'Étudiant HEL';
      let resolvedMatricule = (user.user_metadata?.matricule as string) || 'HEL-20260';
      let resolvedBloc: HelBloc = (user.user_metadata?.bloc as HelBloc) || 'Bloc 1';

      const { data: profile } = await supabase
        .from('student_profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (profile) {
        resolvedName = profile.full_name || resolvedName;
        resolvedMatricule = profile.matricule || resolvedMatricule;
        resolvedBloc = (profile.bloc as HelBloc) || resolvedBloc;
      }

      setFullName(resolvedName);
      setMatricule(resolvedMatricule);
      setBloc(resolvedBloc);
      setCatalogFilter(resolvedBloc);

      const { data: coursesRows } = await supabase
        .from('student_courses')
        .select('course_id')
        .eq('student_id', user.id);

      if (coursesRows && coursesRows.length > 0) {
        const savedSet = new Set(coursesRows.map((r) => r.course_id));
        setSelectedCourseIds(selectCoursesWithinLimit(HEL_COURSES, resolvedBloc, savedSet));
      } else {
        const defaultBlocCourses = HEL_COURSES.filter((c) => c.bloc === resolvedBloc);
        setSelectedCourseIds(selectCoursesWithinLimit(defaultBlocCourses, resolvedBloc));
      }

      const { data: gradesRows } = await supabase
        .from('student_grades')
        .select('*')
        .eq('student_id', user.id);

      if (gradesRows && gradesRows.length > 0) {
        setDbGrades(
          gradesRows.map((g) => ({
            courseId: g.course_id,
            ueCode: g.ue_code,
            courseTitle: g.course_title,
            bloc: g.bloc as HelBloc,
            ects: g.ects,
            session: g.session as 'Janvier' | 'Juin',
            score: g.score !== null ? Number(g.score) : null,
          }))
        );
      }

      const { data: docsRows } = await supabase
        .from('student_document_requests')
        .select('*')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (docsRows) {
        setDocRequests(
          docsRows.map((d) => ({
            id: d.id,
            type: d.doc_type,
            comment: d.comment || '',
            status: d.status as 'En attente' | 'Validé',
            createdAt: new Date(d.created_at).toLocaleDateString('fr-FR'),
          }))
        );
      }
    }

    loadStudentData();
  }, []);

  const selectedSet = useMemo(() => new Set(selectedCourseIds), [selectedCourseIds]);

  const displayedCatalogCourses = useMemo(() => {
    const q = fold(search.trim());
    return HEL_COURSES.filter((course) => {
      if (catalogFilter !== 'ALL' && course.bloc !== catalogFilter) return false;
      if (quadriFilter !== 'ALL' && course.quadrimestre !== quadriFilter) return false;
      const isSel = selectedSet.has(course.id);
      if (statusFilter === 'SELECTED' && !isSel) return false;
      if (statusFilter === 'AVAILABLE' && isSel) return false;
      if (q && !fold(`${course.ueCode} ${course.title} ${course.professor}`).includes(q)) return false;
      return true;
    });
  }, [catalogFilter, quadriFilter, statusFilter, search, selectedSet]);

  const filtersActive = search.trim() !== '' || quadriFilter !== 'ALL' || statusFilter !== 'ALL';
  function resetFilters() {
    setSearch('');
    setQuadriFilter('ALL');
    setStatusFilter('ALL');
  }

  const chosenCourses = useMemo(
    () => HEL_COURSES.filter((c) => selectedSet.has(c.id)),
    [selectedSet]
  );

  const totalEcts = useMemo(
    () => chosenCourses.reduce((sum, c) => sum + c.ects, 0),
    [chosenCourses]
  );

  const remainingEcts = MAX_PAE_ECTS - totalEcts;

  const totalTheoryHours = useMemo(
    () => chosenCourses.reduce((sum, c) => sum + c.theoryHours, 0),
    [chosenCourses]
  );

  const totalLabHours = useMemo(
    () => chosenCourses.reduce((sum, c) => sum + c.labHours, 0),
    [chosenCourses]
  );

  async function handleMainBlocChange(newBloc: HelBloc) {
    setBloc(newBloc);
    setCatalogFilter(newBloc);
    setEctsWarning(null);

    if (!userId) return;

    await supabase.auth.updateUser({ data: { bloc: newBloc } });
    await supabase.from('student_profiles').upsert({
      id: userId,
      email: userEmail,
      full_name: fullName,
      matricule,
      bloc: newBloc,
    });
  }

  async function toggleCourse(course: HelCourse) {
    setEctsWarning(null);
    const alreadySelected = selectedSet.has(course.id);

    if (!alreadySelected && totalEcts + course.ects > MAX_PAE_ECTS) {
      setEctsWarning(
        `Impossible d’ajouter « ${course.title} » (${course.ects} ECTS) : le PAE dépasserait ${MAX_PAE_ECTS} ECTS (${
          totalEcts + course.ects
        } ECTS). Retirez d’abord une UE dans « Mon PAE ».`
      );
      return;
    }

    // Affichage immédiat, puis enregistrement ; si l'enregistrement échoue, on annule ce changement.
    setSelectedCourseIds((cur) =>
      alreadySelected ? cur.filter((id) => id !== course.id) : [...cur, course.id]
    );

    if (!userId) return;
    setSaveState('saving');

    const { error } = alreadySelected
      ? await supabase.from('student_courses').delete().eq('student_id', userId).eq('course_id', course.id)
      : await supabase
          .from('student_courses')
          .upsert(
            { student_id: userId, course_id: course.id, bloc: course.bloc },
            { onConflict: 'student_id,course_id' }
          );

    if (error) {
      setSelectedCourseIds((cur) =>
        alreadySelected
          ? cur.includes(course.id) ? cur : [...cur, course.id]
          : cur.filter((id) => id !== course.id)
      );
      setSaveState('error');
      setEctsWarning('Ce changement n’a pas pu être enregistré (connexion ou droits). Il a été annulé : réessayez.');
      return;
    }
    setSaveState('saved');
  }

  const paeGrades = useMemo(() => {
    const dbByCourse = new Map(dbGrades.map((g) => [g.courseId, g]));
    return HEL_SAMPLE_GRADES.filter((g) => selectedSet.has(g.courseId)).map(
      (base) => dbByCourse.get(base.courseId) || base
    );
  }, [dbGrades, selectedSet]);

  const weightedAverage = useMemo(() => {
    const graded = paeGrades.filter((g) => g.score !== null);
    if (graded.length === 0) return null;
    const totalPoints = graded.reduce((acc, g) => acc + (g.score as number) * g.ects, 0);
    const totalCredits = graded.reduce((acc, g) => acc + g.ects, 0);
    return (totalPoints / totalCredits).toFixed(2);
  }, [paeGrades]);

  async function handleCreateDocRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;

    const { data, error } = await supabase
      .from('student_document_requests')
      .insert({
        student_id: userId,
        doc_type: docType,
        comment: docComment.trim() || 'Demande standard',
        status: 'En attente',
      })
      .select()
      .single();

    if (!error && data) {
      setDocRequests((prev) => [
        {
          id: data.id,
          type: data.doc_type,
          comment: data.comment || '',
          status: data.status as 'En attente' | 'Validé',
          createdAt: new Date(data.created_at).toLocaleDateString('fr-FR'),
        },
        ...prev,
      ]);
      setDocComment('');
      setDocSavedMsg('Demande enregistrée et transmise au secrétariat HEL.');
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate('/StudentAuth');
  }

  // Onglets : libellé complet sur PC, libellé court sur mobile
  const tabs = [
    { key: 'courses', label: `Choix des UE (${chosenCourses.length} UE)`, short: `Mes UE (${chosenCourses.length})` },
    { key: 'organization', label: 'Organisation Q1 / Q2 & Volumes', short: 'Q1 / Q2' },
    { key: 'grades', label: 'Notes d’examen', short: 'Notes' },
    { key: 'documents', label: `Secrétariat HEL (${docRequests.length})`, short: `Secrétariat (${docRequests.length})` },
  ] as const;

  const progressPct = Math.min(100, (totalEcts / MAX_PAE_ECTS) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ===== En-tête ===== */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              Portail Étudiant — Technologies de l’Informatique ({bloc})
            </h1>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              <span className="font-medium text-slate-700">{fullName}</span> • Matricule :{' '}
              {matricule}
              <span className="block sm:inline">
                <span className="hidden sm:inline"> • </span>PAE :{' '}
                <strong className="text-blue-700">
                  {totalEcts} / {MAX_PAE_ECTS} ECTS
                </strong>{' '}
                ({chosenCourses.length} UE • {totalTheoryHours}h Th / {totalLabHours}h Labo)
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
            <select
              aria-label="Bloc d'inscription principal"
              value={bloc}
              onChange={(e) => handleMainBlocChange(e.target.value as HelBloc)}
              className={`col-span-2 text-base sm:text-sm border border-slate-300 rounded-lg px-3 py-2 sm:py-1.5 bg-white font-medium ${FOCUS_RING}`}
            >
              <option value="Bloc 1">Inscrit : Bloc 1</option>
              <option value="Bloc 2">Inscrit : Bloc 2</option>
              <option value="Bloc 3">Inscrit : Bloc 3</option>
            </select>

            <Link
              to="/"
              className={`text-sm text-center px-3 py-2 sm:py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 ${FOCUS_RING}`}
            >
              Accueil
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className={`text-sm px-3.5 py-2 sm:py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-semibold cursor-pointer ${FOCUS_RING}`}
            >
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      {/* ===== Navigation : collée en haut de l'écran pendant le défilement ===== */}
      <nav
        aria-label="Sections du portail"
        className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200"
      >
        <div className="max-w-6xl mx-auto px-4 py-2.5 grid grid-cols-2 gap-2 sm:flex sm:overflow-x-auto">
          {tabs.map(({ key, label, short }) => (
            <button
              key={key}
              type="button"
              aria-current={activeTab === key ? 'page' : undefined}
              onClick={() => setActiveTab(key)}
              className={`px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg text-sm font-semibold sm:whitespace-nowrap transition cursor-pointer ${FOCUS_RING} ${
                activeTab === key
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span className="sm:hidden">{short}</span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      <main
        className={`max-w-6xl mx-auto px-4 py-5 sm:py-8 ${
          activeTab === 'courses' ? 'pb-28 lg:pb-8' : 'pb-[max(2rem,env(safe-area-inset-bottom))]'
        }`}
      >
        {/* ===== Onglet 1 : choix des UE ===== */}
        {activeTab === 'courses' && (
          <section className="lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6 lg:items-start">
            {/* ---------- Catalogue ---------- */}
            <div className="space-y-4 min-w-0">
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
                <div>
                  <h2 className="font-bold text-base">Composition du PAE — Bloc principal : {bloc}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Cochez les cours de votre bloc ou d’autres blocs, jusqu’à{' '}
                    <strong>{MAX_PAE_ECTS} ECTS maximum</strong>. Pour échanger un cours quand le PAE est
                    complet, retirez-en d’abord un.
                  </p>
                </div>

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher un cours, un code (INFO…) ou un enseignant"
                  aria-label="Rechercher dans le catalogue"
                  className={`w-full border border-slate-300 rounded-lg px-3 py-2.5 sm:py-2 text-base sm:text-sm bg-white ${FOCUS_RING}`}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 w-full sm:w-auto">Niveau :</span>
                  {BLOCS.map((b) => {
                    const total = HEL_COURSES.filter((c) => c.bloc === b).length;
                    const mine = chosenCourses.filter((c) => c.bloc === b).length;
                    return (
                      <Chip key={b} active={catalogFilter === b} onClick={() => setCatalogFilter(b)}>
                        {b} ({mine}/{total})
                      </Chip>
                    );
                  })}
                  <Chip active={catalogFilter === 'ALL'} onClick={() => setCatalogFilter('ALL')}>
                    Tous ({chosenCourses.length}/{HEL_COURSES.length})
                  </Chip>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500 w-full sm:w-auto">Période :</span>
                  <Chip active={quadriFilter === 'ALL'} onClick={() => setQuadriFilter('ALL')}>Q1 + Q2</Chip>
                  <Chip active={quadriFilter === 'Q1'} onClick={() => setQuadriFilter('Q1')}>Q1</Chip>
                  <Chip active={quadriFilter === 'Q2'} onClick={() => setQuadriFilter('Q2')}>Q2</Chip>
                  <span className="hidden sm:block h-5 w-px bg-slate-200 mx-1" aria-hidden="true" />
                  <span className="text-xs font-semibold text-slate-500 w-full sm:w-auto">Afficher :</span>
                  <Chip active={statusFilter === 'ALL'} onClick={() => setStatusFilter('ALL')}>Tous</Chip>
                  <Chip active={statusFilter === 'SELECTED'} onClick={() => setStatusFilter('SELECTED')}>Dans mon PAE</Chip>
                  <Chip active={statusFilter === 'AVAILABLE'} onClick={() => setStatusFilter('AVAILABLE')}>Disponibles</Chip>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
                  <span role="status">
                    {displayedCatalogCourses.length} cours affiché{displayedCatalogCourses.length > 1 ? 's' : ''}
                  </span>
                  {filtersActive && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className={`font-semibold text-blue-700 hover:underline cursor-pointer py-1 ${FOCUS_RING}`}
                    >
                      Effacer la recherche et les filtres
                    </button>
                  )}
                </div>
              </div>

              {displayedCatalogCourses.length === 0 ? (
                <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
                  <p className="font-semibold text-slate-800">Aucun cours ne correspond.</p>
                  <p className="text-sm text-slate-500 mt-1">Essayez un autre mot ou élargissez les filtres.</p>
                  <button
                    type="button"
                    onClick={() => { resetFilters(); setCatalogFilter('ALL'); }}
                    className={`mt-3 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold cursor-pointer ${FOCUS_RING}`}
                  >
                    Voir tout le catalogue
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3 sm:gap-4">
                  {displayedCatalogCourses.map((course) => {
                    const isSelected = selectedSet.has(course.id);
                    const overflow = totalEcts + course.ects - MAX_PAE_ECTS;
                    const wouldExceedLimit = !isSelected && overflow > 0;

                    return (
                      // Toute la carte est cliquable (grande zone tactile sur mobile)
                      <label
                        key={course.id}
                        className={`p-4 sm:p-5 rounded-xl border transition flex items-start justify-between gap-3 sm:gap-4 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/40 border-blue-600 ring-1 ring-blue-600'
                            : wouldExceedLimit
                            ? 'bg-slate-50 border-dashed border-slate-300 hover:border-amber-400'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={course.url}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-bold text-blue-700 hover:underline"
                              title="Ouvrir la fiche officielle HEL"
                            >
                              {course.ueCode}
                              <ExternalIcon />
                              <span className="sr-only"> (fiche officielle, nouvel onglet)</span>
                            </a>
                            <span className="text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">{course.bloc}</span>
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{course.quadrimestre}</span>
                            <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">{course.ects} ECTS</span>
                            {course.optional && (
                              <span className="text-xs px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-medium">
                                Option au choix
                              </span>
                            )}
                          </div>

                          <h3 className="font-bold text-slate-900 break-words">{course.title}</h3>

                          <p className="text-xs text-slate-600">
                            Titulaire(s) : <span className="font-medium">{course.professor}</span>
                          </p>

                          <p className="text-xs text-slate-500">
                            Volume horaire :{' '}
                            {course.theoryHours > 0 || course.labHours > 0
                              ? `${course.theoryHours}h théorie • ${course.labHours}h laboratoire`
                              : 'Encadrement projet / TFE'}
                          </p>

                          {wouldExceedLimit && (
                            <p className="text-xs text-amber-800 font-medium">
                              Dépasserait la limite de {overflow} ECTS — retirez d’abord un cours.
                            </p>
                          )}
                        </div>

                        <input
                          type="checkbox"
                          aria-label={`Sélectionner ${course.title}`}
                          checked={isSelected}
                          onChange={() => toggleCourse(course)}
                          className={`mt-0.5 h-5 w-5 shrink-0 accent-blue-700 cursor-pointer ${wouldExceedLimit ? 'opacity-40' : ''}`}
                        />
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ---------- Mon PAE (PC) : reste visible pendant le défilement ---------- */}
            <aside
              aria-label="Résumé de mon PAE"
              className="hidden lg:block sticky top-20 bg-white rounded-xl border border-slate-200 p-4 max-h-[calc(100vh-6rem)] overflow-y-auto"
            >
              <PaePanel
                chosenCourses={chosenCourses}
                totalEcts={totalEcts}
                remainingEcts={remainingEcts}
                theoryHours={totalTheoryHours}
                labHours={totalLabHours}
                saveState={saveState}
                onRemove={toggleCourse}
              />
            </aside>
          </section>
        )}

        {/* ===== Onglet 2 : organisation Q1 / Q2 ===== */}
        {activeTab === 'organization' && (
          <section className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between sm:block">
                <span className="text-xs text-slate-500">Crédits PAE</span>
                <p className="text-xl sm:text-2xl font-bold text-blue-700 sm:mt-1">
                  {totalEcts} / {MAX_PAE_ECTS} ECTS
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between sm:block">
                <span className="text-xs text-slate-500">Heures de théorie</span>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 sm:mt-1">
                  {totalTheoryHours} h
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between sm:block">
                <span className="text-xs text-slate-500">Heures de laboratoire</span>
                <p className="text-xl sm:text-2xl font-bold text-emerald-700 sm:mt-1">
                  {totalLabHours} h
                </p>
              </div>
            </div>

            {(['Q1', 'Q2'] as const).map((quadri) => {
              const quadriCourses = chosenCourses.filter((c) => c.quadrimestre === quadri);
              return (
                <div
                  key={quadri}
                  className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6"
                >
                  <h2 className="font-bold text-base sm:text-lg mb-1">
                    {quadri === 'Q1'
                      ? '1er Quadrimestre (Q1 — Session d’examens de Janvier)'
                      : '2e Quadrimestre (Q2 — Session d’examens de Juin)'}
                  </h2>
                  <p className="text-xs text-slate-500 mb-4">
                    Unités d’enseignement de votre PAE programmées au {quadri}.
                  </p>

                  {quadriCourses.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      Aucune UE sélectionnée pour le {quadri}.
                    </p>
                  ) : (
                    <>
                      {/* PC / tablette : tableau */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-500">
                              <th className="py-2.5 pr-4">Code UE</th>
                              <th className="py-2.5 pr-4">Bloc</th>
                              <th className="py-2.5 pr-4">Intitulé</th>
                              <th className="py-2.5 pr-4">Crédits</th>
                              <th className="py-2.5 pr-4">Théorie</th>
                              <th className="py-2.5 pr-4">Labo</th>
                              <th className="py-2.5 pr-4">Enseignant(s)</th>
                              <th className="py-2.5">Fiche</th>
                            </tr>
                          </thead>
                          <tbody>
                            {quadriCourses.map((c) => (
                              <tr key={c.id} className="border-b border-slate-100">
                                <td className="py-3 pr-4 font-bold text-blue-700">{c.ueCode}</td>
                                <td className="py-3 pr-4">
                                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                                    {c.bloc}
                                  </span>
                                </td>
                                <td className="py-3 pr-4">
                                  {c.title}
                                  {c.optional && (
                                    <span className="ml-2 text-xs text-amber-700 font-medium">
                                      (Option)
                                    </span>
                                  )}
                                </td>
                                <td className="py-3 pr-4 font-medium">{c.ects} ECTS</td>
                                <td className="py-3 pr-4">{c.theoryHours}h</td>
                                <td className="py-3 pr-4">{c.labHours}h</td>
                                <td className="py-3 pr-4 text-slate-600">{c.professor}</td>
                                <td className="py-3">
                                  <a
                                    href={c.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs font-semibold text-blue-700 hover:underline"
                                  >
                                    Programme ↗
                                  </a>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile : une carte par UE */}
                      <ul className="md:hidden space-y-3">
                        {quadriCourses.map((c) => (
                          <li
                            key={c.id}
                            className="p-3.5 rounded-lg border border-slate-100 bg-slate-50 space-y-1.5"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-bold text-blue-700">{c.ueCode}</span>
                              <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                                {c.bloc}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
                                {c.ects} ECTS
                              </span>
                              {c.optional && (
                                <span className="text-xs text-amber-700 font-medium">(Option)</span>
                              )}
                            </div>
                            <p className="font-semibold text-sm break-words">{c.title}</p>
                            <p className="text-xs text-slate-600">{c.professor}</p>
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs text-slate-500">
                                {c.theoryHours}h théorie • {c.labHours}h labo
                              </p>
                              <a
                                href={c.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs font-semibold text-blue-700 hover:underline py-1"
                              >
                                Programme ↗
                              </a>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              );
            })}
          </section>
        )}

        {/* ===== Onglet 3 : notes ===== */}
        {activeTab === 'grades' && (
          <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 mb-5">
              <div>
                <h2 className="font-bold text-base sm:text-lg">Relevé de notes d’examen — PAE</h2>
                <p className="text-sm text-slate-500">
                  Evaluations rattachées aux UE sélectionnées dans votre PAE.
                </p>
              </div>
              {weightedAverage ? (
                <div className="px-4 py-2 rounded-xl bg-blue-50 border border-blue-200 sm:text-right">
                  <span className="block text-xs text-blue-700">Moyenne pondérée (UE publiées)</span>
                  <strong className="text-lg text-blue-900">{weightedAverage} / 20</strong>
                </div>
              ) : (
                <span className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 self-start">
                  Aucune note encore publiée pour cette session
                </span>
              )}
            </div>

            {paeGrades.length === 0 ? (
              <p className="text-sm text-slate-500">
                Sélectionnez vos unités d’enseignement dans l’onglet « Choix des UE ».
              </p>
            ) : (
              <>
                {/* PC / tablette : tableau */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2.5 pr-4">UE</th>
                        <th className="py-2.5 pr-4">Bloc</th>
                        <th className="py-2.5 pr-4">Intitulé</th>
                        <th className="py-2.5 pr-4">Crédits</th>
                        <th className="py-2.5 pr-4">Session</th>
                        <th className="py-2.5 pr-4">Note / 20</th>
                        <th className="py-2.5">Statut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paeGrades.map((g) => (
                        <tr key={g.courseId} className="border-b border-slate-100">
                          <td className="py-3 pr-4 font-bold text-blue-700">{g.ueCode}</td>
                          <td className="py-3 pr-4">
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                              {g.bloc}
                            </span>
                          </td>
                          <td className="py-3 pr-4">{g.courseTitle}</td>
                          <td className="py-3 pr-4">{g.ects} ECTS</td>
                          <td className="py-3 pr-4">{g.session}</td>
                          <td className="py-3 pr-4 font-bold">
                            {g.score !== null ? `${g.score.toFixed(1)} / 20` : '—'}
                          </td>
                          <td className="py-3">
                            <GradeStatus score={g.score} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile : une carte par note */}
                <ul className="md:hidden space-y-3">
                  {paeGrades.map((g) => (
                    <li
                      key={g.courseId}
                      className="p-3.5 rounded-lg border border-slate-100 bg-slate-50 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-blue-700">{g.ueCode}</span>
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                              {g.bloc}
                            </span>
                          </div>
                          <p className="font-semibold text-sm mt-1 break-words">{g.courseTitle}</p>
                        </div>
                        <span className="font-bold text-base whitespace-nowrap">
                          {g.score !== null ? `${g.score.toFixed(1)} / 20` : '—'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500">
                          {g.ects} ECTS • Session de {g.session}
                        </span>
                        <GradeStatus score={g.score} />
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}

        {/* ===== Onglet 4 : secrétariat ===== */}
        {activeTab === 'documents' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <form
              onSubmit={handleCreateDocRequest}
              className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-4"
            >
              <h2 className="font-bold text-base sm:text-lg">
                Demande de document officiel (Secrétariat HEL)
              </h2>
              <p className="text-xs text-slate-500">
                Demande enregistrée dans Supabase et rattachée à votre inscription en {bloc}.
              </p>

              {docSavedMsg && (
                <div role="status" className="p-3 rounded-lg bg-emerald-50 text-emerald-700 text-sm">
                  {docSavedMsg}
                </div>
              )}

              <div>
                <label htmlFor="doc-type" className="block text-sm font-medium mb-1">
                  Type de document
                </label>
                <select
                  id="doc-type"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className={`w-full border border-slate-300 rounded-lg px-3 py-2.5 sm:py-2 text-base sm:text-sm bg-white ${FOCUS_RING}`}
                >
                  <option value="Attestation d’inscription HEL">Attestation d’inscription HEL</option>
                  <option value="Relevé de notes officiel (ECTS)">
                    Relevé de notes officiel (ECTS)
                  </option>
                  <option value="Attestation de fréquentation (TEC / Allocations)">
                    Attestation de fréquentation (TEC / Allocations)
                  </option>
                  <option value="Convention de stage / TFE (Bloc 3)">
                    Convention de stage / TFE (Bloc 3)
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="doc-comment" className="block text-sm font-medium mb-1">
                  Précision ou motif
                </label>
                <textarea
                  id="doc-comment"
                  rows={3}
                  value={docComment}
                  onChange={(e) => setDocComment(e.target.value)}
                  placeholder="Ex. Pour dossier allocations d’études ou abonnement transport..."
                  className={`w-full border border-slate-300 rounded-lg px-3 py-2.5 sm:py-2 text-base sm:text-sm ${FOCUS_RING}`}
                />
              </div>

              <button
                type="submit"
                className={`w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold cursor-pointer ${FOCUS_RING}`}
              >
                Envoyer la demande
              </button>
            </form>

            <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6">
              <h3 className="font-bold text-base mb-4">Mes demandes en cours</h3>
              {docRequests.length === 0 ? (
                <p className="text-sm text-slate-500">Aucune demande soumise pour l’instant.</p>
              ) : (
                <ul className="space-y-3">
                  {docRequests.map((item) => (
                    <li
                      key={item.id}
                      className="p-3.5 rounded-lg border border-slate-100 bg-slate-50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-semibold text-sm break-words min-w-0">
                          {item.type}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 whitespace-nowrap shrink-0">
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Date : {item.createdAt}</p>
                      <p className="text-sm text-slate-700 mt-1 break-words">{item.comment}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Mobile : barre « Mon PAE » toujours visible en bas de l'écran */}
      {activeTab === 'courses' && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => setPaeOpen(true)}
            aria-haspopup="dialog"
            className={`w-full text-left cursor-pointer ${FOCUS_RING} rounded-lg`}
          >
            <span className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-900">
                Mon PAE <span className="font-normal text-slate-500">• {chosenCourses.length} UE • voir le détail</span>
              </span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-bold whitespace-nowrap ${
                  totalEcts === MAX_PAE_ECTS
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-blue-50 text-blue-800'
                }`}
              >
                {totalEcts} / {MAX_PAE_ECTS}
              </span>
            </span>
            <span className="mt-2 block h-1.5 rounded-full bg-slate-100 overflow-hidden">
              <span
                className={`block h-full transition-all ${totalEcts === MAX_PAE_ECTS ? 'bg-emerald-600' : 'bg-blue-700'}`}
                style={{ width: `${progressPct}%` }}
              />
            </span>
          </button>
        </div>
      )}

      {/* Mobile : tiroir avec le détail du PAE */}
      {paeOpen && (
        <div className="lg:hidden fixed inset-0 z-40" role="dialog" aria-modal="true" aria-label="Mon PAE">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setPaeOpen(false)} />
          <div className="absolute bottom-0 inset-x-0 bg-white rounded-t-2xl max-h-[85vh] overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="flex justify-end mb-1">
              <button
                type="button"
                onClick={() => setPaeOpen(false)}
                className={`text-sm font-semibold text-slate-700 px-3 py-2 rounded-lg hover:bg-slate-100 cursor-pointer ${FOCUS_RING}`}
              >
                Fermer
              </button>
            </div>
            <PaePanel
              chosenCourses={chosenCourses}
              totalEcts={totalEcts}
              remainingEcts={remainingEcts}
              theoryHours={totalTheoryHours}
              labHours={totalLabHours}
              saveState={saveState}
              onRemove={toggleCourse}
            />
          </div>
        </div>
      )}

      {/* Notification : toujours visible, même si on a défilé loin dans la liste */}
      {ectsWarning && (
        <div
          role="alert"
          className="fixed z-50 left-4 right-4 bottom-24 lg:bottom-6 lg:left-1/2 lg:right-auto lg:-translate-x-1/2 lg:max-w-lg p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm shadow-lg flex items-start justify-between gap-3"
        >
          <span className="break-words">{ectsWarning}</span>
          <button
            type="button"
            onClick={() => setEctsWarning(null)}
            className={`shrink-0 text-xs font-bold text-amber-900 hover:underline cursor-pointer py-1 ${FOCUS_RING}`}
          >
            Fermer
          </button>
        </div>
      )}
    </div>
  );
};