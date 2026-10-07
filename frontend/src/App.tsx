

import { BrowserRouter, Routes, Route } from 'react-router-dom'; 
import AdminApp from './AdminApp';
import PublicApp from './PubliApp';
import GuidesView from './GuidesView';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Vues publiques accessibles aux étudiants */}
        <Route path="/*" element={<PublicApp />} />
        {/* Vues des guides */}
        <Route path="/guides" element={<GuidesView />} />
        {/* Vue administration réservée aux gestionnaires */}
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </BrowserRouter>
  );
}