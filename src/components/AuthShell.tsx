import type { ReactNode } from 'react';
import { GraduationCap } from 'lucide-react';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-navy-900 px-5 py-12">
    <div aria-hidden className="pointer-events-none absolute -right-24 -top-48 size-[32rem] rounded-full border-[56px] border-white/5" />
    <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full border-[36px] border-electric-blue-500/15" />
    <section className="relative w-full max-w-md rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-2xl sm:p-9">
      <div className="mb-6 flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-electric-blue-600 text-white"><GraduationCap className="size-6" /></span><span className="font-bold tracking-tight">ExamMaster AI</span></div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">{subtitle}</p>
      <div className="[&_button]:rounded-xl [&_input]:rounded-xl [&_label]:text-sm">{children}</div>
    </section>
  </main>;
}
