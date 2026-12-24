import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Languages } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { t } from '@/lib/i18n';
import { AuthShell } from '@/components/AuthShell';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function Login() {
  const { login, sessionError, refresh } = useAuth();
  const { language, setLanguage } = useLanguage();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bn = language === 'bn';
  return <AuthShell title={bn ? 'পরীক্ষকের কর্মক্ষেত্র' : 'The examiner’s workspace'} subtitle={bn ? 'উত্তরপত্র স্ক্যান, মূল্যায়ন ও পর্যালোচনা করুন।' : 'Scan answer sheets, review marks, and publish with confidence.'}>
    <form className="grid gap-4" onSubmit={async e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      setError(''); setBusy(true);
      try { await login(String(form.get('email')).trim(), String(form.get('password'))); }
      catch (err) { setError((err as Error).message); }
      finally { setBusy(false); }
    }}>
      <label className="grid gap-2 text-sm font-medium">{t('email', language)}<Input className="h-11" required name="email" type="email" autoComplete="email" placeholder="name@school.edu" /></label>
      <label className="grid gap-2 text-sm font-medium">{t('password', language)}<Input className="h-11" required name="password" type="password" autoComplete="current-password" /></label>
      <Link to="/auth/forgot-password" className="justify-self-end text-sm font-medium text-primary underline-offset-4 hover:underline">{t('forgot_password', language)}</Link>
      {(error || sessionError) && <p role="alert" className="text-sm text-destructive">{error || sessionError}</p>}
      {sessionError && <Button type="button" variant="outline" onClick={() => void refresh()}>Retry session</Button>}
      <Button disabled={busy} className="h-12 rounded-xl bg-electric-blue-600 text-white hover:bg-electric-blue-500">{busy ? (bn ? 'লগইন হচ্ছে…' : 'Signing in…') : t('login', language)}<ArrowRight className="ml-2 size-4" /></Button>
    </form>
    <div className="mt-6 flex items-center justify-between gap-3 border-t pt-5 text-sm"><Link to="/register" className="font-semibold text-primary">{t('create_account', language)}</Link><Button size="sm" variant="ghost" onClick={() => setLanguage(bn ? 'en' : 'bn')}><Languages className="mr-1.5 size-4" />{bn ? 'English' : 'বাংলা'}</Button></div>
  </AuthShell>;
}
