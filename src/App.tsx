import AuthPage from "./pages/auth/AuthPage";
import { WorkspaceGate } from "@/components/WorkspaceGate";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { BottomNavigation } from "@/components/BottomNavigation";
import NotFound from "./pages/NotFound";
import Dashboard from "./pages/Dashboard";
import Examinations from "./pages/Examinations";
import Scan from "./pages/Scan";
import Results from "./pages/Results";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";
import Students from "./pages/Students";
import Questions from "./pages/Questions";

const queryClient = new QueryClient();

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <p role="status" className="p-6 text-center text-muted-foreground">Checking your session…</p>;
  if (!isAuthenticated) return <Navigate to="/auth/sign-in" replace />;
  return <>{children}</>;
}

function AppWithNav() {
  return (
    <>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/examinations" element={<Examinations />} />
        <Route path="/examinations/:examinationId/questions" element={<Questions />} />
        <Route path="/students" element={<Students />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/results" element={<Results />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="*" element={<Navigate to="/app/dashboard" replace />} />
      </Routes>
      <BottomNavigation />
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <ThemeProvider>
        <LanguageProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/auth/:path" element={<AuthPage />} />
                <Route path="/login" element={<Navigate to="/auth/sign-in" replace />} />
                <Route path="/register" element={<Navigate to="/auth/sign-up" replace />} />
                <Route path="/forgot-password" element={<Navigate to="/auth/forgot-password" replace />} />
                <Route path="/" element={<RequireAuth><Navigate to="/app/dashboard" replace /></RequireAuth>} />
                <Route path="/app/*" element={<RequireAuth><WorkspaceGate><AppWithNav /></WorkspaceGate></RequireAuth>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
        </LanguageProvider>
      </ThemeProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;