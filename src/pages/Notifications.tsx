import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Busy, Empty, ErrorNotice, PageHeader, useCopy } from '@/components/WorkflowUI';

export default function Notifications() {
  const { user } = useAuth();
  const tr = useCopy();
  const q = useQuery({ queryKey: ['activity',user?.id], queryFn: api.getActivity, refetchInterval: 15000 });
  return <><PageHeader label={tr('Activity','কার্যক্রম')} title={tr('Workspace updates','কর্মক্ষেত্রের আপডেট')} description={tr('Recent uploads, processing events, and approvals.','সাম্প্রতিক আপলোড, প্রক্রিয়াকরণ ও অনুমোদন।')} />
    {q.isPending && <Busy />}<ErrorNotice error={q.error} retry={() => void q.refetch()} />
    {q.data && !q.data.length && <Empty>{tr('No updates yet.','এখনো কোনো আপডেট নেই।')}</Empty>}
    <div className="grid gap-2">{q.data?.map(item => <Link key={item.id} to={`/results/${item.answer_sheet_id}`} className="grid gap-1 rounded-xl border bg-card p-4 hover:bg-muted"><p className="text-sm font-semibold">{item.action}</p><time className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleString()}</time></Link>)}</div>
  </>;
}
