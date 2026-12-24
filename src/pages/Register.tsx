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
import { Select } from "@/components/ui/select";
import { SelectTrigger, SelectContent, SelectValue, SelectItem } from "@/components/ui/select";
import {
  User as UserIcon,
  Mail,
  Lock,
  Building2,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";
import type { UserRole } from "@/types";

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "super_admin", label: "Super Admin" },
  { value: "org_admin", label: "Organization Admin" },
  { value: "head_examiner", label: "Head Examiner" },
  { value: "teacher", label: "Teacher" },
  { value: "examiner", label: "Examiner" },
  { value: "reviewer", label: "Reviewer" },
];

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    organization_name: "",
    role: "teacher" as UserRole,
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { register } = useAuth();
  const { language } = useLanguage();
  const { toggleTheme } = useTheme();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast({
        title: t("error", language),
        description: t("required_field", language),
        variant: "destructive",
      });
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast({
        title: t("error", language),
        description: t("password_mismatch", language),
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone || undefined,
        organization_name: formData.organization_name || undefined,
        role: formData.role,
      });
      toast({
        title: t("success", language),
        description: "Account created successfully",
      });
      navigate("/dashboard");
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
    <div className="min-h-screen w-full bg-gradient-to-b from-navy-900 via-navy-800 to-navy-700 px-4 pb-20">
      <nav className="w-full max-w-md mx-auto">
        <button
          onClick={() => navigate("/login")}
          className="flex items-center gap-2 text-navy-300 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t("back", language)}</span>
        </button>
      </nav>

      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 mb-6 shadow-lg">
            <div className="w-8 h-8 bg-electric-blue-500 rounded-lg flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight mb-2">
            {t("create_account", language)}
          </h1>
          <p className="text-navy-100 text-sm">
            Join ExamMaster AI and start evaluating answer sheets
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-electric-blue-400" />
                {t("full_name", language)}
              </Label>
              <Input
                type="text"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-white/10 border border-white/30 text-white placeholder-navy-400 focus:ring-electric-blue-500 focus:border-electric-blue-500 rounded-xl transition-all"
                required
              />
            </div>

            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <Mail className="w-4 h-4 text-electric-blue-400" />
                {t("email", language)}
              </Label>
              <Input
                type="email"
                placeholder="name@school.edu"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-white/10 border border-white/30 text-white placeholder-navy-400 focus:ring-electric-blue-500 focus:border-electric-blue-500 rounded-xl transition-all"
                required
              />
            </div>

            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <Lock className="w-4 h-4 text-electric-blue-400" />
                {t("password", language)}
              </Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="bg-white/10 border border-white/30 text-white placeholder-navy-400 focus:ring-electric-blue-500 focus:border-electric-blue-500 rounded-xl transition-all"
                required
              />
            </div>

            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <Building2 className="w-4 h-4 text-electric-blue-400" />
                {t("organization_name", language)}
              </Label>
              <Input
                type="text"
                placeholder="School or Institution Name"
                value={formData.organization_name}
                onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
                className="bg-white/10 border border-white/30 text-white placeholder-navy-400 focus:ring-electric-blue-500 focus:border-electric-blue-500 rounded-xl transition-all"
              />
            </div>

            <div className="space-y-4">
              <Label className="text-navy-100 text-sm font-medium flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-electric-blue-400" />
                {t("role", language)}
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value })}
              >
                <SelectTrigger className="bg-white/10 border border-white/30 text-white rounded-xl">
                  <SelectValue placeholder={t("select_role", language)} />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="bg-navy-800/50 rounded-2xl p-4 border border-navy-700/50">
              <h3 className="text-navy-100 text-sm font-semibold mb-2">
                {t("register_as", language)}
              </h3>
              <p className="text-navy-300 text-xs leading-relaxed">
                Choose your role carefully. Your role determines what you can access in ExamMaster AI.
                Super Admin and Organization Admin can manage all data. Teachers can create examinations
                and evaluate answer sheets. Examiners and Reviewers have view and limited edit access.
              </p>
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
                  {t("creating", language) || "Creating account..."}
                </span>
              ) : (
                t("create_account", language)
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-navy-200 text-sm">
            {t("already_have_account", language)}{" "}
            <a href="/login" className="text-electric-blue-400 font-medium hover:text-electric-blue-300 transition-colors">
              {t("login", language)}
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