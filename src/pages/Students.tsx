import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2, Users } from "lucide-react";
import { api } from "@/lib/api";
import { LoadError } from "@/components/LoadError";
import { useWorkspace } from "@/components/WorkspaceGate";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { Student } from "@/types";

export default function Students() {
  const { data: workspace } = useWorkspace();
  const role = workspace?.organization?.role;
  const canEdit = role !== "examiner" && role !== "reviewer";
  const [editing, setEditing] = useState<Student | null | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const result = useQuery({ queryKey: ["students", workspace?.organization?.id, search, page], queryFn: () => api.getStudents({ search, page }), retry: false });

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const data = { name: String(fields.get("name")), class_grade: String(fields.get("class_grade")), roll_number: String(fields.get("roll_number")), section: String(fields.get("section")) };
    setBusy(true);
    setFailure("");
    try {
      if (editing) await api.updateStudent(editing.id, data);
      else await api.createStudent({ ...data, student_id: data.roll_number });
      setEditing(undefined);
      await result.refetch();
    } catch (error) { setFailure(error instanceof Error ? error.message : "Could not save student."); }
    finally { setBusy(false); }
  }

  async function remove(student: Student) {
    if (!window.confirm(`Delete ${student.name} from this workspace?`)) return;
    setBusy(true);
    setFailure("");
    try {
      await api.deleteStudent(student.id);
      await result.refetch();
    } catch (error) { setFailure(error instanceof Error ? error.message : "Could not delete student."); }
    finally { setBusy(false); }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 pb-28 pt-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Students</h1><p className="text-sm text-muted-foreground">Manage the names and roll numbers used for examination uploads.</p></div>
        {canEdit && <Button onClick={() => { setFailure(""); setEditing(null); }} className="rounded-xl bg-blue-700 text-white hover:bg-blue-800"><Plus className="mr-2 size-4" />Add student</Button>}
      </header>
      <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input aria-label="Search students" className="rounded-xl pl-9" placeholder="Search by name or roll number" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} /></div>
      {failure && editing === undefined && <p role="alert" className="text-sm text-destructive">{failure}</p>}
      {result.error ? <LoadError title="Could not load students" message={result.error.message} retry={() => void result.refetch()} /> : result.isPending ? <p role="status">Loading students…</p> : (
        <>
          {result.data?.data.length === 0 && <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground"><Users className="mx-auto mb-2 size-6" />No matching students.</p>}
          <ul className="space-y-2">{result.data?.data.map((student) => <li key={student.id} className="flex items-center justify-between gap-2 rounded-2xl border bg-card p-3">
            <div className="min-w-0"><h2 className="break-words font-semibold">{student.name}</h2><p className="text-sm text-muted-foreground">Roll {student.roll_number} · {student.class_grade}{student.section ? ` · ${student.section}` : ""}</p></div>
            {canEdit && <div className="flex shrink-0 gap-1">
              <Button variant="ghost" size="icon" aria-label={`Edit ${student.name}`} disabled={busy} onClick={() => { setFailure(""); setEditing(student); }}><Pencil className="size-4" /></Button>
              <Button variant="ghost" size="icon" aria-label={`Delete ${student.name}`} disabled={busy} onClick={() => remove(student)}><Trash2 className="size-4" /></Button>
            </div>}
          </li>)}</ul>
          {(page > 1 || (result.data?.total_pages ?? 0) > 1) && <div className="flex justify-between"><Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button><Button variant="outline" disabled={page >= (result.data?.total_pages ?? 0)} onClick={() => setPage(page + 1)}>Next</Button></div>}
        </>
      )}
      <Dialog open={editing !== undefined} onOpenChange={(open) => { if (!open && !busy) { setEditing(undefined); setFailure(""); } }}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>{editing ? "Edit student" : "Add student"}</DialogTitle><DialogDescription>Collect only the information needed for examination evaluation.</DialogDescription></DialogHeader>
          <form onSubmit={save} className="space-y-3">
            <label className="block text-sm font-medium">Student name<Input name="name" maxLength={200} defaultValue={editing?.name} required className="mt-1 rounded-xl" /></label>
            <label className="block text-sm font-medium">Class or grade<Input name="class_grade" maxLength={80} defaultValue={editing?.class_grade} required className="mt-1 rounded-xl" /></label>
            <label className="block text-sm font-medium">Roll number<Input name="roll_number" maxLength={80} defaultValue={editing?.roll_number} required className="mt-1 rounded-xl" /></label>
            <label className="block text-sm font-medium">Section (optional)<Input name="section" maxLength={80} defaultValue={editing?.section} className="mt-1 rounded-xl" /></label>
            {failure && <p role="alert" className="text-sm text-destructive">{failure}</p>}
            <Button type="submit" disabled={busy} className="w-full rounded-xl bg-blue-700 text-white hover:bg-blue-800">{busy ? "Saving…" : "Save student"}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
