import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useWorkspace } from "@/components/WorkspaceGate";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, Camera, FileImage, Info, RotateCw, ScanLine, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Page = { id: string; file: File; turns: number };
const imageTypes = ["image/jpeg", "image/png", "image/webp"];

function PagePreview({ page, index, count, move, rotate, remove }: {
  page: Page; index: number; count: number; move: (offset: number) => void; rotate: () => void; remove: () => void;
}) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const objectUrl = URL.createObjectURL(page.file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [page.file]);
  const label = `page ${index + 1}`;
  return (
    <li className="overflow-hidden rounded-2xl border bg-card">
      <div className="flex aspect-square items-center justify-center overflow-hidden bg-muted p-2">
        {url && <img alt={`Scan of ${label}`} src={url} decoding="async" loading="lazy" className="h-full w-full object-contain" style={{ transform: `rotate(${page.turns * 90}deg)` }} />}
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold">Page {index + 1}</p>
        <p className="truncate text-xs text-muted-foreground" title={page.file.name}>{page.file.name}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          <Button type="button" size="icon" variant="ghost" aria-label={`Move ${label} up`} disabled={index === 0} onClick={() => move(-1)}><ArrowUp className="size-4" /></Button>
          <Button type="button" size="icon" variant="ghost" aria-label={`Move ${label} down`} disabled={index === count - 1} onClick={() => move(1)}><ArrowDown className="size-4" /></Button>
          <Button type="button" size="icon" variant="ghost" aria-label={`Rotate ${label} preview`} onClick={rotate}><RotateCw className="size-4" /></Button>
          <Button type="button" size="icon" variant="ghost" aria-label={`Remove ${label}`} onClick={remove}><X className="size-4" /></Button>
        </div>
      </div>
    </li>
  );
}

export default function Scan() {
  const [pages, setPages] = useState<Page[]>([]);
  const [message, setMessage] = useState("");
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const { data } = useWorkspace();
  const organizationId = data?.organization?.id;
  const [examId, setExamId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const exams = useQuery({ queryKey: ["scan-exams", organizationId], queryFn: () => api.getExaminations({ limit: 100 }), staleTime: 0 });
  const students = useQuery({ queryKey: ["scan-students", organizationId], queryFn: () => api.getStudents({ limit: 100 }), staleTime: 0 });
  const history = useQuery({ queryKey: ["scan-history", organizationId], queryFn: () => api.getUploadedSheets() });

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pages.length || uploading) return;
    setMessage("");
    setStatus("");
    if (pages.reduce((size, page) => size + page.file.size, 0) > 3 * 1024 * 1024) {
      setMessage("The complete sheet must be 3 MB or less. Remove a page or choose smaller images.");
      return;
    }
    setUploading(true);
    try {
      const saved = await api.uploadAnswerSheet({ examination_id: examId, student_id: studentId, files: pages.map((page) => page.file) });
      setStatus(`Answer sheet saved · ${saved.total_pages} ${saved.total_pages === 1 ? "page" : "pages"}`);
      setPages([]);
      await history.refetch();
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : "Could not save the answer sheet. Try again.");
    } finally { setUploading(false); }
  }


  function select(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    const entries: Page[] = [];
    const warnings = new Set<string>();
    for (const file of files) {
      if (!imageTypes.includes(file.type) || file.size === 0 || file.size > 12 * 1024 * 1024) {
        warnings.add("Choose JPEG, PNG, or WebP images up to 12 MB each.");
        continue;
      }
      if ([...pages, ...entries].some(({ file: previous }) => previous.name === file.name && previous.size === file.size && previous.lastModified === file.lastModified)) {
        warnings.add("A possible duplicate was skipped.");
        continue;
      }
      if (pages.length + entries.length >= 30) {
        warnings.add("A sheet can contain up to 30 images.");
        break;
      }
      entries.push({ id: crypto.randomUUID(), file, turns: 0 });
    }
    setPages([...pages, ...entries]);
    setMessage([...warnings].join(" "));
  }

  function move(index: number, offset: number) {
    setPages((current) => {
      const next = [...current];
      const target = index + offset;
      if (target < 0 || target >= next.length) return current;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl space-y-5 px-4 pb-28 pt-6">
      <header className="rounded-[1.75rem] bg-navy-900 p-6 text-white shadow-lg">
        <span className="inline-flex rounded-full bg-white/10 p-3 text-blue-200"><ScanLine className="size-6" /></span>
        <h1 className="mt-4 text-2xl font-bold">Scan answer sheet</h1>
        <p className="mt-1 text-sm text-blue-100">Capture pages with your camera or select images from your device.</p>
      </header>
      <aside className="flex gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/5 p-4 text-sm" aria-label="Upload status">
        <Info className="mt-0.5 size-4 shrink-0 text-blue-600 dark:text-blue-300" />
        <p><strong>Private answer sheets.</strong> Upload stores original images in your workspace. Rotation changes the preview only. Unsubmitted pages are cleared when you leave.</p>
      </aside>
      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
        <Button className="h-12 rounded-xl bg-electric-blue-600 text-white hover:bg-electric-blue-700" disabled={uploading} onClick={() => camera.current?.click()}><Camera className="mr-2 size-4" />Capture image</Button>
        <Button className="h-12 rounded-xl" variant="outline" disabled={uploading} onClick={() => gallery.current?.click()}><FileImage className="mr-2 size-4" />Import images</Button>
        <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={select} />
        <input ref={gallery} aria-label="Answer sheet images" type="file" accept={imageTypes.join(",")} multiple hidden onChange={select} />
      </div>
      {status && <p role="status" className="rounded-xl bg-emerald-500/10 p-3 text-sm">{status}</p>}
      {message && <p role="alert" className="rounded-xl bg-amber-500/10 p-3 text-sm">{message}</p>}
      <section aria-label="Page preview">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-semibold">Pages <span className="ml-1 text-muted-foreground">{pages.length}</span></h2>
          {pages.length > 0 && <Button size="sm" variant="outline" className="rounded-xl" onClick={() => {
            if (window.confirm("Remove all preview pages?")) { setPages([]); setMessage(""); }
          }}>Clear all</Button>}
        </div>
        {pages.length === 0 ? <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">No pages yet. Add at least one image to preview it here.</p> : (
          <ol className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-3">
            {pages.map((page, index) => <PagePreview key={page.id} page={page} index={index} count={pages.length} move={(offset) => move(index, offset)} rotate={() => setPages((current) => current.map((item) => item.id === page.id ? { ...item, turns: (item.turns + 1) % 4 } : item))} remove={() => setPages((current) => current.filter((item) => item.id !== page.id))} />)}
          </ol>
        )}
      </section>
      {data?.organization?.role !== "reviewer" && <form className="space-y-3 rounded-2xl border bg-card p-4" onSubmit={upload}>
        <h2 className="font-semibold">Save answer sheet</h2>
        {(exams.error || students.error) && <div role="alert" className="text-sm text-destructive">Could not load examinations or students. <Button type="button" size="sm" variant="outline" onClick={() => { void exams.refetch(); void students.refetch(); }}>Retry</Button></div>}
        <div><label className="block text-sm font-medium" htmlFor="sheet-exam">Examination</label><select id="sheet-exam" className="mt-1 block w-full rounded-xl border bg-background p-2.5" required value={examId} onChange={(event) => setExamId(event.target.value)} disabled={uploading || exams.isPending}>
          <option value="">{exams.isPending ? "Loading examinations…" : "Select examination"}</option>
          {exams.data?.data.map((exam) => <option key={exam.id} value={exam.id}>{exam.name}</option>)}
        </select></div>
        <div><label className="block text-sm font-medium" htmlFor="sheet-student">Student</label><select id="sheet-student" className="mt-1 block w-full rounded-xl border bg-background p-2.5" required value={studentId} onChange={(event) => setStudentId(event.target.value)} disabled={uploading || students.isPending}>
          <option value="">{students.isPending ? "Loading students…" : "Select student"}</option>
          {students.data?.data.map((student) => <option key={student.id} value={student.id}>{student.name} · {student.roll_number}</option>)}
        </select></div>
        {students.data?.data.length === 0 && <a className="text-sm font-semibold text-primary underline" href="/app/students">Add a student first</a>}
        <p className="text-xs text-muted-foreground">JPEG, PNG, or WebP. The full sheet must be 3 MB or less.</p>
        <Button type="submit" className="w-full rounded-xl bg-blue-700 text-white hover:bg-blue-800" disabled={!pages.length || !examId || !studentId || uploading}>{uploading ? "Saving…" : "Upload answer sheet"}</Button>
      </form>}
      <section aria-label="Recent uploads" className="space-y-3">
        <h2 className="font-semibold">Recent uploads</h2>
        {history.isPending && <p role="status" className="text-sm text-muted-foreground">Loading uploads…</p>}
        {history.error && <div role="alert" className="text-sm text-destructive">Could not load uploads. <Button size="sm" variant="outline" onClick={() => void history.refetch()}>Retry</Button></div>}
        {history.data?.length === 0 && <p className="text-sm text-muted-foreground">No answer sheets have been saved yet.</p>}
        {history.data?.map((sheet) => <article key={sheet.id} className="space-y-2 rounded-2xl border bg-card p-4">
          <h3 className="font-semibold">{sheet.student_name} · {sheet.examination_name}</h3>
          <p className="text-sm capitalize text-muted-foreground">{sheet.status.replace(/_/g, " ")} · {sheet.pages.length} pages</p>
          <div className="flex flex-wrap gap-2">{sheet.pages.map((page) => <a key={page.id} className="rounded-lg border px-3 py-1.5 text-sm" href={`/api/uploads/pages/${page.id}`} target="_blank" rel="noreferrer">Page {page.number}</a>)}</div>
        </article>)}
      </section>
    </main>
  );
}
