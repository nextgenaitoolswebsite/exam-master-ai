import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/components/ui/use-toast";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api";
import type { Student } from "@/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, User, Search, Edit2, Trash2, Upload, FileUpload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { language } = useLanguage();
  const { toast } = useToast();

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const data = await api.getStudents({ search, limit: 50 });
      setStudents(data.data);
    } catch (err: any) {
      console.warn("Using demo data", err.message);
      setStudents([
        {
          id: "1",
          organization_id: "org-1",
          student_id: "STU001",
          name: "Rahim Ahmed",
          father_name: "Karim Ahmed",
          mother_name: "Aisha Ahmed",
          class_grade: "Grade 10",
          section: "A",
          roll_number: "101",
          email: "rahim@school.edu",
          phone: "+8801712345678",
          photo_url: "",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          id: "2",
          organization_id: "org-1",
          student_id: "STU002",
          name: "Sumona Das",
          father_name: "Ratan Das",
          mother_name: "Priya Das",
          class_grade: "Grade 10",
          section: "A",
          roll_number: "102",
          email: "sumona@school.edu",
          phone: "+8801712345679",
          photo_url: "",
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
    const studentData = {
      student_id: formData.get("student_id") as string,
      name: formData.get("name") as string,
      father_name: formData.get("father_name") as string,
      mother_name: formData.get("mother_name") as string,
      class_grade: formData.get("class_grade") as string,
      section: formData.get("section") as string,
      roll_number: formData.get("roll_number") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
    };

    try {
      await api.createStudent(studentData);
      toast({ title: "Success", description: "Student added" });
      setOpen(false);
      loadStudents();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.includes(search) ||
    s.student_id.includes(search)
  );

  return (
    <div className="min-h-screen bg-background p-4 pb-24">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Students</h1>
            <p className="text-muted-foreground text-sm">
              Manage student records and roll numbers
            </p>
          </div>
          <Button
            onClick={() => setOpen(true)}
            className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white shadow-lg shadow-electric-blue-500/25"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Student
          </Button>
        </div>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, roll number, or student ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <Card>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Student ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead className="text-center">Roll Number</TableHead>
                  <TableHead className="text-center">Class / Section</TableHead>
                  <TableHead className="text-center">Contact</TableHead>
                  <TableHead className="w-24 text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No students found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((student) => (
                    <TableRow key={student.id} className="hover:bg-muted transition-colors">
                      <TableCell className="font-medium text-foreground">{student.student_id}</TableCell>
                      <TableCell className="font-medium text-foreground">{student.name}</TableCell>
                      <TableCell className="text-center text-sm">{student.roll_number}</TableCell>
                      <TableCell className="text-center text-sm text-muted-foreground">
                        {student.class_grade} / {student.section}
                      </TableCell>
                      <TableCell className="text-center text-sm text-muted-foreground">
                        {student.phone || "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Button variant="outline" size="sm" className="p-2">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="destructive" size="sm" className="p-2">
                            <Trash2 className="w-4 h-4" />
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline">Add Student</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Student</DialogTitle>
            <DialogDescription>Enter student information for examination evaluation.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Student ID</Label>
                <Input name="student_id" placeholder="STU001" required />
              </div>
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input name="name" placeholder="Rahim Ahmed" required />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Father's Name</Label>
                <Input name="father_name" placeholder="Karim Ahmed" />
              </div>
              <div className="space-y-2">
                <Label>Mother's Name</Label>
                <Input name="mother_name" placeholder="Aisha Ahmed" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Class / Grade</Label>
                <Input name="class_grade" placeholder="Grade 10" required />
              </div>
              <div className="space-y-2">
                <Label>Section</Label>
                <Input name="section" placeholder="A" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Roll Number</Label>
                <Input name="roll_number" placeholder="101" required />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" name="email" placeholder="student@school.edu" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input name="phone" placeholder="+8801712345678" />
            </div>
            <DialogFooter>
              <Button type="button" onClick={() => setOpen(false)} variant="outline">
                Cancel
              </Button>
              <Button type="submit" className="bg-electric-blue-600 hover:bg-electric-blue-500 text-white">
                Save Student
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}