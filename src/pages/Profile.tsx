import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, LogOut, ShieldCheck, Settings, UserRound } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export default function Profile() {
  const { user, updateProfile, logout, changePassword } = useAuth();
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bn = language === 'bn';
  const run = async (work: () => Promise<void>, success: string) => {
    setBusy(true); setMessage(''); setError('');
    try { await work(); setMessage(success); } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  return <div className="grid gap-4">
    <h1 className="text-2xl font-bold">{bn ? 'প্রোফাইল' : 'Your profile'}</h1>
    <Card className="flex items-center gap-4 rounded-2xl p-5"><div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><UserRound /></div><div className="min-w-0"><p className="font-bold">{user?.name}</p><p className="break-all text-sm text-muted-foreground">{user?.email}</p><p className="mt-1 text-xs font-medium capitalize text-primary">{user?.role.replaceAll('_', ' ')}</p></div></Card>
    {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
    {message && <p role="status" className="rounded-xl bg-primary/10 p-3 text-sm">{message}</p>}
    <Card className="rounded-2xl p-5"><form className="grid gap-3" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); void run(() => updateProfile({name: String(data.get('name')).trim()}), 'Profile saved.'); }}>
      <label className="grid gap-2 text-sm font-medium">{bn ? 'পূর্ণ নাম' : 'Display name'}<Input name="name" defaultValue={user?.name} required maxLength={120} /></label><Button className="justify-self-start rounded-xl" disabled={busy}>{bn ? 'সংরক্ষণ' : 'Save profile'}</Button>
    </form></Card>
    <Card className="grid grid-cols-2 gap-3 rounded-2xl p-5"><label className="grid gap-2 text-sm font-medium">{bn ? 'ভাষা' : 'Language'}<select className="h-10 rounded-xl border bg-background px-2" value={language} onChange={e => setLanguage(e.target.value as 'en' | 'bn')}><option value="en">English</option><option value="bn">বাংলা</option></select></label><label className="grid gap-2 text-sm font-medium">{bn ? 'থিম' : 'Appearance'}<select className="h-10 rounded-xl border bg-background px-2" value={theme} onChange={e => setTheme(e.target.value as typeof theme)}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></label></Card>
    <Card className="rounded-2xl p-5"><details><summary className="cursor-pointer font-semibold"><ShieldCheck className="mr-2 inline size-5 text-primary" />{bn ? 'পাসওয়ার্ড পরিবর্তন' : 'Change password'}</summary><form className="mt-4 grid gap-3" onSubmit={e => { e.preventDefault(); const form = e.currentTarget; const data = new FormData(form); void run(async () => { await changePassword({current_password: String(data.get('current')),new_password: String(data.get('new'))}); form.reset(); }, 'Password changed; other sessions were revoked.'); }}>
      <label className="grid gap-2 text-sm font-medium">Current password<Input name="current" type="password" autoComplete="current-password" required /></label><label className="grid gap-2 text-sm font-medium">New password<Input name="new" type="password" autoComplete="new-password" required minLength={8} /></label><Button disabled={busy} className="justify-self-start rounded-xl">Update password</Button>
    </form></details></Card>
    <div className="flex flex-wrap gap-2"><Button variant="outline" className="rounded-xl" asChild><Link to="/notifications"><Bell className="mr-2 size-4" />{bn ? 'কার্যক্রম' : 'Activity'}</Link></Button><Button variant="outline" className="rounded-xl" asChild><Link to="/settings"><Settings className="mr-2 size-4" />{bn ? 'সেটিংস' : 'Settings'}</Link></Button><Button disabled={busy} variant="outline" className="rounded-xl text-destructive" onClick={() => void run(logout, '')}><LogOut className="mr-2 size-4" />{bn ? 'লগআউট' : 'Sign out'}</Button></div>
  </div>;
}
