import React from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectItem, SelectTrigger, SelectValue, SelectContent } from "@/components/ui/select";
import { Table, TableHead, TableRow, TableCell, TableBody, TableHeader } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTrigger, DialogTitle } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigation } from "@tanstack/react-table";
import { STATUS_OPTIONS, STATUS_COLORS } from "@/lib/constants";
import { api } from "@/server/utils/api";
import { sql } from "@/server/utils/db";
import { useToast } from "@/components/ui/use-toast";

export default function Results() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [selectedSheet, setSelectedSheet] = useState<{ id: string; student_name: string; marks_obtained: number; total_marks: number; status: string } | null>(null);
  const [openReview, setOpenReview] = useState(false);
  const [marksheet, setMarksheet] = useState<{ pdf_url?: string; excel_url?: string } | null>(null);
  const { toast } = useToast();

  const generateMarksheet = async (answerSheetId: string) => {
    const data = await api.generateMarksheet(answerSheetId);
    setMarksheet(data);
    toast({ title: "Marksheet generated successfully", variant: "success" });
  };

  const downloadPdf = async (url: string) => {
    link.download = "marksheet.pdf";
    link.href = url;
    link.click();
  };

  const downloadExcel = async (url: string) => {
    link.download = "marksheet.xlsx";
    link.href = url;
    link.click();
  };

  const onSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    // ... form submission logic
    setOpenReview(false);
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-foreground mb-6">Results</h1>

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
            <form onSubmit={onSubmitReview} className="space-y-6">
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
    </div>
  );
}