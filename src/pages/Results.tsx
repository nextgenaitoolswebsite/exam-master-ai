import { Search, Filter, CheckCircle2, Clock, AlertCircle, Edit2, RefreshCw, Download, FileText } from "lucide-react";
import { useState, useEffect } from "react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableCell, TableCaption } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function Results() {
  const [examinations, setExaminations] = useState<string[]>([]);
  const [selectedExamination, setSelectedExamination] = useState<string | null>(null);
  const [students, setStudents] = useState<Array<{ id: string; name: string; student_id: string }>>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [resultsData, setResultsData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchExaminations();
    fetchStudents();
  }, []);

  const fetchExaminations = async () => {
    try {
      const response = await api.get("/api/examinations");
      setExaminations(response.data.map((exam: any) => exam.id));
    } catch (error) {
      console.error("Failed to fetch examinations:", error);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await api.get("/api/students");
      setStudents(response.data);
    } catch (error) {
      console.error("Failed to fetch students:", error);
    }
  };

  const handleExport = async () => {
    if (!selectedExamination || selectedStudents.length === 0) {
      toast({
        title: "Error",
        description: "Please select an examination and students",
        variant: "destructive",
      });
      return;
    }

    setExporting(true);
    try {
      const response = await api.post("/api/results/export", {
        examinationId: selectedExamination,
        studentIds: selectedStudents,
      });

      const pdf = new jsPDF();
      const pageWidth = pdf.getPageWidth();
      const margin = 20;
      const usableWidth = pageWidth - margin * 2;

      // Title
      pdf.setFontSize(18);
      pdf.setFont("helvetica", "bold");
      pdf.text(`Mark Sheet - ${selectedExamination}`, margin, margin);

      // Headers
      const headers = ["Roll Number", "Student Name", "Total Marks", "Marks Obtained", "Percentage", "Grade"];
      const headerY = margin + 10;

      pdf.setFontSize(10);
      pdf.setFont("helvetica", "bold");

      let x = margin;
      headers.forEach((header, index) => {
        pdf.text(header, x, headerY);
        x += usableWidth / headers.length;
      });

      // Data rows
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");

      let rowY = headerY + 8;
      resultsData.forEach((row: any, index: number) => {
        if (rowY > pdf.getPageHeight() - margin) {
          pdf.addPage();
          rowY = margin + 10;
        }

        const x = margin;
        const cells = [
          row.roll_number || "",
          row.student_name || "",
          String(row.total_marks || ""),
          String(row.marks_obtained || ""),
          String(row.percentage || ""),
          row.grade || "",
        ];

        let cellX = x;
        cells.forEach((cell, cellIndex) => {
          pdf.text(cell, cellX, rowY);
          cellX += usableWidth / cells.length;
        });

        rowY += 7;
      });

      // Download link
      pdf.save(`mark-sheet-${selectedExamination}.pdf`);
    } catch (error) {
      console.error("Export failed:", error);
      toast({
        title: "Export Failed",
        description: "Unable to generate PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Exam Results</h1>

      <div className="mb-4">
        <label className="font-medium mb-2 block">Select Examination:</label>
        <select
          value={selectedExamination || ""}
          onChange={(e) => setSelectedExamination(e.target.value || null)}
          className="border rounded px-3 py-2"
        >
          <option value="">-- Select Examination --</option>
          {examinations.map((id) => (
            <option key={id} value={id}>
              Examination {id}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-4">
        <label className="font-medium mb-2 block">Select Students:</label>
        <select
          multiple
          size={6}
          value={selectedStudents.length > 0 ? selectedStudents : []}
          onChange={(e) => setSelectedStudents(Array.from(e.target.selectedOptions).map((o: HTMLOptionElement) => o.value))}
          className="border rounded w-full px-3 py-2"
        >
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name} ({student.student_id})
            </option>
          ))}
        </select>
        <p className="text-sm text-muted-foreground mt-2">
          Hold Ctrl (or Cmd) to select multiple students
        </p>
      </div>

      <div className="mb-6" style={{ display: resultsData.length > 0 ? "block" : "none" }}>
        <p className="text-sm text-muted-foreground mb-3">
          {resultsData.length} results found for selected students
        </p>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableCell>Roll Number</TableCell>
                <TableCell>Student Name</TableCell>
                <TableCell>Total Marks</TableCell>
                <TableCell>Marks Obtained</TableCell>
                <TableCell>Percentage</TableCell>
                <TableCell>Grade</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resultsData.map((row: any) => (
                <TableRow key={row.id}>
                  <TableCell>{row.roll_number || "-"}</TableCell>
                  <TableCell>{row.student_name || "-"}</TableCell>
                  <TableCell>{row.total_marks || "0"}</TableCell>
                  <TableCell>{row.marks_obtained || "0"}</TableCell>
                  <TableCell>{row.percentage || "0%"}</TableCell>
                  <TableCell>{row.grade || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableCaption>
              {resultsData.length} results
            </TableCaption>
          </Table>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button onClick={handleExport} disabled={exporting} className="flex-1">
          {exporting ? "Exporting..." : "Export PDF"}
          <Download className="w-4 h-4 mr-2" />
        </Button>
        <span className="text-sm text-muted-foreground">
          {selectedStudents.length} of {examinations.length > 0 ? "students selected" : "no students selected"}
        </span>
      </div>
    </div>
  );
}