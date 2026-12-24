import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Mail as MailIcon,
  Lock as LockIcon,
} from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { login } = useAuth();
  const { language } = useLanguage();
  const { toggleTheme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: t("error", language),
        description: t("enter_password", language),
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    try {
      await login(email, password);
      toast({
        title: t("success", language),
        description: "Welcome back!",
      });
    } catch (err: any) {
      toast({
        title: t("error", language),
        description: err.message || t("invalid_email", language),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-b from-navy-900 via-navy-800 to-navy-700 px-4 pb-20">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 mb-6 shadow-lg">
            <div className="w-8 h-8 bg-electric-blue-500 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight mb-2">ExamMaster AI</h1>
          <p className="text-navy-100 text-sm">
            {t("login_to_account", language)}
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <MailIcon className="w-4 h-4 text-electric-blue-400" />
                {t("email", language)}
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-300" />
                <Input
                  type="email"
                  placeholder="name@school.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-white/10 border border-white/30 text-white placeholder-navy-400 focus:ring-electric-blue-500 focus:border-electric-blue-500 rounded-xl transition-all"
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <LockIcon className="w-4 h-4 text-electric-blue-400" />
                {t("password", language)}
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy-300" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-white/10 border border-white/30 text-white placeholder-navy-400 focus:ring-electric-blue-500 focus:border-electric-blue-500 rounded-xl transition-all pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-300 hover:text-white transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-navy-200 text-sm cursor-pointer">
                <input type="checkbox" className="rounded border-white/30 text-electric-blue-500 focus:ring-electric-blue-500" />
                <span>Remember me</span>
              </label>
              <a href="/forgot-password" className="text-electric-blue-400 text-sm font-medium hover:text-electric-blue-300 transition-colors">
                {t("forgot_password", language)}
              </a>
            </div>

            <Button
              type="submit"
              className="w-full bg-electric-blue-600 hover:bg-electric-blue-500 text-white font-semibold py-4 rounded-xl shadow-lg shadow-electric-blue-500/25 transition-all transform active:scale-[0.98] disabled:opacity-70"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t("logging_in", language) || "Signing in..."}
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  {t("login", language)}
                  <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/20"></span>
              </div>
              <span className="relative flex justify-center text-xs uppercase tracking-wider text-navy-300 bg-gradient-to-b from-navy-900 via-navy-800 to-navy-700 px-2">
                Or continue with
              </span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="w-full border-white/30 text-navy-100 hover:bg-white/10 transition-all"
                onClick={() => {
                  toast({
                    title: "Google Sign-in",
                    description: "Coming soon - configure OAuth provider in settings",
                  });
                }}
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"></path>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"></path>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12c0 1.77.43 3.45 1.18 4.84l3.66-2.75z"></path>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07h3.66c.87-2.6 3.3-4.53 6.16-4.53z"></path>
                </svg>
                Google
              </Button>
              <Button
                variant="outline"
                className="w-full border-white/30 text-navy-100 hover:bg-white/10 transition-all"
                onClick={() => {
                  toast({
                    title: "Apple Sign-in",
                    description: "Coming soon - configure OAuth provider in settings",
                  });
                }}
              >
                <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M18.86 2.28c-2.64-.52-5.36.78-7.28 3.02-1.08 1.26-1.6 2.8-1.6 4.42s.52 3.16 1.6 4.42c1.92 2.24 4.64 3.54 7.28 3.02 2.64-.52 4.36-2.82 4.36-5.44s-1.72-4.92-4.36-5.44zM12 2.28c-3.32 0-6.28 1.54-7.84 4.02-1.08 1.66-1.6 3.54-1.6 5.44s.52 3.78 1.6 5.44c1.56 2.48 4.52 4.02 7.84 4.02s6.28-1.54 7.84-4.02c1.08-1.66 1.6-3.54 1.6-5.44s-.52-3.78-1.6-5.44c-1.56-2.48-4.52-4.02-7.84-4.02zM12 21.72c-3.32 0-6.28-1.54-7.84-4.02-1.08-1.66-1.6-3.54-1.6-5.44s.52-3.78 1.6-5.44c1.56-2.48 4.52-4.02 7.84-4.02s6.28 1.54 7.84 4.02c1.08 1.66 1.6 3.54 1.6 5.44s-.52 3.78-1.6 5.44c-1.56 2.48-4.52 4.02-7.84 4.02z"></path>
                </svg>
                Apple
              </Button>
            </div>
          </div>

          <p className="mt-8 text-center text-navy-200 text-sm">
            {t("dont_have_account", language)}{" "}
            <a href="/register" className="text-electric-blue-400 font-medium hover:text-electric-blue-300 transition-colors">
              {t("register", language)}
            </a>
          </p>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={toggleTheme}
            className="text-navy-300 hover:text-white transition-colors text-sm"
          >
            {t("theme", language)}: {t("dark_mode", language)}
          </button>
        </div>
      </div>
    </div>
  );
}