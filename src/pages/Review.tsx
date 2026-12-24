import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, FileText, Sparkles } from 'lucide-react';
import { api, type ReviewData } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { Busy, Empty, ErrorNotice, PageHeader, SheetStatus, useCopy } from '@/components/WorkflowUI';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Marksheet } from '@/components/Marksheet';

export default function Review() {
  const { id = '' } = useParams();
  return <SheetReview id={id} key={id} />;
}
function SheetReview({id}: {id: string}) {
  const {user} = useAuth();
  const tr = useCopy();
  const qc = useQueryClient();
  const [error,setError] = useState('');
  const [busy,setBusy] = useState('');
  const [language,setLanguage] = useState<'auto'|'bn'|'en'>('auto');
  const [permission,setPermission] = useState(false);
  const [suggestions,setSuggestions] = useState<Record<string,string>>({});
  const [draftAnswers,setDraftAnswers] = useState<Record<string,string>>({});
  const [entered,setEntered] = useState<Record<string,string>>({});
  const [comments,setComments] = useState('');
  const [selected,setSelected] = useState('');
  const canApprove = user?.role !== 'examiner';
  const key = ['review',user?.id,id];
  const sheet = useQuery({queryKey:['sheet',user?.id,id],queryFn:()=>api.getAnswerSheet(id)});
  const review = useQuery({queryKey:key,queryFn:()=>api.getReview(id),refetchInterval:q => q.state.data?.working ? 2500 : false});
  const examId = sheet.data?.examination_id;
  const questionQuery = useQuery({queryKey:['review-questions',user?.id,examId],enabled:Boolean(examId),queryFn:async()=>{const [exam,questions]=await Promise.all([api.getExamination(examId!),api.getQuestions(examId!)]);return {exam,questions};}});
  const data = review.data;
  const frozen = Boolean(busy) || Boolean(data?.working);
  const approved = data?.status === 'approved';
  const rejected = data?.status === 'rejected';
  const pages = sheet.data?.pages ?? [];
  const page = pages.find(x => x.id === selected) ?? pages[0];
  const transcript = data?.page_ocr.find(p => p.page_id === page?.id);
  const questions = questionQuery.data?.questions ?? [];
  const totalConfigured = questionQuery.data?.exam.total_marks;
  const totalsMatch = totalConfigured !== undefined && questions.length > 0 && questions.reduce((n,q)=>n+Math.round(q.max_marks*100),0) === Math.round(totalConfigured*100);
  const selectedMarks = questions.map(q => [q.id,entered[q.id] ?? ''] as const);
  const validMarks = totalsMatch && selectedMarks.every(([qid,value]) => value.trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 && Number(value) <= (questions.find(q=>q.id===qid)?.max_marks ?? 0));
  const action = async (name: string, payload: Record<string,unknown>, keyName: string = name) => {
    if (!data || frozen) return false;
    setError(''); setBusy(keyName);
    try {
      const next = await api.reviewAction(id,name,{version:data.version,...payload});
      if (name === 'suggest-mappings') setSuggestions(next.suggestions ?? {});
      else {
        qc.setQueryData<ReviewData>(key,next);
        void qc.invalidateQueries({queryKey:['dashboard',user?.id]});
        void qc.invalidateQueries({queryKey:['results',user?.id]});
        void qc.invalidateQueries({queryKey:['activity',user?.id]});
        if (name === 'ocr' || name === 'transcribe') { setSuggestions({}); setDraftAnswers({}); setEntered({}); }
      }
      return true;
    } catch(err) { setError((err as Error).message); await review.refetch(); return false; }
    finally { setBusy(''); }
  };
  if (sheet.isPending || review.isPending || (examId && questionQuery.isPending)) return <Busy />;
  if (!sheet.data || !data || !questionQuery.data) return <><Button asChild size="sm" variant="ghost"><Link to="/results"><ArrowLeft className="mr-2 size-4" />{tr('Results','ফলাফল')}</Link></Button><ErrorNotice error={sheet.error || review.error || questionQuery.error || 'Review unavailable'} retry={() => {void sheet.refetch();void review.refetch();if(examId) void questionQuery.refetch();}} /></>;
  const confirmTranscriptChange = () => (!Object.keys(data.question_answers).length && !Object.keys(data.provisional).length) || confirm(tr('Changing the transcription clears all confirmed mappings and AI suggestions. Continue?','পাঠ্য পরিবর্তন করলে সব নিশ্চিত উত্তর-মিল ও AI পরামর্শ মুছে যাবে। চালিয়ে যাবেন?'));
  return <>
    <Button asChild size="sm" variant="ghost" className="mb-2"><Link to="/results"><ArrowLeft className="mr-2 size-4" />{tr('Results','ফলাফল')}</Link></Button>
    <PageHeader label={tr('Sheet review','উত্তরপত্র পর্যালোচনা')} title={sheet.data.student_name} description={sheet.data.exam_name} action={<SheetStatus status={data.status} />} />
    <ErrorNotice error={error || data.last_error} />
    {frozen && <p role="status" className="mb-4 rounded-xl bg-primary/10 p-3 text-sm">{tr('Processing…','প্রক্রিয়াকরণ চলছে…')}</p>}
    {data.final_result && <Marksheet sheet={sheet.data} exam={questionQuery.data.exam} questions={questions} final={data.final_result} />}
    {page && <Card className="mb-4 rounded-2xl p-4 sm:p-5"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">{tr('Original scan and text','মূল স্ক্যান ও পাঠ্য')}</h2><select aria-label={tr('Page','পৃষ্ঠা')} className="h-9 rounded-lg border bg-background px-2 text-sm" value={page.id} onChange={e=>setSelected(e.target.value)}>{pages.map(item=><option value={item.id} key={item.id}>{item.media_type==='application/pdf' ? 'PDF' : `${tr('Page','পৃষ্ঠা')} ${item.page_number}`}</option>)}</select></div>
    <div className="grid gap-3 sm:grid-cols-2"><div><a className="text-sm font-semibold text-primary underline" href={page.url} target="_blank" rel="noreferrer">{page.media_type==='application/pdf' ? tr('Download private PDF','ব্যক্তিগত PDF নামান') : tr('Open full image','পুরো ছবি খুলুন')}</a>{page.media_type !== 'application/pdf' && <img key={page.id} alt={`${tr('Scan page','স্ক্যান পৃষ্ঠা')} ${page.page_number}`} className="mt-2 max-h-72 w-full rounded-xl border bg-muted object-contain" src={page.url} />}</div>
      <form key={`${page.id}:${transcript?.text ?? ''}`} className="grid content-start gap-2" onSubmit={e=>{e.preventDefault(); if(confirmTranscriptChange()) void action('transcribe',{page_id:page.id,text:String(new FormData(e.currentTarget).get('text'))});}}>
        <label className="grid gap-2 text-sm font-semibold">{tr('OCR or manual transcription','OCR বা হাতে লিখে পাঠ্য')}<Textarea disabled={frozen} readOnly={approved || rejected} maxLength={14000} className="min-h-36" name="text" defaultValue={transcript?.text ?? ''} /></label>
        {transcript?.confidence != null && <p className={`text-xs ${transcript.confidence < .8 ? 'font-bold text-amber-800 dark:text-amber-300' : 'text-muted-foreground'}`}>{tr('OCR confidence','OCR নির্ভরযোগ্যতা')}: {Math.round(transcript.confidence*100)}% {transcript.confidence < .8 && tr('· Check against the image','· মূল ছবি দেখে যাচাই করুন')}</p>}
        {!approved && !rejected && <Button variant="outline" className="justify-self-start rounded-xl" disabled={frozen}>{tr('Save transcription','পাঠ্য সংরক্ষণ')}</Button>}
      </form>
    </div>
    {!approved && !rejected && <div className="mt-4 rounded-xl bg-muted/70 p-3"><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={permission} onChange={e=>setPermission(e.target.checked)} className="mt-1" />{tr('I am authorized to send scan images to Google Vision and mapped answer text and rubrics to OpenAI when I request it.','অনুরোধ করলে Google Vision-এ স্ক্যান এবং OpenAI-তে উত্তর ও মূল্যায়নের মানদণ্ড পাঠানোর অনুমতি আমার আছে।')}</label>{page.media_type !== 'application/pdf' && <div className="mt-3 flex flex-wrap gap-2"><select aria-label="OCR language" className="h-9 rounded-lg border bg-background px-2 text-sm" value={language} onChange={e=>setLanguage(e.target.value as typeof language)}><option value="auto">{tr('Auto detect','স্বয়ংক্রিয়')}</option><option value="bn">বাংলা</option><option value="en">English</option></select><Button size="sm" disabled={frozen || !permission} onClick={()=> {if(confirmTranscriptChange()) void action('ocr',{page_id:page.id,language,allow_provider:true});}}><Sparkles className="mr-2 size-4" />{tr('Read this page','এই পৃষ্ঠা পড়ুন')}</Button></div>}{page.media_type === 'application/pdf' && <p className="mt-2 text-xs text-muted-foreground">{tr('For PDF files, open the original and transcribe manually. OCR runs on uploaded images only.','PDF খুলে হাতে পাঠ্য লিখুন। OCR শুধু ছবিতে চলে।')}</p>}</div>}
    </Card>}
    {!approved && <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold">{tr('Questions and marks','প্রশ্ন ও নম্বর')}</h2><p className="text-sm text-muted-foreground">{tr('Confirm each mapping before asking for an AI suggestion.','AI পরামর্শ চাওয়ার আগে উত্তর-মিল নিশ্চিত করুন।')}</p></div>{!rejected && <Button size="sm" variant="outline" disabled={frozen || !data.page_ocr.some(p=>p.text.trim())} onClick={()=>void action('suggest-mappings',{})}>{tr('Suggest mappings','উত্তর-মিল প্রস্তাব করুন')}</Button>}</div>
      {!totalsMatch && <p role="alert" className="mb-3 rounded-xl bg-amber-500/10 p-3 text-sm">{tr('Fix the question marks before grading or approval.','মূল্যায়ন বা অনুমোদনের আগে প্রশ্নের মোট নম্বর ঠিক করুন।')} <Link to={`/examinations/${examId}/questions`} className="font-bold text-primary underline">{tr('Open answer key','উত্তরসূচি খুলুন')}</Link></p>}
      {!questions.length && <Empty>{tr('No questions are configured.','কোনো প্রশ্ন যোগ করা হয়নি।')}</Empty>}
      <div className="grid gap-3">{questions.map(q=>{
        const answer=data.question_answers[q.id]; const suggestion=data.provisional[q.id]; const draft=draftAnswers[q.id] ?? answer ?? ''; const candidate=suggestions[q.id];
        return <Card key={q.id} className="grid gap-3 rounded-2xl p-4"><div><p className="mb-1 text-xs font-bold uppercase tracking-widest text-primary">Q{q.question_number} · {q.max_marks} {tr('marks','নম্বর')}</p><h3 className="whitespace-pre-wrap font-bold">{q.question_text}</h3></div>
          <details className="text-sm"><summary className="cursor-pointer font-medium text-primary">{tr('Answer key and rubric','উত্তরসূচি ও মানদণ্ড')}</summary><p className="mt-2 whitespace-pre-wrap">{q.correct_answer}</p>{[q.marking_rubric,q.alternatives,q.partial_marking_rules].filter(Boolean).map((line,i)=><p key={i} className="mt-1 whitespace-pre-wrap text-muted-foreground">{line}</p>)}{q.subquestions.map((item,i)=><p key={i} className="mt-1 text-xs">{item.sub_question_label} · {item.sub_question_text} · {item.max_marks} · {item.correct_answer}</p>)}</details>
          {candidate && !rejected && <div className="rounded-xl border border-violet-500/30 bg-violet-500/5 p-3 text-sm"><p className="font-semibold">{tr('Unconfirmed OCR match','অনিশ্চিত OCR মিল')}</p><p className="my-2 max-h-28 overflow-auto whitespace-pre-wrap">{candidate}</p><Button size="sm" variant="outline" disabled={frozen} onClick={()=>setDraftAnswers(prev=>({...prev,[q.id]:candidate}))}>{tr('Copy to editor','সম্পাদকে কপি করুন')}</Button></div>}
          <label className="grid gap-2 text-sm font-semibold">{tr('Mapped student answer','মিলানো শিক্ষার্থীর উত্তর')}<Textarea maxLength={14000} disabled={frozen} readOnly={rejected} value={draft} onChange={e=>setDraftAnswers(prev=>({...prev,[q.id]:e.target.value}))} placeholder={tr('Enter the text or confirm a blank answer.','পাঠ্য লিখুন বা ফাঁকা উত্তর নিশ্চিত করুন।')} /></label>
          <p className="text-xs text-muted-foreground">{answer === undefined ? tr('Not yet confirmed','এখনো নিশ্চিত নয়') : !answer.trim() ? tr('Confirmed blank','ফাঁকা নিশ্চিত') : tr('Confirmed mapping','উত্তর-মিল নিশ্চিত')}</p>
          {!rejected && <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={frozen || draft===answer} onClick={()=>void action('mapping',{question_id:q.id,answer:draft}).then(ok=>{if(ok) setEntered(prev=>{const next={...prev};delete next[q.id];return next;});})}>{tr('Confirm mapping','উত্তর-মিল নিশ্চিত করুন')}</Button><Button size="sm" variant="outline" disabled={frozen || !permission || !answer?.trim() || draft !== answer || !totalsMatch} onClick={()=>void action('grade',{question_id:q.id,allow_provider:true},q.id)}><Sparkles className="mr-2 size-4" />{suggestion ? tr('Re-evaluate','আবার মূল্যায়ন') : tr('Suggest marks','নম্বর প্রস্তাব করুন')}</Button></div>}
          {suggestion && <div className="grid gap-2 rounded-xl bg-primary/5 p-3 text-sm"><p className="font-bold">{tr('Provisional AI marks','AI প্রস্তাবিত নম্বর')}: {suggestion.awarded_marks}/{q.max_marks} · {Math.round(suggestion.confidence*100)}% {tr('confidence','নির্ভরযোগ্যতা')}{suggestion.needs_teacher_review && ` · ${tr('Uncertain','অনিশ্চিত')}`}</p><p className="whitespace-pre-wrap">{suggestion.explanation}</p>{suggestion.evidence.map((quote,i)=><blockquote key={i} className="border-l-2 border-primary pl-2 text-muted-foreground">{quote}</blockquote>)}{([[tr('Correct concepts','সঠিক ধারণা'),suggestion.correct_concepts],[tr('Missing concepts','অনুপস্থিত ধারণা'),suggestion.missing_concepts],[tr('Mistakes','ভুল'),suggestion.mistakes]] as const).map(([label,values])=>values.length ? <p key={label}><strong>{label}: </strong>{values.join('; ')}</p>:null)}{canApprove && !rejected && <Button className="justify-self-start" size="sm" variant="outline" disabled={frozen} onClick={()=>setEntered(prev=>({...prev,[q.id]:String(suggestion.awarded_marks)}))}>{tr('Use suggested marks','প্রস্তাবিত নম্বর ব্যবহার করুন')}</Button>}</div>}
          {canApprove && !rejected && <label className="grid max-w-48 gap-2 text-sm font-semibold">{tr('Teacher marks','শিক্ষকের নম্বর')}<Input disabled={frozen} type="number" min="0" max={q.max_marks} step="0.01" value={entered[q.id] ?? ''} onChange={e=>setEntered(prev=>({...prev,[q.id]:e.target.value}))} /></label>}
        </Card>;
      })}</div>
      {canApprove && <Card className="mt-4 rounded-2xl p-4"><h2 className="font-bold">{tr('Teacher decision','শিক্ষকের সিদ্ধান্ত')}</h2>{rejected ? <Button className="mt-3" disabled={frozen} onClick={()=>void action('reopen',{})}>{tr('Reopen review','পর্যালোচনা আবার খুলুন')}</Button> : <><label className="my-3 grid gap-2 text-sm font-medium">{tr('Comments (required to reject)','মন্তব্য (প্রত্যাখ্যান করতে আবশ্যক)')}<Textarea disabled={frozen} maxLength={4000} value={comments} onChange={e=>setComments(e.target.value)} /></label><div className="flex flex-wrap gap-2"><Button disabled={frozen || !validMarks} onClick={()=>{if(confirm(tr('Approve these final marks? This locks the marksheet.','চূড়ান্ত নম্বর অনুমোদন করবেন? নম্বরপত্র লক হয়ে যাবে।'))) void action('approve',{marks:Object.fromEntries(selectedMarks.map(([qid,value])=>[qid,Number(value)])),comments});}}><CheckCircle2 className="mr-2 size-4" />{tr('Approve marksheet','নম্বরপত্র অনুমোদন')}</Button><Button disabled={frozen || !comments.trim()} variant="outline" className="text-destructive" onClick={()=>{if(confirm(tr('Reject this evaluation?','এই মূল্যায়ন প্রত্যাখ্যান করবেন?'))) void action('reject',{comments});}}>{tr('Reject','প্রত্যাখ্যান')}</Button></div></>}</Card>}
      {!canApprove && <p className="mt-4 flex gap-2 text-sm text-muted-foreground"><FileText className="size-4" />{tr('An authorized teacher or reviewer must approve final marks.','চূড়ান্ত নম্বর অনুমোদন করবেন অনুমোদিত শিক্ষক বা পর্যালোচক।')}</p>}
    </>}
  </>;
}
