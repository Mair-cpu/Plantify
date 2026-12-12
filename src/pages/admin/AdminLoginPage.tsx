import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { Lock, ShieldCheck } from 'lucide-react';
import { Badge, Button, Input } from '../../components/ui';
import { useAuth } from '../../features/auth/useAuth';
import { useDocumentTitle } from '../../routes/useDocumentTitle';
import {
  formatAuthError,
  signInAdminWithEmail,
  signInAdminWithGoogle,
} from '../../services/authService';

export default function AdminLoginPage() {
  useDocumentTitle('Admin Sign In');
  const navigate = useNavigate();
  const { user, isAdmin, loading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  async function handleEmailSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Please enter your administrator email and password.');
      return;
    }

    setError(null);
    setBusy(true);
    try {
      const authorized = await signInAdminWithEmail(email, password);
      if (!authorized) {
        setError(
          'Access denied: this account does not have administrator privileges.',
        );
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    setError(null);
    setBusy(true);
    try {
      const authorized = await signInAdminWithGoogle();
      if (!authorized) {
        setError(
          'Access denied: that Google account does not have administrator privileges.',
        );
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="glass-panel space-y-6 rounded-3xl p-6 sm:p-8">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-primary text-bg-surface">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <Badge tone="neutral" label="Authorized Staff Only" />
          <h1 className="text-2xl font-semibold sm:text-3xl">Admin Sign In</h1>
          <p className="text-sm text-text-muted">
            Sign in with an administrator account to manage Plantify product CRUD, stock levels, and Cash on Delivery orders.
          </p>
        </div>

        {!loading && user && !isAdmin && !error ? (
          <div
            role="alert"
            className="rounded-xl border border-state-warning/35 bg-state-warning-bg px-4 py-3 text-sm font-medium text-state-warning"
          >
            Signed in as <strong>{user.email}</strong>, which does not have administrator privileges. Please sign in with an authorized admin account below.
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-state-error/30 bg-state-error-bg px-4 py-3 text-sm font-medium text-state-error"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleEmailSignIn} className="space-y-4">
          <Input
            label="Admin email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@plantify.garden"
          />

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
          />

          <Button
            type="submit"
            size="lg"
            isLoading={busy}
            disabled={busy}
            className="w-full"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>Sign In to Admin Workspace</span>
          </Button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-border-default" />
          <span className="mx-3 shrink-0 text-xs font-medium uppercase tracking-wider text-text-muted">
            or
          </span>
          <div className="flex-grow border-t border-border-default" />
        </div>

        <Button
          type="button"
          variant="secondary"
          size="md"
          disabled={busy}
          onClick={() => void handleGoogleSignIn()}
          className="w-full"
        >
          Continue with Admin Google Account
        </Button>

        <p className="border-t border-border-default/70 pt-4 text-center text-xs text-text-muted">
          Shopping as a customer? No account is needed —{' '}
          <Link
            to="/store"
            className="font-semibold text-accent-primary underline hover:text-accent-hover"
          >
            return to the Plant Store
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
