import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { UserProvider, useUser } from './context/UserContext';

import LoginPage   from './pages/LoginPage/LoginPage';
import Dashboard   from './pages/Dashboard/Dashboard';
import PredictPage from './pages/PredictPage/PredictPage';
import ResultPage  from './pages/ResultPage/ResultPage';
import RecheckPage from './pages/RecheckPage/RecheckPage';
import HistoryPage from './pages/HistoryPage/HistoryPage';

import './styles/theme.css';

function PrivateRoute({ children }) {
  const { user, loading } = useUser();
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div style={{ fontFamily:'var(--font-display)', fontSize:'1.5rem', color:'var(--pastel-red)' }}>Loading…</div>
    </div>
  );
  return user ? children : <Navigate to="/" replace />;
}

function AppRoutes() {
  const { user, loading } = useUser();
  if (loading) return null;
  return (
    <Routes>
      <Route path="/"          element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/predict"   element={<PrivateRoute><PredictPage /></PrivateRoute>} />
      <Route path="/result"    element={<PrivateRoute><ResultPage /></PrivateRoute>} />
      <Route path="/recheck"   element={<PrivateRoute><RecheckPage /></PrivateRoute>} />
      <Route path="/history"   element={<PrivateRoute><HistoryPage /></PrivateRoute>} />
      <Route path="*"          element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </UserProvider>
  );
}
