import { useState } from 'react';
import { Download, FileCheck2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ErrorNotice, useCopy } from '@/components/WorkflowUI';
import { saveExcel, savePdf, type MarksheetData } from '@/lib/marksheet-export';

export function Marksheet(props: MarksheetData) {
  const { final,questions } = props;
  const tr = useCopy();
  const [error,setError] = useState('');
  const [exporting,setExporting] = useState(false);
  const download = async (kind:'pdf'|'excel') => {
    setError(''); setExporting(true);
    try { await (kind==='pdf' ? savePdf(props) : saveExcel(props)); } catch (e) { setError((e as Error).message); } finally { setExporting(false); }
  };
  return <Card className="mb-4 rounded-2xl p-5"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><FileCheck2 className="size-5" /></span><div><h2 className="font-bold">{tr('Approved marksheet','অনুমোদিত নম্বরপত্র')}</h2><p className="text-xs text-muted-foreground">{new Date(final.approved_at).toLocaleString()}</p></div></div>
    <div className="my-4 rounded-xl bg-primary/5 p-4"><p className="text-3xl font-bold tracking-tight">{final.total} <span className="text-lg text-muted-foreground">/ {final.maximum}</span></p><p className="mt-1 text-sm font-semibold">{final.percentage}% · {final.pass ? tr('Pass','উত্তীর্ণ') : tr('Fail','অনুত্তীর্ণ')}</p></div>
    <div className="divide-y">{questions.map(q=><div key={q.id} className="flex justify-between gap-3 py-2 text-sm"><p className="min-w-0 break-words"><strong>Q{q.question_number}.</strong> {q.question_text}</p><p className="shrink-0 font-semibold tabular-nums">{final.marks[q.id]} / {q.max_marks}</p></div>)}</div>
    {final.comments && <p className="mt-3 whitespace-pre-wrap rounded-xl border p-3 text-sm">{final.comments}</p>}
    <ErrorNotice error={error} />
    <div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" className="rounded-xl" disabled={exporting} onClick={()=>void download('pdf')}><Download className="mr-2 size-4" />PDF</Button><Button variant="outline" className="rounded-xl" disabled={exporting} onClick={()=>void download('excel')}><Download className="mr-2 size-4" />Excel</Button></div>
    {exporting && <p role="status" className="mt-2 text-xs text-muted-foreground">{tr('Preparing download…','ডাউনলোড প্রস্তুত হচ্ছে…')}</p>}
  </Card>;
}
