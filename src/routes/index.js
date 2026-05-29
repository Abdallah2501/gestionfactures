import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import CreateFacture from '../pages/CreateFacture';
import InvoiceList from '../pages/InvoiceList';
import AdminPanel from '../pages/AdminPanel';

const AppRoutes = ({ isAdmin }) => {
  return (
    <Routes>
      {/* Route principale */}
      <Route 
        path="/" 
        element={isAdmin ? <Dashboard /> : <Navigate to="/create" />} 
      />

      {/* Redirection au cas où quelqu'un tape /dashboard manuellement */}
      <Route path="/dashboard" element={<Navigate to="/" />} />
      
      <Route path="/create" element={<CreateFacture />} />
      <Route path="/invoices" element={<InvoiceList isAdmin={isAdmin} />} />
      <Route 
        path="/admin" 
        element={isAdmin ? <AdminPanel /> : <Navigate to="/create" />} 
      />

      {/* Sécurité : redirection pour toute route inconnue */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default AppRoutes;