import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, UserRound } from 'lucide-react';
import { api } from '@/lib/api';
import type { Student } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { Busy, Empty, ErrorNotice, PageHeader, Pager, useCopy } from '@/components/WorkflowUI';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

export default function Students() {
  const { user } = useAuth();
  const canEdit = user?.role !== 'examiner' && user?.role !== 'reviewer';
  const tr = useCopy();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Student | 'new' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const query = useQuery({ queryKey: ['students', user?.id, page, search], queryFn: () => api.getStudents({ page, search }) });
  const existing = editing === 'new' ? null : editing;
  const fields = [['name',tr('Name','নাম'),200],['roll_number',tr('Roll number','রোল নম্বর'),80],['class_grade',tr('Class / grade','শ্রেণি'),80],['section',tr('Section (optional)','শাখা (ঐচ্ছিক)'),80]] as const;
  return <><PageHeader label={tr('Roster','তালিকা')} title={tr('Students','শিক্ষার্থী')} description={tr('Only collect the details needed to match a sheet to a student.','উত্তরপত্র শনাক্ত করার জন্য প্রয়োজনীয় তথ্যই সংগ্রহ করুন।')} action={canEdit && <Button className="rounded-xl" onClick={() => { setEditing('new'); setError(''); }}><Plus className="mr-2 size-4" />{tr('Add student','শিক্ষার্থী যোগ করুন')}</Button>} />
    <Input className="mb-4 h-11 rounded-xl" aria-label={tr('Search students','শিক্ষার্থী খুঁজুন')} placeholder={tr('Search name or roll','নাম বা রোল অনুসন্ধান')} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
    {query.isPending && <Busy />}
    <ErrorNotice error={query.error || (!editing && error)} retry={query.error ? () => void query.refetch() : undefined} />
    {query.data && !query.data.data.length && <Empty>{tr('No students found.','কোনো শিক্ষার্থী পাওয়া যায়নি।')}</Empty>}
    <div className="grid gap-3">{query.data?.data.map(s => <Card key={s.id} className="rounded-2xl p-4"><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><UserRound className="size-5" /></span><div className="min-w-0"><h2 className="font-bold">{s.name}</h2><p className="text-sm text-muted-foreground">{s.roll_number} · {s.class_grade}{s.section ? ` · ${s.section}` : ''}</p></div></div><div className="mt-3 flex flex-wrap gap-2"><Button size="sm" variant="outline" asChild><Link to={`/results?student=${s.id}`}>{tr('Exam history','পরীক্ষার ইতিহাস')}</Link></Button>{canEdit && <><Button size="sm" variant="ghost" onClick={() => { setEditing(s); setError(''); }}>{tr('Edit','সম্পাদনা')}</Button><Button size="sm" variant="ghost" className="text-destructive" disabled={busy} onClick={async () => { if (!confirm(tr('Remove this student?','শিক্ষার্থীকে মুছে ফেলবেন?'))) return; setBusy(true); setError(''); try { await api.deleteStudent(s.id); await query.refetch(); } catch(err) { setError((err as Error).message); } finally { setBusy(false); } }}>{tr('Delete','মুছুন')}</Button></>}</div></Card>)}</div>
    <Pager page={page} total={query.data?.total_pages ?? 0} onPage={setPage} />
    <Dialog open={Boolean(editing)} onOpenChange={open => { if (!open && !busy) setEditing(null); }}><DialogContent className="max-h-[88dvh] overflow-y-auto rounded-2xl"><DialogTitle>{existing ? tr('Edit student','শিক্ষার্থী সম্পাদনা') : tr('Add student','শিক্ষার্থী যোগ করুন')}</DialogTitle><DialogDescription>{tr('The roll identifies the student within their class and section.','রোল নম্বর শ্রেণি ও শাখায় শিক্ষার্থীকে শনাক্ত করে।')}</DialogDescription><ErrorNotice error={error} />
      <form key={existing?.id ?? 'new'} className="grid gap-3" onSubmit={async e => { e.preventDefault(); const d = new FormData(e.currentTarget); const body = { name: String(d.get('name')), roll_number: String(d.get('roll_number')), class_grade: String(d.get('class_grade')), section: String(d.get('section')) }; setBusy(true); setError(''); try { await (existing ? api.updateStudent(existing.id, body) : api.createStudent(body)); setEditing(null); await query.refetch(); } catch(err) { setError((err as Error).message); } finally { setBusy(false); } }}>
      {fields.map(([key,label,max]) => <label key={key} className="grid gap-1.5 text-sm font-medium">{label}<Input name={key} maxLength={max} defaultValue={existing?.[key]} required={key !== 'section'} /></label>)}<Button disabled={busy} className="rounded-xl">{busy ? tr('Saving…','সংরক্ষণ হচ্ছে…') : tr('Save student','সংরক্ষণ করুন')}</Button></form>
    </DialogContent></Dialog>
  </>;
}
