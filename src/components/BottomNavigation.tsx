import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { t } from "@/lib/i18n";
import {
  LayoutDashboard,
  FileText,
  Camera,
  BarChart3,
  User,
  LogOut,
  Bell,
} from "lucide-react";

const NAV_ITEMS = [
  { path: "/dashboard", label: "dashboard", icon: LayoutDashboard },
  { path: "/examinations", label: "examinations", icon: FileText },
  { path: "/scan", label: "scan", icon: Camera },
  { path: "/results", label: "results", icon: BarChart3 },
  { path: "/profile", label: "profile", icon: User },
];

export function BottomNavigation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, t: translate } = useLanguage();
  const [showLogout, setShowLogout] = useState(false);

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
                  {t(item.label as keyof typeof import("@/lib/i18n").translations)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/notifications")}
            className="relative w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-secondary hover:text-primary transition-all"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full border-2 border-background"></span>
          </button>
          <button
            onClick={() => setShowLogout(true)}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {showLogout && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowLogout(false)} />
          <div className="bg-card rounded-2xl p-6 shadow-2xl w-full max-w-sm border border-border relative z-10">
            <h3 className="font-semibold text-foreground mb-2">Logout</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Are you sure you want to logout?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogout(false)}
                className="flex-1 py-3 rounded-xl border border-border text-muted-foreground hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem("exammaster_token");
                  localStorage.removeItem("exammaster_user");
                  window.location.href = "/login";
                }}
                className="flex-1 py-3 rounded-xl bg-destructive text-white font-medium hover:bg-destructive/90 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}