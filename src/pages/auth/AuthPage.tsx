import { AuthView, NeonAuthUIProvider } from "@neondatabase/auth/react";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { authClient } from "@/lib/auth-client";
import { useTheme } from "@/contexts/ThemeContext";
import "./auth.css";

export default function AuthPage() {
  const { path = "sign-in" } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  return (
    <NeonAuthUIProvider authClient={authClient} defaultTheme={theme} credentials={{ forgotPassword: true }} navigate={(href) => navigate(href)}
      replace={(href) => navigate(href, { replace: true })} Link={({ href, ...props }) => <Link to={href} {...props} />}>
      <main className="exam-auth grid min-h-screen place-items-center bg-navy-900 px-4 py-10 text-white">
        <div className="w-full max-w-md">
          <div className="mb-6 rounded-[1.75rem] border border-blue-200/20 bg-navy-800 px-6 py-7">
            <span className="inline-grid size-12 place-items-center rounded-2xl bg-electric-blue-600 text-white"><GraduationCap className="size-7" /></span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight">ExamMaster AI</h1>
            <p className="mt-2 text-sm text-blue-100">A private workspace for exams and answer sheets.</p>
          </div>
          <div className="exam-auth-card rounded-[1.75rem] border border-blue-100 bg-white p-5 text-navy-900 shadow-xl sm:p-7">
            <AuthView path={path} redirectTo="/" />
          </div>
          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-blue-100"><ShieldCheck className="size-4" /> Secured by Neon Auth</p>
        </div>
      </main>
    </NeonAuthUIProvider>
  );
}
