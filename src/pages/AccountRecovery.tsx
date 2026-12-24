import { AuthView, NeonAuthUIProvider } from '@neondatabase/auth/react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { authClient } from '@/lib/auth-client';
import { AuthShell } from '@/components/AuthShell';
import { useTheme } from '@/contexts/ThemeContext';

export default function AccountRecovery() {
  const navigate = useNavigate();
  const { path } = useParams();
  const { theme } = useTheme();
  const reset = path === 'reset-password';
  return <AuthShell title={reset ? 'Choose a new password' : 'Recover your account'} subtitle="Password recovery is managed securely by Neon Auth.">
    <NeonAuthUIProvider authClient={authClient} defaultTheme={theme} basePath="/auth" credentials={{ forgotPassword: true }} navigate={href => navigate(href)} replace={href => navigate(href, { replace: true })} Link={({ href, ...props }) => <Link to={href} {...props} />}>
      <AuthView view={reset ? 'RESET_PASSWORD' : 'FORGOT_PASSWORD'} redirectTo="/login" classNames={{ base: 'w-full border-0 shadow-none', header: 'sr-only', content: 'p-0', footer: 'hidden', form: { input: 'h-11 rounded-xl border border-input bg-background px-3 text-foreground', primaryButton: 'h-11 w-full rounded-xl bg-electric-blue-600 font-semibold text-white hover:bg-electric-blue-700', error: 'text-destructive' } }} />
    </NeonAuthUIProvider>
    <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-primary"><Link to="/login">Back to sign in</Link>{reset && <Link to="/auth/forgot-password">Request a new link</Link>}</div>
  </AuthShell>;
}
