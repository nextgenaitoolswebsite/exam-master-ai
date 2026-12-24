import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/components/ui/use-toast";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api";
import type { Examination } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  TrendingUp,
  Users,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  GraduationCap,
  School,
  Activity,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const STAT_CARDS = [
  {
    label: "total_examinations",
    value: "0",
    icon: FileText,
    color: "text-electric-blue-500",
    bg: "bg-electric-blue-500/10",
    border: "border-electric-blue-500/20",
  },
  {
    label: "total_students",
    value: "0",
    icon: Users,
    color: "text-violet-500",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
  },
  {
    label: "pending_sheets",
    value: "0",
    icon: Clock,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
  },
  {
    label: "completed_evaluations",
    value: "0",
    icon: CheckCircle2,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
  {
    label: "pending_reviews",
    value: "0",
    icon: AlertCircle,
    color: "text-rose-500",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
  },
];

export default function Dashboard() {
  const [stats, setStats] = useState<any>({
    total_examinations: 0,
    total_students: 0,
    pending_sheets: 0,
    completed_evaluations: 0,
    pending_reviews: 0,
    recent_examinations: [] as Examination[],
    recent_activities: [],
    evaluation_progress: [
      { label: "Uploaded", value: 0 },
      { label: "OCR Processing", value: 0 },
      { label: "AI Grading", value: 0 },
      { label: "Teacher Review", value: 0 },
      { label: "Approved", value: 0 },
    ],
  });
  const [loading, setLoading] = useState(true);
  const { language } = useLanguage();
  const { resolvedTheme } = useTheme();
  const { toast } = useToast();

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      // If API not available, use mock data for demo
      console.warn("Dashboard API not available, using demo data", err.message);
      setStats({
        total_examinations: 12,
        total_students: 156,
        pending_sheets: 24,
        completed_evaluations: 89,
        pending_reviews: 6,
        recent_examinations: [
          {
            id: "1",
            name: "Mid Term - Mathematics",
            institution: "Riverside High School",
            class_grade: "Grade 10",
            subject: "Mathematics",
            exam_type: "mid_term",
            exam_date: new Date().toISOString(),
            duration_minutes: 90,
            total_marks: 100,
            passing_marks: 40,
            academic_year: "2024-25",
            created_by: "user-1",
            organization_id: "org-1",
            is_published: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            id: "2",
            name: "Final Term - English",
            institution: "Riverside High School",
            class_grade: "Grade 10",
            subject: "English",
            exam_type: "final_term",
            exam_date: new Date().toISOString(),
            duration_minutes: 120,
            total_marks: 100,
            passing_marks: 40,
            academic_year: "2024-25",
            created_by: "user-1",
            organization_id: "org-1",
            is_published: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ],
        recent_activities: [],
        evaluation_progress: [
          { label: "Uploaded", value: 24 },
          { label: "OCR Processing", value: 8 },
          { label: "AI Grading", value: 15 },
          { label: "Teacher Review", value: 6 },
          { label: "Approved", value: 89 },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background py-6 px-4">
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div className="w-12 h-12 border-4 border-electric-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-muted-foreground">{t("loading", language)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">{t("dashboard", language)}</h1>
            <p className="text-muted-foreground text-sm">
              Welcome back to ExamMaster AI
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={loadDashboard} className="hidden md:flex">
              <Activity className="w-4 h-4 mr-2" />
              {t("refresh", language) || "Refresh"}
            </Button>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {STAT_CARDS.map((stat) => {
          const value = stats[stat.label as keyof typeof stats] || 0;
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className={stat.border}>
              <CardHeader className="flex flex-row items-center justify-space-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t(stat.label as keyof typeof import("@/lib/i18n").translations, language)}
                </CardTitle>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.bg} ${stat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="col-span-1 lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-medium">{t("evaluation_progress", language)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.evaluation_progress}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={2}
                  >
                    {stats.evaluation_progress.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={getStatusColor(entry.label)} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recent_activities.length > 0 ? (
                stats.recent_activities.map((activity: any) => (
                  <div key={activity.id} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-electric-blue-500/10 flex items-center justify-center text-electric-blue-500 shrink-0">
                      <Activity className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-foreground">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.created_at}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Activity className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                  <p className="text-sm text-muted-foreground">No recent activities</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Examinations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium">{t("recent_examinations", language)}</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <a href="/app/examinations">View All</a>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {stats.recent_examinations.length > 0 ? (
              stats.recent_examinations.map((exam: Examination) => (
                <div key={exam.id} className="flex items-center justify-between p-3 rounded-xl border border-border hover:bg-muted transition-colors">
                  <div className="flex-1">
                    <h3 className="font-medium text-foreground">{exam.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {exam.institution} • {exam.class_grade} • {exam.subject}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">{exam.total_marks}</p>
                    <Badge variant="outline" className="text-xs">
                      {exam.exam_type.replace("_", " ").toUpperCase()}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                <p className="text-sm text-muted-foreground">{t("no_examinations", language)}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Navigate to create examination
                  }}
                >
                  {t("create_examination", language)}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">{t("quick_actions", language)}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              onClick={() => {}}
              className="w-full flex items-center gap-3 bg-gradient-to-br from-electric-blue-500 to-violet-600 text-white rounded-xl px-4 py-3 text-left shadow-lg shadow-electric-blue-500/25"
            >
              <GraduationCap className="w-5 h-5" />
              <div>
                <div className="font-medium">{t("create_examination", language)}</div>
                <div className="text-xs opacity-80">Create a new examination</div>
              </div>
            </Button>
            <Button
              onClick={() => {}}
              className="w-full flex items-center gap-3 bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-xl px-4 py-3 text-left shadow-lg shadow-emerald-500/25"
            >
              <School className="w-5 h-5" />
              <div>
                <div className="font-medium">{t("scan_answer_sheet", language)}</div>
                <div className="text-xs opacity-80">Scan and upload answer sheets</div>
              </div>
            </Button>
            <Button
              onClick={() => {}}
              className="w-full flex items-center gap-3 bg-gradient-to-br from-rose-500 to-orange-600 text-white rounded-xl px-4 py-3 text-left shadow-lg shadow-rose-500/25"
            >
              <PieChartIcon className="w-5 h-5" />
              <div>
                <div className="font-medium">{t("view_results", language)}</div>
                <div className="text-xs opacity-80">View and approve results</div>
              </div>
            </Button>
            <Button
              onClick={() => {}}
              className="w-full flex items-center gap-3 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl px-4 py-3 text-left shadow-lg shadow-amber-500/25"
            >
              <Users className="w-5 h-5" />
              <div>
                <div className="font-medium">{t("manage_students", language)}</div>
                <div className="text-xs opacity-80">Manage student records</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function getStatusColor(label: string): string {
  const colors: Record<string, string> = {
    Uploaded: "#94A3B8",
    "OCR Processing": "#3B82F6",
    "AI Grading": "#8B5CF6",
    "Teacher Review": "#F59E0B",
    Approved: "#10B981",
    Rejected: "#EF4444",
    Failed: "#6B7280",
  };
  return colors[label] || "#6B7280";
}