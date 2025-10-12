import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CowsListPage from './pages/CowsListPage';
import CowDetailPage from './pages/CowDetailPage';
import ReportsPage from './pages/ReportsPage';
import MedicinesPage from './pages/MedicinesPage';
import SettingsPage from './pages/SettingsPage';
import { AuthProvider, useAuth } from './auth/AuthContext';

function PrivateRoute({ children }: { children: JSX.Element }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/cows" element={<PrivateRoute><CowsListPage /></PrivateRoute>} />
        <Route path="/cows/:id" element={<PrivateRoute><CowDetailPage /></PrivateRoute>} />
        <Route path="/reports" element={<PrivateRoute><ReportsPage /></PrivateRoute>} />
        <Route path="/medicines" element={<PrivateRoute><MedicinesPage /></PrivateRoute>} />
        <Route path="/settings" element={<PrivateRoute><SettingsPage /></PrivateRoute>} />
      </Routes>
    </AuthProvider>
  );
}
