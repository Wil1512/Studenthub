

import { BrowserRouter, Routes, Route } from 'react-router-dom'; 
import AdminApp from './AdminApp';
import PublicApp from './PubliApp';
import GuidesView from './GuidesView';
import SignalementPage from './components/Student/SignalementPage';
import { PublicationsPublic } from './components/Public/Publications_Public';
import { Login } from './pages/Login';
import { ProtectedRoute } from './components/Admin/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Vues publiques accessibles aux étudiants */}
        <Route path="/*" element={<PublicApp />} />
        {/* Route pour le formulaire de signalement étudiant */}
        <Route path="/signalement" element={<SignalementPage />} />
        {/* Route pour les Publications */}
        <Route path="/publications" element={<PublicationsPublic />} />
        {/* Vues des guides */}
        <Route path="/guides" element={<GuidesView />} />
        {/* Vue administration réservée aux gestionnaires */}
        <Route path="/admin/*" element={<ProtectedRoute><AdminApp /></ProtectedRoute>} />
        {/* Page de Login */}
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}