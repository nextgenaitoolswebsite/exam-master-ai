import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, CalendarDays, Plus } from 'lucide-react';
import { api, type ExamInput } from '@/lib/api';
import type { Examination, ExamType } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { Busy, Empty, ErrorNotice, PageHeader, Pager, useCopy } from '@/components/WorkflowUI';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const types: ExamType[] = ['mid_term','final_term','unit_test','mock_test','board_exam','other'];
const subjects = ['Bengali','English','Arabic','Hindi','Urdu','Mathematics','Physics','Chemistry','Biology','General Science','ICT','History','Geography','Civics','Economics','Accounting','Business Studies','Computer Science','Programming'];
export default function Examinations() {
  const { user } = useAuth();
  const canEdit = user?.role !== 'examiner' && user?.role !== 'reviewer';
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState<Examination | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const tr = useCopy();
  const query = useQuery({ queryKey: ['exams', user?.id, page, search], queryFn: () => api.getExaminations({ page, search }) });
  const open = params.get('edit') === '1' && canEdit;
  const dialog = (next: boolean) => { setError(''); setParams(next ? { edit: '1' } : {}, { replace: true }); if (!next) setEditing(null); };
  const fields = [ ['name',tr('Exam name','পরীক্ষার নাম')], ['institution',tr('Institution','প্রতিষ্ঠান')], ['class_grade',tr('Class / grade','শ্রেণি')], ['subject',tr('Subject','বিষয়')], ['academic_year',tr('Academic year','শিক্ষাবর্ষ')] ] as const;
  return <><PageHeader label={tr('Plan','পরিকল্পনা')} title={tr('Examinations','পরীক্ষা')} description={tr('Create exams and prepare the answer key before scanning.','স্ক্যান করার আগে পরীক্ষা ও উত্তরসূচি প্রস্তুত করুন।')} action={canEdit && <Button className="rounded-xl" onClick={() => { setEditing(null); dialog(true); }}><Plus className="mr-2 size-4" />{tr('New exam','নতুন পরীক্ষা')}</Button>} />
    <Input className="mb-4 h-11 rounded-xl" aria-label={tr('Search exams','পরীক্ষা খুঁজুন')} placeholder={tr('Search by exam or subject','পরীক্ষা বা বিষয় অনুসন্ধান')} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
    {query.isPending && <Busy />}
    <ErrorNotice error={query.error || (!open && error)} retry={query.error ? () => void query.refetch() : undefined} />
    {query.data && !query.data.data.length && <Empty>{tr('No examinations found.','কোনো পরীক্ষা পাওয়া যায়নি।')}</Empty>}
    <div className="grid gap-3">{query.data?.data.map(exam => <Card key={exam.id} className="rounded-2xl p-4"><div className="flex gap-3"><div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><BookOpen className="size-5" /></div><div className="min-w-0"><h2 className="font-bold">{exam.name}</h2><p className="text-sm text-muted-foreground">{exam.subject} · {exam.class_grade} · {exam.total_marks} {tr('marks','নম্বর')}</p><p className="mt-1 text-xs text-muted-foreground"><CalendarDays className="mr-1 inline size-3" />{exam.exam_date.slice(0,10)}</p></div></div><div className="mt-4 flex flex-wrap gap-2"><Button asChild size="sm" variant="outline" className="rounded-lg"><Link to={`/examinations/${exam.id}/questions`}>{tr('Questions & key','প্রশ্ন ও উত্তরসূচি')}</Link></Button>{canEdit && <><Button size="sm" variant="ghost" onClick={() => { setEditing(exam); dialog(true); }}>{tr('Edit','সম্পাদনা')}</Button><Button size="sm" variant="ghost" className="text-destructive" disabled={busy} onClick={async () => { if (!confirm(tr('Delete this examination and its questions?','এই পরীক্ষা ও প্রশ্ন মুছে ফেলবেন?'))) return; setBusy(true); setError(''); try { await api.deleteExamination(exam.id); await query.refetch(); } catch(e) { setError((e as Error).message); } finally { setBusy(false); } }}>{tr('Delete','মুছুন')}</Button></>}</div></Card>)}</div>
    <Pager page={page} total={query.data?.total_pages ?? 0} onPage={setPage} />
    <Dialog open={open} onOpenChange={next => { if (!busy) dialog(next); }}><DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl"><DialogTitle>{editing ? tr('Edit examination','পরীক্ষা সম্পাদনা') : tr('Create examination','পরীক্ষা তৈরি করুন')}</DialogTitle><DialogDescription>{tr('Set the total and passing marks.','মোট ও পাস নম্বর নির্ধারণ করুন।')}</DialogDescription><ErrorNotice error={error} />
      <form key={editing?.id ?? 'new'} className="grid gap-3" onSubmit={async e => { e.preventDefault(); const data = new FormData(e.currentTarget); const str = (k: string) => String(data.get(k) ?? ''); const body = { ...Object.fromEntries(fields.map(([k]) => [k,str(k)])), exam_type: str('exam_type') as ExamType, exam_date: str('exam_date'), duration_minutes: Number(str('duration_minutes')), total_marks: Number(str('total_marks')), passing_marks: Number(str('passing_marks')), instructions: str('instructions') } as ExamInput; setError(''); if (body.passing_marks > body.total_marks) { setError(tr('Passing marks cannot exceed the total.','পাস নম্বর মোট নম্বরের বেশি হতে পারে না।')); return; } setBusy(true); try { await (editing ? api.updateExamination(editing.id, body) : api.createExamination(body)); dialog(false); await query.refetch(); } catch (err) { setError((err as Error).message); } finally { setBusy(false); } }}>
      {fields.map(([key,label]) => <label key={key} className="grid gap-1.5 text-sm font-medium">{label}<Input list={key === 'subject' ? 'subjects' : undefined} name={key} defaultValue={editing?.[key]} required maxLength={key === 'name' ? 200 : key === 'institution' ? 160 : key === 'subject' ? 120 : key === 'class_grade' ? 80 : 40} /></label>)}
      <datalist id="subjects">{subjects.map(s => <option key={s} value={s} />)}</datalist>
      <div className="grid grid-cols-2 gap-3"><label className="grid min-w-0 gap-1.5 text-sm font-medium">{tr('Exam type','পরীক্ষার ধরন')}<select className="h-10 rounded-md border bg-background px-2 capitalize" name="exam_type" defaultValue={editing?.exam_type}>{types.map(type => <option key={type} value={type}>{type.replaceAll('_',' ')}</option>)}</select></label><label className="grid min-w-0 gap-1.5 text-sm font-medium">{tr('Exam date','পরীক্ষার তারিখ')}<Input type="date" required name="exam_date" defaultValue={editing?.exam_date.slice(0,10)} /></label></div>
      <div className="grid grid-cols-3 gap-2">{([['duration_minutes',tr('Minutes','মিনিট'),90,1,1440,1], ['total_marks',tr('Total marks','মোট নম্বর'),100,.01,1000000,.01], ['passing_marks',tr('Pass marks','পাস নম্বর'),40,0,1000000,.01]] as const).map(([key,label,value,min,max,step]) => <label key={key} className="grid gap-1.5 text-xs font-semibold">{label}<Input name={key} type="number" required min={min} max={max} step={step} defaultValue={editing?.[key] ?? value} /></label>)}</div>
      <label className="grid gap-1.5 text-sm font-medium">{tr('Instructions','নির্দেশনা')}<Textarea name="instructions" defaultValue={editing?.instructions} maxLength={12000} /></label><Button disabled={busy} className="rounded-xl">{busy ? tr('Saving…','সংরক্ষণ হচ্ছে…') : tr('Save exam','পরীক্ষা সংরক্ষণ')}</Button></form>
    </DialogContent></Dialog>
  </>;
}
