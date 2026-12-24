import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, ArrowLeft, CheckCircle2 } from "lucide-react";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { resetPassword } = useAuth();
  const { language } = useLanguage();
  const { toggleTheme } = useTheme();

  const token = searchParams.get("token") || "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      toast({
        title: t("error", language),
        description: t("required_field", language),
        variant: "destructive",
      });
      return;
    }
    if (password !== confirmPassword) {
      toast({
        title: t("error", language),
        description: t("password_mismatch", language),
        variant: "destructive",
      });
      return;
    }
    if (password.length < 6) {
      toast({
        title: t("error", language),
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    try {
      await resetPassword(token, password);
      setResetComplete(true);
      toast({
        title: t("success", language),
        description: "Password reset successfully",
      });
    } catch (err: any) {
      toast({
        title: t("error", language),
        description: err.message || "Failed to reset password",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (resetComplete) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-b from-navy-900 via-navy-800 to-navy-700 px-4 pb-20 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 mb-6">
              <CheckCircle2 className="w-8 h-8 text-green-400" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              Password Reset Complete
            </h1>
            <p className="text-navy-100 text-sm">
              Your password has been reset successfully. You can now log in.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl p-8 text-center">
            <Button
              onClick={() => navigate("/login")}
              className="w-full bg-electric-blue-600 hover:bg-electric-blue-500 text-white font-semibold py-4 rounded-xl transition-all"
            >
              Go to Login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-navy-900 via-navy-800 to-navy-700 px-4 pb-20 flex items-center justify-center">
      <div className="w-full max-w-md">
        <nav className="mb-8">
          <button
            onClick={() => navigate("/login")}
            className="flex items-center gap-2 text-navy-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t("back", language)}</span>
          </button>
        </nav>

        <div className="text-center mb-10">
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">
            {t("reset_password", language)}
          </h1>
          <p className="text-navy-100 text-sm">
            Create a new password for your account
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <Lock className="w-4 h-4 text-electric-blue-400" />
                {t("new_password", language)}
              </Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-white/10 border border-white/30 text-white placeholder-navy-400 focus:ring-electric-blue-500 focus:border-electric-blue-500 rounded-xl transition-all"
                required
              />
            </div>

            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <Lock className="w-4 h-4 text-electric-blue-400" />
                {t("confirm_password_label", language)}
              </Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-white/10 border border-white/30 text-white placeholder-navy-400 focus:ring-electric-blue-500 focus:border-electric-blue-500 rounded-xl transition-all"
                required
              />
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
                  {t("resetting", language) || "Resetting..."}
                </span>
              ) : (
                t("reset_password", language)
              )}
            </Button>
          </form>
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