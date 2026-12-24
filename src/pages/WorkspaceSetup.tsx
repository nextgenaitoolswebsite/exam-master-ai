import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import { AuthShell } from '@/components/AuthShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function WorkspaceSetup() {
  const { refresh, user, logout } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return <AuthShell title="Create your school workspace" subtitle="If you’re joining an existing school, ask its administrator to provision your account rather than creating a new workspace.">
    <form className="grid gap-4" onSubmit={async e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      setBusy(true); setError('');
      try { await api.createWorkspace(String(form.get('name'))); await refresh(); }
      catch (err) { setError((err as Error).message); }
      finally { setBusy(false); }
    }}>
      <p className="text-sm text-muted-foreground">Signed in as {user?.email}</p>
      <label className="grid gap-2 text-sm font-medium">School or organization name<Input name="name" required maxLength={160} autoComplete="organization" /></label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button disabled={busy} className="h-11 rounded-xl">{busy ? 'Creating…' : 'Create workspace'}</Button>
      <Button type="button" variant="ghost" onClick={() => void logout().catch(err => setError(err.message))}>Sign out</Button>
    </form>
  </AuthShell>;
}
