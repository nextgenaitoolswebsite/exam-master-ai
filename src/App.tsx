import { Toaster } from '@/components/ui/toaster';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { BottomNavigation } from '@/components/BottomNavigation';
import Index from './pages/Index';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import AccountRecovery from './pages/AccountRecovery';
import WorkspaceSetup from './pages/WorkspaceSetup';
import Dashboard from './pages/Dashboard';
import Examinations from './pages/Examinations';
import Questions from './pages/Questions';
import Students from './pages/Students';
import Scan from './pages/Scan';
import Results from './pages/Results';
import Review from './pages/Review';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';

const queryClient = new QueryClient();
function Workspace() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <p role="status" className="p-6">Opening your workspace…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.organization_id) return <WorkspaceSetup />;
  return <><main className="mx-auto min-h-dvh max-w-3xl px-4 pt-5 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-7"><Outlet /></main><BottomNavigation /></>;
}
export default function App() {
  return <QueryClientProvider client={queryClient}><ThemeProvider><LanguageProvider><BrowserRouter><AuthProvider>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<Index />} />
      <Route path="/register" element={<Register />} />
      <Route path="/auth/:path" element={<AccountRecovery />} />
      <Route path="/forgot-password" element={<Navigate to="/auth/forgot-password" replace />} />
      <Route element={<Workspace />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/examinations" element={<Examinations />} />
        <Route path="/examinations/:id/questions" element={<Questions />} />
        <Route path="/students" element={<Students />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/results" element={<Results />} />
        <Route path="/results/:id" element={<Review />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
    <Toaster />
  </AuthProvider></BrowserRouter></LanguageProvider></ThemeProvider></QueryClientProvider>;
}
