import { NavLink } from 'react-router-dom';
import { BarChart3, FileText, LayoutDashboard, ScanLine, UserRound } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const tabs = [
  ['/dashboard', 'Dashboard', 'ড্যাশবোর্ড', LayoutDashboard], ['/examinations', 'Exams', 'পরীক্ষা', FileText], ['/scan', 'Scan', 'স্ক্যান', ScanLine], ['/results', 'Results', 'ফলাফল', BarChart3], ['/profile', 'Profile', 'প্রোফাইল', UserRound],
] as const;
export function BottomNavigation() {
  const { language } = useLanguage();
  return <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg"><div className="mx-auto grid max-w-3xl grid-cols-5 gap-1 px-1 py-2">
    {tabs.map(([path,en,bn,Icon]) => <NavLink key={path} to={path} className={({isActive}) => `relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold ${isActive ? 'bg-electric-blue-500/15 text-electric-blue-700 dark:text-electric-blue-300' : 'text-muted-foreground hover:bg-muted'}`}><Icon className="size-5" aria-hidden />{language === 'bn' ? bn : en}</NavLink>)}
  </div></nav>;
}
