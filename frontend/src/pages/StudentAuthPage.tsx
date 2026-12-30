// src/pages/StudentAuthPage.tsx
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { HEL_COURSES, HEL_SAMPLE_GRADES } from '../types/helStudent';
import type { HelBloc } from '../types/helStudent';

export const StudentAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [matricule, setMatricule] = useState('');
  const [bloc, setBloc] = useState<HelBloc>('Bloc 1');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Règles de complexité du mot de passe (pour l'inscription)
  const passwordChecks = useMemo(
    () => [
      { label: 'Au moins 8 caractères', valid: password.length >= 8 },
      { label: 'Au moins une lettre majuscule (A-Z)', valid: /[A-Z]/.test(password) },
      { label: 'Au moins une lettre minuscule (a-z)', valid: /[a-z]/.test(password) },
      { label: 'Au moins un chiffre (0-9)', valid: /\d/.test(password) },
      {
        label: 'Au moins un caractère spécial (!@#$%...)',
        valid: /[^A-Za-z0-9]/.test(password),
      },
    ],
    [password]
  );

  const isPasswordStrong = useMemo(
    () => passwordChecks.every((rule) => rule.valid),
    [passwordChecks]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (mode === 'register') {
      if (!isPasswordStrong) {
        setErrorMsg(
          'Votre mot de passe ne respecte pas toutes les règles de sécurité requises.'
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Les deux mots de passe ne correspondent pas.');
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        navigate('/student');
      } else {
        const generatedMatricule =
          matricule.trim() || `HEL-${Math.floor(10000 + Math.random() * 90000)}`;

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              matricule: generatedMatricule,
              bloc,
              section: 'Informatique',
            },
          },
        });
        if (error) throw error;

        if (data.user) {
          // 1. Enregistrement du profil étudiant dans student_profiles
          await supabase.from('student_profiles').upsert({
            id: data.user.id,
            email: email.trim(),
            full_name: fullName.trim(),
            matricule: generatedMatricule,
            bloc,
          });

          // 2. Initialisation des UE du bloc choisi dans student_courses
          const defaultCourses = HEL_COURSES.filter((c) => c.bloc === bloc);
          await supabase.from('student_courses').upsert(
            defaultCourses.map((c) => ({
              student_id: data.user!.id,
              course_id: c.id,
              bloc,
            })),
            { onConflict: 'student_id,course_id' }
          );

          // 3. Initialisation des lignes de notes dans student_grades
          const defaultGrades = HEL_SAMPLE_GRADES.filter((g) => g.bloc === bloc);
          await supabase.from('student_grades').upsert(
            defaultGrades.map((g) => ({
              student_id: data.user!.id,
              course_id: g.courseId,
              ue_code: g.ueCode,
              course_title: g.courseTitle,
              bloc: g.bloc,
              ects: g.ects,
              session: g.session,
              score: g.score,
            })),
            { onConflict: 'student_id,course_id' }
          );
        }

        if (data.session) {
          navigate('/student');
        } else {
          setInfoMsg('Compte créé ! Vous pouvez maintenant vous connecter.');
          setMode('login');
          setPassword('');
          setConfirmPassword('');
        }
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Erreur lors de la connexion ou de l’inscription.';
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-7">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="text-xs font-semibold text-blue-700 hover:underline">
             Retour à l’accueil
          </Link>
          <span className="text-xs font-bold text-slate-400">HEL INFORMATIQUE</span>
        </div>

        <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              mode === 'login' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            Se connecter
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setErrorMsg(null);
            }}
            className={`py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
              mode === 'register' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'
            }`}
          >
            Créer un compte
          </button>
        </div>

        <h1 className="text-xl font-bold text-slate-900 mb-1">
          {mode === 'login' ? 'Connexion Étudiant HEL' : 'Inscription Étudiant HEL'}
        </h1>
        <p className="text-sm text-slate-500 mb-5">
          {mode === 'login'
            ? 'Accédez à votre espace Informatique (UE, Q1/Q2, notes et secrétariat).'
            : 'Renseignez vos informations et votre bloc annuel (Bloc 1, 2 ou 3).'}
        </p>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nom et Prénom
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ex. Lucas Martin"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Année / Bloc
                  </label>
                  <select
                    value={bloc}
                    onChange={(e) => setBloc(e.target.value as HelBloc)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                  >
                    <option value="Bloc 1">Bloc 1 Info</option>
                    <option value="Bloc 2">Bloc 2 Info</option>
                    <option value="Bloc 3">Bloc 3 Info</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Matricule (opt.)
                  </label>
                  <input
                    type="text"
                    value={matricule}
                    onChange={(e) => setMatricule(e.target.value)}
                    placeholder="HEL-20261"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email étudiant
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="prenom.nom@student.hel.be"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-slate-700">Mot de passe</label>
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-xs text-blue-700 hover:underline cursor-pointer"
              >
                {showPassword ? 'Masquer' : 'Afficher'}
              </button>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={mode === 'register' ? 8 : 6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
            />

            {/* Checklist dynamique en mode création de compte */}
            {mode === 'register' && (
              <ul className="mt-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                {passwordChecks.map((rule) => (
                  <li
                    key={rule.label}
                    className={`text-xs flex items-center gap-2 ${
                      rule.valid ? 'text-emerald-700 font-medium' : 'text-slate-500'
                    }`}
                  >
                    <span>{rule.valid ? '✓' : '○'}</span>
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Confirmer le mot de passe
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (mode === 'register' && !isPasswordStrong)}
            className="w-full py-2.5 rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
          >
            {loading
              ? 'Chargement...'
              : mode === 'login'
              ? 'Accéder à mon portail'
              : 'Créer mon compte étudiant'}
          </button>
        </form>
      </div>
    </div>
  );
};