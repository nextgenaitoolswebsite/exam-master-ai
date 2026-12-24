import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, FileCheck2 } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Busy, Empty, ErrorNotice, PageHeader, Pager, SheetStatus, useCopy } from '@/components/WorkflowUI';
import { Input } from '@/components/ui/input';

export default function Results() {
  const [params, setParams] = useSearchParams();
  const student = params.get('student') ?? undefined;
  const { user } = useAuth();
  const tr = useCopy();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const q = useQuery({ queryKey: ['results',user?.id,student,page,search,status], queryFn: () => api.getAnswerSheets({page,search,student,status:status || undefined}) });
  return <><PageHeader label={tr('Evaluate','মূল্যায়ন')} title={student ? tr('Student exam history','শিক্ষার্থীর পরীক্ষার ইতিহাস') : tr('Results','ফলাফল')} description={tr('Review scanned work and open approved marksheets.','স্ক্যান করা উত্তরপত্র পর্যালোচনা ও অনুমোদিত নম্বরপত্র দেখুন।')} action={student && <button className="text-sm font-semibold text-primary underline" onClick={() => { setParams({}); setPage(1); }}>{tr('All answer sheets','সব উত্তরপত্র')}</button>} />
    <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_11rem]"><Input className="h-11 rounded-xl" aria-label={tr('Search results','ফলাফল খুঁজুন')} placeholder={tr('Search exam or student','পরীক্ষা বা শিক্ষার্থী অনুসন্ধান')} value={search} onChange={e => {setSearch(e.target.value);setPage(1);}} /><select aria-label={tr('Filter by status','অবস্থা অনুযায়ী ছাঁকুন')} className="h-11 rounded-xl border bg-background px-2" value={status} onChange={e => {setStatus(e.target.value);setPage(1);}}><option value="">{tr('All statuses','সব অবস্থা')}</option><option value="uploaded">{tr('Uploaded','আপলোড হয়েছে')}</option><option value="needs_teacher_review">{tr('Teacher review','শিক্ষকের পর্যালোচনা')}</option><option value="approved">{tr('Approved','অনুমোদিত')}</option><option value="failed">{tr('Failed','ব্যর্থ')}</option><option value="rejected">{tr('Rejected','প্রত্যাখ্যাত')}</option></select></div>
    {q.isPending && <Busy />}<ErrorNotice error={q.error} retry={() => void q.refetch()} />
    {q.data && !q.data.data.length && <Empty>{tr('No answer sheets match this view.','এই অনুসন্ধানে কোনো উত্তরপত্র নেই।')}</Empty>}
    <div className="grid gap-3">{q.data?.data.map(s => <Link to={`/results/${s.id}`} key={s.id} className="flex items-start gap-3 rounded-2xl border bg-card p-4 hover:bg-muted"><div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><FileCheck2 className="size-5" /></div><div className="min-w-0 flex-1"><p className="font-bold">{s.student_name}</p><p className="mb-2 text-sm text-muted-foreground">{s.exam_name}</p><SheetStatus status={s.status} /></div><ArrowRight className="mt-2 size-4 shrink-0 text-primary" /></Link>)}</div><Pager page={page} total={q.data?.total_pages ?? 0} onPage={setPage} />
  </>;
}
