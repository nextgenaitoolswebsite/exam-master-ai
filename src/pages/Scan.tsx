import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Camera, FileImage, MoveDown, MoveUp, RotateCw, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Busy, ErrorNotice, PageHeader, Pager, useCopy } from '@/components/WorkflowUI';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const maxPage = 3 * 1024 * 1024;
const maxTotal = 4 * 1024 * 1024 - 32 * 1024;
async function prepareImage(file: File, rotate = false) {
  if (!rotate && file.size <= 900 * 1024) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const quality = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * quality));
    const h = Math.max(1, Math.round(bitmap.height * quality));
    const canvas = document.createElement('canvas');
    canvas.width = rotate ? h : w;
    canvas.height = rotate ? w : h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is unavailable on this device.');
    ctx.fillStyle = 'white'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (rotate) { ctx.translate(h, 0); ctx.rotate(Math.PI / 2); }
    ctx.drawImage(bitmap, 0, 0, w, h);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', .86));
    if (!blob) throw new Error('Could not process this image.');
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } finally { bitmap.close(); }
}
function Thumbnail({ file }: { file: File }) {
  const [url, setUrl] = useState('');
  useEffect(() => { if (file.type === 'application/pdf') return; const src = URL.createObjectURL(file); setUrl(src); return () => URL.revokeObjectURL(src); }, [file]);
  return file.type === 'application/pdf' ? <div className="grid h-24 w-20 place-items-center rounded-xl bg-primary/10 text-primary"><FileImage /></div> : <img alt="" src={url || undefined} className="h-24 w-20 shrink-0 rounded-xl border bg-muted object-contain" />;
}
export default function Scan() {
  const { user } = useAuth();
  const canUpload = user?.role !== 'reviewer';
  const tr = useCopy();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [exam, setExam] = useState(params.get('exam') ?? '');
  const [student, setStudent] = useState('');
  const [examSearch, setExamSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [examPage, setExamPage] = useState(1);
  const [studentPage, setStudentPage] = useState(1);
  const [files, setFiles] = useState<{ id: string; file: File }[]>([]);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [error, setError] = useState('');
  const photo = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const exams = useQuery({ queryKey: ['scan-exams',user?.id,examPage,examSearch], queryFn: () => api.getExaminations({page:examPage, search:examSearch}), enabled: canUpload });
  const students = useQuery({ queryKey: ['scan-students',user?.id,studentPage,studentSearch], queryFn: () => api.getStudents({page:studentPage, search:studentSearch}), enabled: canUpload });
  const examList = exams.data?.data ?? [];
  const studentList = students.data?.data ?? [];
  const size = files.reduce((n,item) => n + item.file.size, 0);
  const importFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!incoming.length) return;
    setError(''); setBusy(true); setStage(tr('Preparing pages…','পৃষ্ঠা প্রস্তুত হচ্ছে…'));
    try {
      if (files.length + incoming.length > 30) throw new Error(tr('A sheet can contain up to 30 files.','একটি উত্তরপত্রে সর্বোচ্চ ৩০টি ফাইল রাখা যায়।'));
      const combined = [...files];
      for (const original of incoming) {
        if (!['image/jpeg','image/png','image/webp','application/pdf'].includes(original.type) || !original.size) throw new Error(tr('Choose JPEG, PNG, WebP or PDF files.','JPEG, PNG, WebP বা PDF ফাইল বাছুন।'));
        if (original.size > 24 * 1024 * 1024) throw new Error(tr('This source file is too large. Capture a smaller page.','মূল ফাইলটি খুব বড়। ছোট ছবি তুলুন।'));
        const file = original.type === 'application/pdf' ? original : await prepareImage(original);
        if (file.size > maxPage) throw new Error(tr('A file exceeds 3 MiB.','একটি ফাইল ৩ MiB-এর বেশি।'));
        combined.push({ id: crypto.randomUUID(), file });
      }
      if (combined.some(x => x.file.type === 'application/pdf') && combined.length > 1) throw new Error(tr('Use one PDF or a set of images.','একটি PDF বা একাধিক ছবি ব্যবহার করুন।'));
      setFiles(combined);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); setStage(''); }
  };
  const shift = (from: number, to: number) => setFiles(list => { const next = [...list]; [next[from],next[to]] = [next[to],next[from]]; return next; });
  const upload = async () => {
    if (!exam || !student || !files.length || size > maxTotal) return;
    setError(''); setBusy(true); setStage(tr('Uploading securely…','নিরাপদে আপলোড হচ্ছে…'));
    const form = new FormData(); form.set('examination_id',exam); form.set('student_id',student); files.forEach(({file}) => form.append('files',file));
    try { const sheet = await api.uploadAnswerSheet(form); navigate(`/results/${sheet.id}`); }
    catch(e) { setError((e as Error).message); }
    finally { setBusy(false); setStage(''); }
  };
  return <><PageHeader label={tr('Capture','স্ক্যান')} title={tr('Scan an answer sheet','উত্তরপত্র স্ক্যান')} description={tr('Capture clear pages in order. Uploaded files are private to your school workspace.','ক্রম অনুযায়ী স্পষ্ট ছবি তুলুন। আপলোড করা ফাইল শুধু আপনার প্রতিষ্ঠানে দেখা যাবে।')} />
    {!canUpload ? <p className="rounded-xl border p-4 text-sm">{tr('Reviewers can view sheets but cannot upload them.','পর্যালোচকরা উত্তরপত্র দেখতে পারেন, আপলোড করতে পারেন না।')}</p> : <div className="grid gap-4">
      <Card className="grid gap-3 rounded-2xl p-4"><label className="grid gap-1 text-sm font-semibold">{tr('Find an examination','পরীক্ষা খুঁজুন')}<Input value={examSearch} onChange={e => { setExamSearch(e.target.value); setExamPage(1); }} /></label>
      <select aria-label={tr('Examination','পরীক্ষা')} className="h-11 w-full rounded-xl border bg-background px-2" value={exam} onChange={e => setExam(e.target.value)}><option value="">{tr('Select an examination','পরীক্ষা নির্বাচন করুন')}</option>{exam && !examList.some(x => x.id === exam) && <option value={exam}>{tr('Current examination','বর্তমান পরীক্ষা')}</option>}{examList.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select><Pager page={examPage} total={exams.data?.total_pages ?? 0} onPage={setExamPage} />
      <label className="grid gap-1 text-sm font-semibold">{tr('Find a student','শিক্ষার্থী খুঁজুন')}<Input value={studentSearch} onChange={e => { setStudentSearch(e.target.value); setStudentPage(1); }} /></label>
      <select aria-label={tr('Student','শিক্ষার্থী')} className="h-11 w-full rounded-xl border bg-background px-2" value={student} onChange={e => setStudent(e.target.value)}><option value="">{tr('Select a student','শিক্ষার্থী নির্বাচন করুন')}</option>{student && !studentList.some(x => x.id === student) && <option value={student}>{tr('Current student','বর্তমান শিক্ষার্থী')}</option>}{studentList.map(x => <option key={x.id} value={x.id}>{x.name} · {x.roll_number} · {x.class_grade}{x.section ? ` ${x.section}` : ''}</option>)}</select><Pager page={studentPage} total={students.data?.total_pages ?? 0} onPage={setStudentPage} />
      {(exams.isPending || students.isPending) && <Busy />}
      <ErrorNotice error={exams.error || students.error} retry={() => { void exams.refetch(); void students.refetch(); }} />
      {exams.data?.total === 0 && <Link className="text-sm font-medium text-primary underline" to="/examinations">{tr('Manage examinations','পরীক্ষা পরিচালনা')}</Link>}{students.data?.total === 0 && <Link className="text-sm font-medium text-primary underline" to="/students">{tr('Manage students','শিক্ষার্থী পরিচালনা')}</Link>}</Card>
      <Card className="rounded-2xl p-4"><div className="flex flex-wrap gap-2"><Button disabled={busy} className="rounded-xl" onClick={() => photo.current?.click()}><Camera className="mr-2 size-4" />{tr('Camera','ক্যামেরা')}</Button><Button disabled={busy} variant="outline" className="rounded-xl" onClick={() => gallery.current?.click()}><FileImage className="mr-2 size-4" />{tr('Images or PDF','ছবি বা PDF')}</Button></div><input ref={photo} type="file" accept="image/*" capture="environment" className="hidden" onChange={importFiles} /><input ref={gallery} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple className="hidden" onChange={importFiles} />
      <p className="my-3 text-xs text-muted-foreground">{tr('Up to 30 images or one PDF. Up to 3 MiB per file and about 4 MiB total.','সর্বোচ্চ ৩০টি ছবি বা একটি PDF। প্রতি ফাইল ৩ MiB, মোট প্রায় ৪ MiB।')}</p>
      {files.map(({id,file},index) => <div key={id} className="mb-2 flex gap-3 rounded-xl border p-2"><Thumbnail file={file} /><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-primary">{tr('Item','ফাইল')} {index+1}</p><p className="truncate text-sm font-medium" title={file.name}>{file.name}</p><div className="mt-1 flex flex-wrap gap-1">
        <Button variant="ghost" size="icon" type="button" disabled={busy || !index} aria-label="Move page up" onClick={() => shift(index,index-1)}><MoveUp className="size-4" /></Button><Button variant="ghost" size="icon" type="button" disabled={busy || index === files.length-1} aria-label="Move page down" onClick={() => shift(index,index+1)}><MoveDown className="size-4" /></Button>
        {file.type !== 'application/pdf' && <Button variant="ghost" size="icon" type="button" disabled={busy} aria-label="Rotate page" onClick={async () => { setError(''); setBusy(true); try { const rotated = await prepareImage(file,true); setFiles(list => list.map(x => x.id === id ? {id,file:rotated} : x)); } catch(e) { setError((e as Error).message); } finally { setBusy(false); } }}><RotateCw className="size-4" /></Button>}
        <Button variant="ghost" size="icon" type="button" disabled={busy} className="text-destructive" aria-label="Remove file" onClick={() => setFiles(list => list.filter(x => x.id !== id))}><Trash2 className="size-4" /></Button>
      </div></div></div>)}
      <ErrorNotice error={error || (size > maxTotal && tr('Remove files until the upload is below 4 MiB.','আপলোড ৪ MiB-এর নিচে আনতে ফাইল সরান।'))} />
      {stage && <p role="status" className="mb-3 text-sm font-semibold">{stage}</p>}<Button className="w-full rounded-xl" disabled={busy || !exam || !student || !files.length || size > maxTotal} onClick={() => void upload()}><Upload className="mr-2 size-4" />{tr('Upload answer sheet','উত্তরপত্র আপলোড করুন')}</Button></Card>
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-primary" />{tr('Uploading does not send files to an OCR provider. That is a separate review action.','আপলোডের সময় OCR সেবায় ফাইল পাঠানো হয় না। পর্যালোচনা থেকে আলাদাভাবে তা চালু করা যায়।')}</p>
    </div>}
  </>;
}
