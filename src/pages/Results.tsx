import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { LoadError } from "@/components/LoadError";
import type { FinalResult } from "@/types";

export default function Results() {
  const [rows, setRows] = useState<FinalResult[] | null>(null);
  const [error, setError] = useState("");
  async function load() {
    setError("");
    try {
      const response = await api.getFinalResults({ limit: 50 });
      setRows(response.data.filter((row) => row.is_approved));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Please try again.");
    }
  }
  useEffect(() => { void load(); }, []);
  if (error) return <LoadError title="Could not load results" message={error} retry={load} />;
  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 pb-28 pt-6">
      <h1 className="text-2xl font-bold">Results</h1>
      {!rows ? <p role="status">Loading…</p> : rows.length === 0 ? <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">No approved results yet.</p> :
        <ul className="space-y-3">{rows.map((row) => <li key={row.id} className="rounded-2xl border bg-card p-4"><><strong>{row.marks_obtained} / {row.total_marks}</strong><p className="text-sm text-muted-foreground">{row.percentage}% · Grade {row.grade} · GPA {row.gpa}</p><p className="break-all text-xs text-muted-foreground">Student ID: {row.student_id}</p></></li>)}</ul>}
    </main>
  );
}
