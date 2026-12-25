import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/components/ui/use-toast";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api";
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Filter, CheckCircle2, Clock, AlertCircle, Edit2, RefreshCw, Download, FileText, X } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const STATUS_OPTIONS = [
  { value: "uploaded", label: "Uploaded" },
  { value: "ocr_processing", label: "OCR Processing" },
  { value: "ocr_review", label: "OCR Review" },
  { value: "ready_for_grading", label: "Ready for Grading" },
  { value: "ai_grading", label: "AI Grading" },
  { value: "provisional_result", label: "Provisional Result" },
  { value: "needs_teacher_review", label: "Needs Teacher Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const STATUS_COLORS: Record<string, string> = {
  uploaded: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
  ocr_processing: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200",
  ocr_review: "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200",
  ready_for_grading: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200",
  ai_grading: "bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-200",
  provisional_result: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200",
  needs_teacher_review: "bg-rose-100 text-rose-700 dark:bg-rose-900 dark:text-rose-200",
  approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-200",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200",
  failed: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
};

export default function Results() {
  const [answerSheets, setAnswerSheets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [openReview, setOpenReview] = useState(false);
  const [selectedSheet, setSelectedSheet] = useState<any>(null);
  const [marksheet, setMarksheet] = useState<{ pdf_url?: string; excel_url?: string } | null>(null);
  const { language } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    loadAnswerSheets();
  }, []);

  const loadAnswerSheets = async () => {
    try {
      const data = await api.getAnswerSheets({ search, limit: 50 });
      setAnswerSheets(data.data);
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to load answer sheets", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const generateMarksheet = async (answerSheetId: string) => {
    try {
      const data = await api.generateMarksheet(answerSheetId);
      setMarksheet(data);
      toast({
        title: "Success",
        description: "Marksheet generated successfully",
        variant: "default",
      });
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to generate marksheet", variant: "destructive" });
    }
  };

  const downloadPdf = (url: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = "marksheet.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadExcel = (url: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = "marksheet.xlsx";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredSheets = answerSheets.filter((sheet) => {
    const matchesSearch = sheet.student_name.toLowerCase().includes(search.toLowerCase()) ||
      sheet.roll_number.includes(search) ||
      sheet.examination_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !filterStatus || sheet.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const startGrading = async (id: string) => {
    try {
      await api.startGrading(id);
      toast({ title: "Success", description: "AI grading started" });
      loadAnswerSheets();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const revisedMarks = parseInt(formData.get("revised_marks") as string);
    const action = formData.get("action") as any;
    const comments = formData.get("teacher_comments") as string;

    try {
      await api.submitTeacherReview({
        question_evaluation_id: "eval-1",
        revised_awarded_marks: revisedMarks,
        teacher_comments: comments,
        action,
      });
      toast({ title: "Success", description: "Review submitted" });
      setOpenReview(false);
      loadAnswerSheets();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Results</h1>
            <p className="text-muted-foreground text-sm">
              Review AI evaluations and approve final results
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                if (marksheet) {
                  downloadPdf(marksheet.pdf_url!);
                  downloadExcel(marksheet.excel_url!);
                  setMarksheet(null);
                } else {
                  toast({ title: "Export", description: "No marksheet generated yet" });
                }
              }}
              variant="outline"
            >
              {marksheet ? (
                <>

                  <Download className="w-4 h-4 mr-2" /> Export
                </>

              ) : (
                <Download className="w-4 h-4 mr-2" /> Export
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by student name, roll number, or exam"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Statuses</SelectItem>
            {STATUS_OPTIONS.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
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
                  <TableHead className="w-20">Student</TableHead>
                  <TableHead>Examination</TableHead>
                  <TableHead className="text-center">Subject</TableHead>
                  <TableHead className="text-center">Marks</TableHead>
                  <TableHead className="text-center">Grade</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="w-32 text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSheets.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No answer sheets found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSheets.map((sheet) => (
                    <TableRow key={sheet.id} className="hover:bg-muted transition-colors">
                      <TableCell className="font-medium text-foreground">
                        {sheet.student_name}
                        <br />
                        <span className="text-xs text-muted-foreground">Roll: {sheet.roll_number}</span>
                      </TableCell>
                      <TableCell className="text-sm text-foreground">{sheet.examination_name}</TableCell>
                      <TableCell className="text-center text-sm">{sheet.subject}</TableCell>
                      <TableCell className="text-center text-sm">
                        {sheet.marks_obtained} / {sheet.total_marks}
                      </TableCell>
                      <TableCell className="text-center text-sm font-medium">
                        {sheet.grade}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className={STATUS_COLORS[sheet.status] || "bg-slate-100 text-slate-700"}>
                          {sheet.status.replace(/_/g, " ").toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          {sheet.status === "needs_teacher_review" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedSheet(sheet);
                                setOpenReview(true);
                              }}
                              className="p-2"
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                          )}
                          {sheet.status === "failed" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => startGrading(sheet.id)}
                              className="p-2"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                          )}
                          {sheet.status !== "approved" && sheet.status !== "rejected" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => generateMarksheet(sheet.id)}
                              className="p-2"
                            >
                              <FileText className="w-4 h-4" />
                            </Button>
                          )}

                          {/* Show marksheet download links if generated */}
                          {marksheet && marksheet.pdf_url && marksheet.excel_url && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  downloadPdf(marksheet.pdf_url);
                                  downloadExcel(marksheet.excel_url);
                                  setMarksheet(null);
                                }}
                                className="p-2"
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setMarksheet(null)}
                                className="p-2"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </>
                          )}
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

      {/* Teacher Review Dialog */}
      <Dialog open={openReview} onOpenChange={setOpenReview}>
        <DialogTrigger asChild>
          <Button variant="outline">Review</Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Teacher Review - {selectedSheet?.student_name}</DialogTitle>
            <DialogDescription>
              Review AI evaluation and approve or adjust marks
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitReview} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Original Answer Sheet</Label>
                </div>
                <div className="bg-muted p-4 rounded-xl">
                  <h3 className="text-xs font-medium text-muted-foreground mb-2">Original Answer Sheet</h3>
                  <div className="aspect-video bg-gradient-to-br from-navy-900 to-navy-800 rounded-lg flex items-center justify-center">
                    <FileText className="w-12 h-12 text-navy-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>OCR Extracted Text</Label>
                  <div className="bg-background border border-border rounded-lg p-3 h-32 overflow-y-auto text-sm text-foreground">
                    The student answered question 1 by solving the quadratic equation...
                    <br />
                    Question 2: The student described the process of photosynthesis...
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>AI Awarded Marks</Label>
                  <div className="text-2xl font-bold text-foreground">
                    {selectedSheet?.marks_obtained} / {selectedSheet?.total_marks}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Confidence Score</Label>
                  <div className="flex items-center gap-2">
                    <Progress value={85} className="h-2" />
                    <span className="text-sm text-muted-foreground">85%</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>AI Explanation</Label>
                  <div className="bg-muted p-3 rounded-lg text-sm text-foreground">
                    The student demonstrated understanding of key concepts but missed step 3 in the calculation.
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Your Revised Marks</Label>
              <Input
                type="number"
                name="revised_marks"
                defaultValue={selectedSheet?.marks_obtained}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Action</Label>
              <Select name="action" defaultValue="approved">
                <SelectTrigger>
                  <SelectValue placeholder="Select action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="approved">Approve Marks</SelectItem>
                  <SelectItem value="marks_changed">Change Marks</SelectItem>
                  <SelectItem value="rejected">Reject Evaluation</SelectItem>
                  <SelectItem value="re_evaluation_requested">Request Re-evaluation</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Teacher Comments</Label>
              <Textarea name="teacher_comments" placeholder="Add your comments..." rows={3} />
            </div>

            <DialogFooter>
              <Button type="button" onClick={() => setOpenReview(false)} variant="outline">
                Cancel
              </Button>
              <Button type="submit" className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white">
                Submit Review
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}