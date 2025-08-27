
import React from 'react';
import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { ReferralProvider } from './context/ReferralContext';
import { ToastProvider } from './context/ToastContext';
import { UserProvider } from './context/UserContext';
import { NotificationProvider } from './context/NotificationContext';
import { AIAssistantProvider } from './context/AIAssistantContext';

import MainLayout from './layouts/MainLayout';
import Login from './views/Login';
import Dashboard from './views/Dashboard';
import ClientDetail from './views/ClientDetail';
import Analytics from './views/Analytics';
import ReferralsDashboard from './views/ReferralsDashboard';
import ReferralDetail from './views/ReferralDetail';
import StatusPage from './views/StatusPage';
import Settings from './views/Settings';
import PublicContractView from './views/PublicContractView';


// This component protects routes that require authentication.
const ProtectedRoute: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    // Show a loader while checking auth status
    return <div className="flex items-center justify-center h-screen bg-aliant-grey-light dark:bg-aliant-blue-dark"><div className="w-16 h-16 border-4 border-aliant-coral border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!user) {
    // If not authenticated, redirect to the login page
    return <Navigate to="/login" replace />;
  }

  // If authenticated, render the layout which contains the nested routes
  return (
      <UserProvider>
        <ReferralProvider>
          <DataProvider>
            <NotificationProvider>
              <AIAssistantProvider>
                <MainLayout>
                  <Outlet /> {/* Renders the matched child route component */}
                </MainLayout>
              </AIAssistantProvider>
            </NotificationProvider>
          </DataProvider>
        </ReferralProvider>
      </UserProvider>
  );
};

const AppRoutes: React.FC = () => {
  const { user } = useAuth();
  return (
    <Routes>
      {/* If user is logged in, /login redirects to home. Otherwise, it shows the Login component. */}
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />

      {/* Publicly accessible contract signing page */}
      <Route path="/sign/:shareableId" element={<PublicContractView />} />

      {/* All protected routes are children of the ProtectedRoute */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/client/:clientId" element={<ClientDetail />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/referrals" element={<ReferralsDashboard />} />
        <Route path="/referrals/:referralId" element={<ReferralDetail />} />
        <Route path="/status" element={<StatusPage />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* A catch-all route to redirect any unhandled paths to the homepage */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <HashRouter>
            <div className="text-aliant-blue dark:text-aliant-grey-light bg-aliant-grey-light dark:bg-aliant-blue-dark min-h-screen">
              <AppRoutes />
            </div>
          </HashRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
