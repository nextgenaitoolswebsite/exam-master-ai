import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/components/ui/use-toast";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api";
import type { Examination, ExamType } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, FileText, School, GraduationCap, Clock, Trash2, Edit2, Search, Filter } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const EXAM_TYPES: { value: ExamType; label: string }[] = [
  { value: "mid_term", label: "Mid Term" },
  { value: "final_term", label: "Final Term" },
  { value: "unit_test", label: "Unit Test" },
  { value: "mock_test", label: "Mock Test" },
  { value: "board_exam", label: "Board Exam" },
  { value: "other", label: "Other" },
];

const SUBJECTS = [
  "Bengali", "English", "Arabic", "Hindi", "Urdu",
  "Mathematics", "Physics", "Chemistry", "Biology", "General Science",
  "ICT", "History", "Geography", "Civics", "Economics",
  "Accounting", "Business Studies", "Computer Science", "Programming",
];

export default function Examinations() {
  const [examinations, setExaminations] = useState<Examination[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Examination | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const { language } = useLanguage();
  const { resolvedTheme } = useTheme();
  const { toast } = useToast();

  useEffect(() => {
    loadExaminations();
  }, []);

  const loadExaminations = async () => {
    try {
      const data = await api.getExaminations({ search, limit: 50 });
      setExaminations(data.data);
    } catch (err: any) {
      console.warn("Using demo data", err.message);
      setExaminations([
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
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const examData = {
      name: formData.get("name") as string,
      institution: formData.get("institution") as string,
      class_grade: formData.get("class_grade") as string,
      subject: formData.get("subject") as string,
      exam_type: formData.get("exam_type") as ExamType,
      exam_date: formData.get("exam_date") as string,
      duration_minutes: parseInt(formData.get("duration_minutes") as string),
      total_marks: parseInt(formData.get("total_marks") as string),
      passing_marks: parseInt(formData.get("passing_marks") as string),
      academic_year: formData.get("academic_year") as string,
      instructions: formData.get("instructions") as string,
    };

    try {
      if (editing) {
        await api.updateExamination(editing.id, examData);
        toast({ title: "Success", description: "Examination updated" });
      } else {
        await api.createExamination(examData);
        toast({ title: "Success", description: "Examination created" });
      }
      setOpen(false);
      setEditing(null);
      loadExaminations();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t("delete_confirm", language))) return;
    setDeleting(id);
    try {
      await api.deleteExamination(id);
      toast({ title: "Success", description: "Examination deleted" });
      loadExaminations();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setDeleting(null);
    }
  };

  const filteredExams = examinations.filter((exam) => {
    const matchesSearch = exam.name.toLowerCase().includes(search.toLowerCase()) ||
      exam.subject.toLowerCase().includes(search.toLowerCase());
    const matchesType = !filterType || exam.exam_type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{t("examinations", language)}</h1>
            <p className="text-muted-foreground text-sm">
              Manage your examinations and question papers
            </p>
          </div>
          <Button
            onClick={() => { setEditing(null); setOpen(true); }}
            className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white shadow-lg shadow-electric-blue-500/25"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t("create_examination", language)}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t("search", language)}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Types</SelectItem>
            {EXAM_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">{t("examination_name", language)}</TableHead>
                  <TableHead>{t("institution", language)}</TableHead>
                  <TableHead className="text-center">{t("subject", language)}</TableHead>
                  <TableHead className="text-center">{t("class_grade", language)}</TableHead>
                  <TableHead className="text-center">{t("exam_type", language)}</TableHead>
                  <TableHead className="text-center">{t("total_marks", language)}</TableHead>
                  <TableHead className="text-center">{t("exam_date", language)}</TableHead>
                  <TableHead className="w-24 text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExams.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      {t("no_examinations", language)}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredExams.map((exam) => (
                    <TableRow key={exam.id} className="hover:bg-muted transition-colors">
                      <TableCell className="font-medium text-foreground">{exam.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{exam.institution}</TableCell>
                      <TableCell className="text-center text-sm">{exam.subject}</TableCell>
                      <TableCell className="text-center text-sm">{exam.class_grade}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="text-xs">
                          {exam.exam_type.replace("_", " ").toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center text-sm font-medium">{exam.total_marks}</TableCell>
                      <TableCell className="text-center text-sm text-muted-foreground">
                        {new Date(exam.exam_date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => { setEditing(exam); setOpen(true); }}
                            className="p-2"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(exam.id)}
                            disabled={deleting === exam.id}
                            className="p-2"
                          >
                            {deleting === exam.id ? (
                              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">Add Examination</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? t("edit_examination", language) : t("create_examination_title", language)}</DialogTitle>
            <DialogDescription>
              Fill in the examination details below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("examination_name", language)}</Label>
                <Input
                  name="name"
                  defaultValue={editing?.name || ""}
                  placeholder="e.g. Mid Term Examination"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>{t("institution", language)}</Label>
                <Input
                  name="institution"
                  defaultValue={editing?.institution || ""}
                  placeholder="School/College Name"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("class_grade", language)}</Label>
                <Input
                  name="class_grade"
                  defaultValue={editing?.class_grade || ""}
                  placeholder="e.g. Grade 10"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>{t("subject", language)}</Label>
                <Select name="subject" defaultValue={editing?.subject || ""}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUBJECTS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("exam_type", language)}</Label>
                <Select name="exam_type" defaultValue={editing?.exam_type || "mid_term"}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {EXAM_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{t("exam_date", language)}</Label>
                <Input type="date" name="exam_date" defaultValue={editing?.exam_date?.split("T")[0] || ""} required />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("duration", language)}</Label>
                <Input type="number" name="duration_minutes" defaultValue={editing?.duration_minutes || 90} placeholder="90" required />
              </div>
              <div className="space-y-2">
                <Label>{t("total_marks", language)}</Label>
                <Input type="number" name="total_marks" defaultValue={editing?.total_marks || 100} placeholder="100" required />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t("passing_marks", language)}</Label>
                <Input type="number" name="passing_marks" defaultValue={editing?.passing_marks || 40} placeholder="40" required />
              </div>
              <div className="space-y-2">
                <Label>{t("academic_year", language)}</Label>
                <Input name="academic_year" defaultValue={editing?.academic_year || "2024-25"} placeholder="2024-25" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{t("instructions", language)}</Label>
              <textarea
                name="instructions"
                defaultValue={editing?.instructions || ""}
                placeholder="Special instructions for students..."
                className="h-24 w-full rounded-xl border border-input bg-background p-3 text-sm focus:ring-2 focus:ring-ring transition-colors"
                rows={4}
              />
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setOpen(false)} variant="outline">
                {t("cancel", language)}
              </Button>
              <Button type="submit" className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white">
                {t("save", language)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}