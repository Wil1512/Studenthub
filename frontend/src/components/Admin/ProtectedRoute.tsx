import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../../services/supabaseClient';

/**
 * Réserve /admin aux comptes ayant le rôle "admin" (app_metadata, non modifiable par l'étudiant).
 * Un étudiant connecté est renvoyé vers son portail. La vraie protection reste côté backend (AdminGuard).
 */
export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [etat, setEtat] = useState<'chargement' | 'anonyme' | 'etudiant' | 'admin'>('chargement');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) setEtat('anonyme');
      else setEtat(session.user.app_metadata?.role === 'admin' ? 'admin' : 'etudiant');
    });
  }, []);

  if (etat === 'chargement') {
    return <div className="p-8 text-center">Vérification de l'authentification...</div>;
  }
  if (etat === 'anonyme') return <Navigate to="/login" replace />;
  if (etat === 'etudiant') return <Navigate to="/student" replace />;
  return <>{children}</>;
};
