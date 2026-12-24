import type { ReactNode } from 'react';
import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

export function useCopy() { const { language } = useLanguage(); return (en: string, bn: string) => language === 'bn' ? bn : en; }
export function PageHeader({ label, title, description, action }: { label: string; title: string; description: string; action?: ReactNode }) {
  return <header className="mb-5 flex flex-wrap items-end justify-between gap-4"><div className="min-w-0"><p className="mb-2 text-xs font-extrabold uppercase tracking-[.18em] text-primary">{label}</p><h1 className="text-3xl font-bold tracking-tight">{title}</h1><p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">{description}</p></div>{action}</header>;
}
export function Busy() { const tr = useCopy(); return <div role="status" className="my-5 flex items-center gap-3 rounded-2xl border bg-card p-5 text-sm"><Loader2 className="size-5 animate-spin text-primary" />{tr('Loading…','লোড হচ্ছে…')}</div>; }
export function ErrorNotice({ error, retry }: { error: unknown; retry?: () => void }) {
  const tr = useCopy();
  if (!error) return null;
  return <div role="alert" className="my-3 flex flex-wrap items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm"><AlertCircle className="size-5 shrink-0 text-destructive" /><p className="min-w-0 flex-1 break-words">{error instanceof Error ? error.message : String(error)}</p>{retry && <Button size="sm" variant="outline" onClick={retry}>{tr('Retry','আবার চেষ্টা করুন')}</Button>}</div>;
}
export function Empty({ children }: { children: ReactNode }) { return <div className="rounded-2xl border border-dashed bg-card px-5 py-9 text-center text-sm text-muted-foreground"><span className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Inbox className="size-5" /></span>{children}</div>; }
export function Pager({ page, total, onPage }: { page: number; total: number; onPage: (page: number) => void }) {
  const tr = useCopy();
  if (total < 2 && page === 1) return null;
  return <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>{tr('Previous','পূর্ববর্তী')}</Button><span>{page} / {Math.max(1, total)}</span><Button variant="outline" size="sm" disabled={page >= total} onClick={() => onPage(page + 1)}>{tr('Next','পরবর্তী')}</Button></div>;
}
export function SheetStatus({ status }: { status: string }) {
  const tr = useCopy();
  const labels: Record<string, [string, string]> = { uploaded: ['Uploaded','আপলোড হয়েছে'], ocr_processing: ['Reading scan','স্ক্যান পড়া হচ্ছে'], ocr_review: ['Check OCR','OCR যাচাই করুন'], ready_for_grading: ['Ready for grading','মূল্যায়নের জন্য প্রস্তুত'], ai_grading: ['AI grading','AI মূল্যায়ন'], provisional_result: ['Provisional','অস্থায়ী ফল'], needs_teacher_review: ['Teacher review','শিক্ষকের পর্যালোচনা'], approved: ['Approved','অনুমোদিত'], rejected: ['Rejected','প্রত্যাখ্যাত'], failed: ['Failed','ব্যর্থ'] };
  const label = labels[status];
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${status === 'approved' ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300' : 'bg-primary/10 text-primary'}`}>{label ? tr(...label) : status}</span>;
}
