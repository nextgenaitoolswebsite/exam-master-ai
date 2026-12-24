import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/i18n";
import {
  LayoutDashboard,
  FileText,
  Camera,
  BarChart3,
  User,
  Bell,
} from "lucide-react";

const NAV_ITEMS = [
  { path: "/app/dashboard", label: "dashboard", icon: LayoutDashboard },
  { path: "/app/examinations", label: "examinations", icon: FileText },
  { path: "/app/scan", label: "scan", icon: Camera },
  { path: "/app/results", label: "results", icon: BarChart3 },
  { path: "/app/profile", label: "profile", icon: User },
] as const;

export function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language } = useLanguage();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 border-t border-border bg-background/95 backdrop-blur-md z-50">
      <div className="max-w-5xl mx-auto px-4 h-full flex items-center justify-between">
        <div className="flex gap-2">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.path);
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center w-12 h-full gap-1 rounded-xl transition-all duration-200 ${
                  active
                    ? "bg-electric-blue-600 text-white shadow-lg shadow-electric-blue-500/30"
                    : "text-muted-foreground hover:bg-secondary hover:text-primary"
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? "" : "opacity-70"}`} />
                <span className={`text-[10px] font-medium ${active ? "font-bold" : ""}`}>
                  {t(item.label, language)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            aria-label="Notifications"
            onClick={() => navigate("/app/notifications")}
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-primary transition-all"
          >
            <Bell className="w-5 h-5" />
          </button>

        </div>
      </div>

    </div>
  );
}