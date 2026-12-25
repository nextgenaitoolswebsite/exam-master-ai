import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/components/ui/use-toast";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api";
import type { Question, QuestionType } from "@/types";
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
import { Textarea } from "@/components/ui/textarea";
import { Plus, FileText, Key, List, PlusCircle, Trash2, Edit2, Upload, FileUpload } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: "mcq", label: "Multiple Choice" },
  { value: "short_answer", label: "Short Answer" },
  { value: "descriptive", label: "Descriptive" },
  { value: "mathematics", label: "Mathematics" },
  { value: "science", label: "Science" },
];

export default function Questions({ examinationId }: { examinationId: string }) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Question | null>(null);
  const [subQuestions, setSubQuestions] = useState<{ label: string; text: string; marks: number }[]>([]);
  const { language } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    loadQuestions();
  }, [examinationId]);

  const loadQuestions = async () => {
    try {
      const data = await api.getQuestions(examinationId);
      setQuestions(data);
    } catch (err: any) {
      toast({ title: "Error", description: err.message || "Failed to load questions", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const addSubQuestion = () => {
    setSubQuestions([...subQuestions, { label: "", text: "", marks: 0 }]);
  };

  const removeSubQuestion = (index: number) => {
    setSubQuestions(subQuestions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const questionData = {
      examination_id: examinationId,
      question_number: parseInt(formData.get("question_number") as string),
      question_text: formData.get("question_text") as string,
      question_type: formData.get("question_type") as QuestionType,
      max_marks: parseInt(formData.get("max_marks") as string),
      correct_answer: formData.get("correct_answer") as string,
      subquestions: subQuestions.map(sq => ({
        sub_question_label: sq.label,
        sub_question_text: sq.text,
        max_marks: parseInt(sq.marks),
      })),
    };

    try {
      if (editing) {
        await api.updateQuestion(editing.id, questionData);
        toast({ title: "Success", description: "Question updated" });
      } else {
        await api.createQuestion(questionData);
        toast({ title: "Success", description: "Question created" });
      }
      setOpen(false);
      setEditing(null);
      setSubQuestions([]);
      loadQuestions();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const totalMarks = questions.reduce((sum, q) => sum + q.max_marks, 0);

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Questions & Answer Key</h1>
            <p className="text-muted-foreground text-sm">
              Manage questions, answers, and marking rubrics
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              Total Marks: {totalMarks}
            </Badge>
            <Button
              onClick={() => { setEditing(null); setSubQuestions([]); setOpen(true); }}
              className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white shadow-lg shadow-electric-blue-500/25"
            >
              <Plus className="w-4 h-4 mr-2" /> Add Question
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Questions List */}
        <Card className="col-span-1 md:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Questions List</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {questions.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                  <p className="text-sm text-muted-foreground">No questions added yet</p>
                </div>
              ) : (
                questions.map((q) => (
                  <div key={q.id} className="p-3 rounded-xl border border-border hover:bg-muted transition-colors">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-electric-blue-600 bg-electric-blue-500/10 px-2 py-1 rounded">
                        Q{q.question_number}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {q.question_type.replace("_", " ")}
                      </Badge>
                    </div>
                    <p className="text-sm text-foreground mb-2">{q.question_text}</p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{q.max_marks} marks</span>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm" onClick={() => { setEditing(q); setOpen(true); }} className="p-1.5">
                          <Edit2 className="w-3 h-3" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => {}} className="p-1.5">
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Create/Edit Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">
              {editing ? "Edit Question" : "Add Question"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Question Number</Label>
                <Input
                  type="number"
                  name="question_number"
                  defaultValue={editing?.question_number || questions.length + 1}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Question Text</Label>
                <Textarea
                  name="question_text"
                  defaultValue={editing?.question_text || ""}
                  placeholder="Enter the question text..."
                  rows={3}
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Question Type</Label>
                  <Select name="question_type" defaultValue={editing?.question_type || "short_answer"}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      {QUESTION_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.label}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Maximum Marks</Label>
                  <Input type="number" name="max_marks" defaultValue={editing?.max_marks || 5} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Correct Answer / Answer Key</Label>
                <Textarea
                  name="correct_answer"
                  defaultValue={editing?.correct_answer || ""}
                  placeholder="Enter the correct answer..."
                  rows={3}
                />
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-foreground">Subquestions</span>
                  <Button variant="outline" size="sm" onClick={addSubQuestion} className="p-1.5">
                    <PlusCircle className="w-3 h-3" />
                  </Button>
                </div>
                <div className="space-y-2">
                  {subQuestions.map((sq, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        placeholder="Label (e.g. a)"
                        value={sq.label}
                        onChange={(e) => {
                          const newSQs = [...subQuestions];
                          newSQs[index].label = e.target.value;
                          setSubQuestions(newSQs);
                        }}
                        className="w-20"
                      />
                      <Input
                        placeholder="Sub-question text"
                        value={sq.text}
                        onChange={(e) => {
                          const newSQs = [...subQuestions];
                          newSQs[index].text = e.target.value;
                          setSubQuestions(newSQs);
                        }}
                        className="flex-1"
                      />
                      <Input
                        type="number"
                        placeholder="Marks"
                        value={sq.marks}
                        onChange={(e) => {
                          const newSQs = [...subQuestions];
                          newSQs[index].marks = e.target.value;
                          setSubQuestions(newSQs);
                        }}
                        className="w-20"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => removeSubQuestion(index)}
                        className="p-1.5"
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <CardFooter>
                <Button type="button" onClick={() => setOpen(false)} variant="outline">
                  Cancel
                </Button>
                <Button type="submit" className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white">
                  Save Question
                </Button>
              </CardFooter>
            </form>
          </CardContent>
        </Card>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">Add Question</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Question" : "Add Question"}</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}