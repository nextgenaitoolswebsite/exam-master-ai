import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus } from 'lucide-react';
import { api, type QuestionInput, type QuestionRecord } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Busy, Empty, ErrorNotice, PageHeader, useCopy } from '@/components/WorkflowUI';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function Questions() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const tr = useCopy();
  const canEdit = user?.role !== 'examiner' && user?.role !== 'reviewer';
  const [editing, setEditing] = useState<QuestionRecord | 'new' | null>(null);
  const [sub, setSub] = useState<QuestionInput['subquestions']>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const q = useQuery({queryKey: ['questions',user?.id,id], queryFn: async () => { const [exam,questions] = await Promise.all([api.getExamination(id),api.getQuestions(id)]); return {exam,questions}; }});
  const existing = editing === 'new' ? null : editing;
  const open = (value: QuestionRecord | 'new') => { setEditing(value); setError(''); setSub(value === 'new' ? [] : value.subquestions); };
  const total = (q.data?.questions.reduce((sum, item) => sum + Math.round(item.max_marks * 100), 0) ?? 0) / 100;
  const fields = [['question_text',tr('Question','প্রশ্ন')],['correct_answer',tr('Correct answer','সঠিক উত্তর')],['marking_rubric',tr('Marking rubric','নম্বর দেওয়ার মানদণ্ড')],['alternatives',tr('Acceptable alternatives','গ্রহণযোগ্য বিকল্প')],['partial_marking_rules',tr('Partial marks rules','আংশিক নম্বরের নিয়ম')]] as const;
  const types = [['mcq',tr('Multiple choice','বহুনির্বাচনী')],['short_answer',tr('Short answer','সংক্ষিপ্ত উত্তর')],['descriptive',tr('Descriptive','বর্ণনামূলক')],['mathematics',tr('Mathematics','গণিত')],['science',tr('Science','বিজ্ঞান')]] as const;
  return <><Button asChild size="sm" variant="ghost" className="mb-2"><Link to="/examinations"><ArrowLeft className="mr-2 size-4" />{tr('Examinations','পরীক্ষা')}</Link></Button>
    <PageHeader label={tr('Answer key','উত্তরসূচি')} title={q.data?.exam.name ?? tr('Questions','প্রশ্ন')} description={tr('Question marks must add up to the exam total before grading or approval.','মূল্যায়ন ও অনুমোদনের আগে প্রশ্নের নম্বরের যোগফল পরীক্ষার মোট নম্বরের সমান হতে হবে।')} action={q.data && canEdit && <Button className="rounded-xl" onClick={() => open('new')}><Plus className="mr-2 size-4" />{tr('Add question','প্রশ্ন যোগ করুন')}</Button>} />
    {q.isPending && <Busy />}
    <ErrorNotice error={q.error || (!editing && error)} retry={q.error ? () => void q.refetch() : undefined} />
    {q.data && <p className={`mb-4 rounded-xl border p-3 text-sm font-semibold ${total === q.data.exam.total_marks ? 'bg-primary/10' : 'bg-amber-500/10'}`}>{total} / {q.data.exam.total_marks} {tr('marks allocated','নম্বর বরাদ্দ')}</p>}
    {q.data && !q.data.questions.length && <Empty>{tr('No questions yet.','এখনো কোনো প্রশ্ন নেই।')}</Empty>}
    <div className="grid gap-3">{q.data?.questions.map(item => <Card key={item.id} className="rounded-2xl p-4"><p className="text-xs font-bold uppercase tracking-widest text-primary">Q{item.question_number} · {item.max_marks} {tr('marks','নম্বর')}</p><h2 className="mt-2 whitespace-pre-wrap font-semibold">{item.question_text}</h2><details className="mt-2 text-sm"><summary className="cursor-pointer text-muted-foreground">{tr('Answer key and rubric','উত্তরসূচি ও মানদণ্ড')}</summary>{fields.slice(1).map(([key,label]) => item[key] && <p key={key} className="mt-2 whitespace-pre-wrap"><strong>{label}: </strong>{item[key]}</p>)}</details>{canEdit && <div className="mt-3 flex gap-2"><Button size="sm" variant="outline" onClick={() => open(item)}>{tr('Edit','সম্পাদনা')}</Button><Button size="sm" variant="ghost" className="text-destructive" disabled={busy} onClick={async () => { if (!confirm(tr('Delete this question?','প্রশ্নটি মুছে ফেলবেন?'))) return; setBusy(true); setError(''); try { await api.deleteQuestion(item.id); await q.refetch(); } catch(e) { setError((e as Error).message); } finally { setBusy(false); } }}>{tr('Delete','মুছুন')}</Button></div>}</Card>)}</div>
    <Dialog open={Boolean(editing)} onOpenChange={value => { if (!value && !busy) setEditing(null); }}><DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl"><DialogTitle>{existing ? tr('Edit question','প্রশ্ন সম্পাদনা') : tr('New question','নতুন প্রশ্ন')}</DialogTitle><DialogDescription>{tr('Specify what is worth full or partial marks.','পূর্ণ বা আংশিক নম্বরের শর্ত উল্লেখ করুন।')}</DialogDescription><ErrorNotice error={error} />
      <form key={existing?.id ?? 'new'} className="grid gap-3" onSubmit={async e => { e.preventDefault(); const d = new FormData(e.currentTarget); const str = (k: string) => String(d.get(k)); const body = { examination_id:id, question_number:Number(str('number')), question_type:str('type') as QuestionInput['question_type'], max_marks:Number(str('max')), subquestions:sub, ...Object.fromEntries(fields.map(([k]) => [k,str(k)])) } as QuestionInput; setError(''); setBusy(true); try { await (existing ? api.updateQuestion(existing.id,body) : api.createQuestion(body)); setEditing(null); await q.refetch(); } catch(err) { setError((err as Error).message); } finally { setBusy(false); } }}>
      <div className="grid grid-cols-2 gap-2"><label className="grid gap-1.5 text-sm font-medium">{tr('Question number','প্রশ্ন নম্বর')}<Input name="number" type="number" min={1} max={1000} required defaultValue={existing?.question_number ?? 1 + Math.max(0,...(q.data?.questions.map(x => x.question_number) ?? []))} /></label><label className="grid gap-1.5 text-sm font-medium">{tr('Max marks','সর্বোচ্চ নম্বর')}<Input name="max" type="number" min="0.01" step="0.01" max="1000000" defaultValue={existing?.max_marks} required /></label></div>
      <label className="grid gap-1.5 text-sm font-medium">{tr('Type','ধরন')}<select name="type" defaultValue={existing?.question_type ?? 'short_answer'} className="h-10 rounded-md border bg-background px-2">{types.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      {fields.map(([key,label], i) => <label className="grid gap-1.5 text-sm font-medium" key={key}>{label}<Textarea name={key} maxLength={12000} defaultValue={existing?.[key]} required={i < 2} /></label>)}
      <Button type="button" variant="outline" disabled={sub.length >= 30} onClick={() => setSub([...sub,{sub_question_label:'',sub_question_text:'',max_marks:0,correct_answer:''}])}>{tr('Add subquestion','উপপ্রশ্ন যোগ করুন')}</Button>
      {sub.map((item,index) => <div key={index} className="grid gap-2 rounded-xl border p-3">{([['sub_question_label',tr('Label','ক্রম')],['sub_question_text',tr('Subquestion','উপপ্রশ্ন')],['correct_answer',tr('Correct answer','সঠিক উত্তর')],['max_marks',tr('Marks','নম্বর')]] as const).map(([key,label]) => <label key={key} className="grid gap-1 text-sm">{label}<Input required={key !== 'correct_answer'} type={key === 'max_marks' ? 'number' : 'text'} {...(key === 'max_marks' ? {min:'.01',step:'.01'} : {})} value={item[key]} onChange={e => setSub(sub.map((x,i) => i === index ? { ...x,[key]: key === 'max_marks' ? Number(e.target.value) : e.target.value } : x))} /></label>)}<Button type="button" size="sm" variant="ghost" className="text-destructive" onClick={() => setSub(sub.filter((_,i) => i !== index))}>{tr('Remove subquestion','উপপ্রশ্ন সরান')}</Button></div>)}
      <Button disabled={busy} className="rounded-xl">{busy ? tr('Saving…','সংরক্ষণ হচ্ছে…') : tr('Save question','প্রশ্ন সংরক্ষণ')}</Button></form>
    </DialogContent></Dialog>
  </>;
}
