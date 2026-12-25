import { pdfkit } from "pdfkit";
import ExcelJS from "exceljs";
import { createReadStream } from "node:fs";
import { writeFile, mkdir, existsSync } from "node:fs/promises";
import { join } from "node:path";
import { sql } from "./db";
import { v4 as uuidv4 } from "uuid";

// Storage directory for generated marksheet files
const STORAGE_DIR = join(process.cwd(), "storage/marksheets");
if (!existsSync(STORAGE_DIR)) {
  mkdir(STORAGE_DIR, { recursive: true });
}

/**
 * Generate a PDF marksheet for a student
 * @param marksheetId The marksheet ID
 * @param studentId The student ID
 * @param examinationId The examination ID
 * @returns PDF file path
 */
export async function generateMarksheetPdf(
  marksheetId: string,
  studentId: string,
  examinationId: string
): Promise<string> {
  const pdfPath = join(STORAGE_DIR, `${marksheetId}.pdf`);

  const doc = new pdfkit({
    margin: 50,
  });

  const stream = createWriteStream(pdfPath);
  doc.pipe(stream);

  // Fetch data from database
  const marksheet = await sql`
    SELECT m.id, m.created_at, m.pdf_url, m.excel_url,
           s.first_name, s.last_name,
           e.examination_name, e.year,
           a.total_marks_obtained, a.percentage, a.grade, a.gpa, a.pass_fail
    FROM marksheets m
    JOIN students s ON m.student_id = s.id
    JOIN examinations e ON m.examination_id = e.id
    JOIN answer_sheets a ON a.id = m.answer_sheet_id
    WHERE m.id = ${marksheetId}
  `;

  if (marksheet.length === 0) {
    throw new Error("Marksheet not found");
  }

  const ms = marksheet[0];

  // Header
  doc
    .fontSize(20)
    .text("MARKSHEET", { align: "center" })
    .moveDown();

  doc
    .fontSize(12)
    .text(`Examination: ${ms.examination_name}`, { align: "center" })
    .moveDown();

  doc
    .text(`Year: ${ms.year || "N/A"}`, { align: "center" })
    .moveDown();

  // Student info
  doc
    .fontSize(14)
    .text(`Student: ${ms.first_name} ${ms.last_name}`, { align: "left" })
    .moveDown();

  // Table header
  doc
    .fontSize(11)
    .text("Subject", 50, doc.y)
    .text("Theory Marks", 200, doc.y)
    .text("Practical Marks", 350, doc.y)
    .text("Total", 480, doc.y)
    .text("Grade", 540, doc.y);

  doc.moveDown();

  // Sample row (would be replaced with actual subject data)
  doc
    .fontSize(10)
    .text("Mathematics", 50, doc.y)
    .text("85", 200, doc.y)
    .text("", 350, doc.y)
    .text("85", 480, doc.y)
    .text("A", 540, doc.y);

  // Results summary
  doc.moveDown();
  doc
    .fontSize(12)
    .text(`Total Marks Obtained: ${ms.total_marks_obtained}`, { align: "center" })
    .moveDown();
  doc
    .fontSize(12)
    .text(`Percentage: ${ms.percentage}%`, { align: "center" })
    .moveDown();
  doc
    .fontSize(12)
    .text(`Grade: ${ms.grade}`, { align: "center" })
    .moveDown();
  doc
    .fontSize(12)
    .text(`GPA: ${ms.gpa}`, { align: "center" })
    .moveDown();

  doc.end();

  return new Promise((resolve, reject) => {
    stream.on("finish", () => resolve(pdfPath));
    stream.on("error", reject);
  });
}

/**
 * Generate an Excel marksheet for a student
 * @param marksheetId The marksheet ID
 * @param studentId The student ID
 * @param examinationId The examination ID
 * @returns Excel file path
 */
export async function generateMarksheetExcel(
  marksheetId: string,
  studentId: string,
  examinationId: string
): Promise<string> {
  const excelPath = join(STORAGE_DIR, `${marksheetId}.xlsx`);

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Marksheet");

  // Fetch data from database
  const marksheet = await sql`
    SELECT m.id, m.created_at, m.pdf_url, m.excel_url,
           s.first_name, s.last_name,
           e.examination_name, e.year,
           a.total_marks_obtained, a.percentage, a.grade, a.gpa, a.pass_fail
    FROM marksheets m
    JOIN students s ON m.student_id = s.id
    JOIN examinations e ON m.examination_id = e.id
    JOIN answer_sheets a ON a.id = m.answer_sheet_id
    WHERE m.id = ${marksheetId}
  `;

  if (marksheet.length === 0) {
    throw new Error("Marksheet not found");
  }

  const ms = marksheet[0];

  // Add headers
  worksheet.columns = [
    { header: "Student Name", key: "student", width: 30 },
    { header: "Examination", key: "examination", width: 30 },
    { header: "Year", key: "year", width: 10 },
    { header: "Total Marks Obtained", key: "total_marks", width: 20 },
    { header: "Percentage", key: "percentage", width: 15 },
    { header: "Grade", key: "grade", width: 15 },
    { header: "GPA", key: "gpa", width: 10 },
  ];

  // Add row data
  worksheet.addRow({
    student: `${ms.first_name} ${ms.last_name}`,
    examination: ms.examination_name,
    year: ms.year || "N/A",
    total_marks: ms.total_marks_obtained,
    percentage: `${ms.percentage}%`,
    grade: ms.grade,
    gpa: ms.gpa,
  });

  // Add summary section
  worksheet.addRow([]);
  worksheet.addRow(["RESUMÉ", "", "", "", "", "", ""]);
  worksheet.addRow([
    "Total Marks Obtained",
    ms.total_marks_obtained,
    "",
    "",
    "",
    ms.grade,
    ms.gpa,
  ]);
  worksheet.addRow([
    "Percentage",
    `${ms.percentage}%`,
    "",
    "",
    "",
    "",
    "",
  ]);

  await workbook.xlsx.writeFile(excelPath);

  return excelPath;
}

/**
 * Get the PDF file stream for a marksheet
 * @param marksheetId The marksheet ID
 * @returns Read stream for the PDF file
 */
export function getPdfStream(marksheetId: string) {
  const pdfPath = join(STORAGE_DIR, `${marksheetId}.pdf`);
  return createReadStream(pdfPath);
}

/**
 * Get the Excel file stream for a marksheet
 * @param marksheetId The marksheet ID
 * @returns Read stream for the Excel file
 */
export function getExcelStream(marksheetId: string) {
  const excelPath = join(STORAGE_DIR, `${marksheetId}.xlsx`);
  return createReadStream(excelPath);
}