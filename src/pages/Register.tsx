import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthShell } from '@/components/AuthShell';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState(false);
  return <AuthShell title="Create your account" subtitle="Set up a private workspace for your school after signing in.">
    {confirm ? <p role="status">Check your inbox to verify your email, then <Link className="underline" to="/login">sign in</Link>.</p> : <form className="grid gap-4" onSubmit={async e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      setMessage('');
      if (form.get('password') !== form.get('confirm')) { setMessage('Passwords do not match.'); return; }
      setBusy(true);
      try {
        if (await register({ name: String(form.get('name')).trim(), email: String(form.get('email')).trim(), password: String(form.get('password')) })) navigate('/dashboard');
        else setConfirm(true);
      } catch (error) { setMessage((error as Error).message); }
      finally { setBusy(false); }
    }}>
      <label className="grid gap-2 text-sm font-medium">Full name<Input required name="name" maxLength={120} autoComplete="name" /></label>
      <label className="grid gap-2 text-sm font-medium">Email<Input required type="email" name="email" autoComplete="email" /></label>
      <label className="grid gap-2 text-sm font-medium">Password<Input required type="password" minLength={8} name="password" autoComplete="new-password" /></label>
      <label className="grid gap-2 text-sm font-medium">Confirm password<Input required type="password" minLength={8} name="confirm" autoComplete="new-password" /></label>
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
      <Button disabled={busy} className="h-12 rounded-xl bg-electric-blue-600 text-white hover:bg-electric-blue-500"><GraduationCap className="mr-2 size-5" />{busy ? 'Creating account…' : 'Create account'}</Button>
      <Link className="text-center text-sm font-medium text-primary underline underline-offset-4" to="/login">Back to sign in</Link>
    </form>}
  </AuthShell>;
}
