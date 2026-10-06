
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom'; // ou votre système de routing
import AdminApp from './AdminApp';
import PublicApp from './PublicApp';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Vues publiques accessibles aux étudiants */}
        <Route path="/*" element={<PublicApp />} />

        {/* Vue administration réservée aux gestionnaires */}
        <Route path="/admin/*" element={<AdminApp />} />
      </Routes>
    </BrowserRouter>
  );
}