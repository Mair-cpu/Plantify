import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Badge, Button, Card, Input } from '../../components/ui';
import { useAuth } from '../../features/auth/useAuth';
import { useDocumentTitle } from '../../routes/useDocumentTitle';
import { formatAuthError } from '../../services/authService';

interface LocationState {
  from?: { pathname: string; search?: string };
}

export default function SignInPage() {
  useDocumentTitle('Sign In');
  const { user, loading, isConfigured, signIn, signUp, signInGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const state = location.state as LocationState | null;
  const redirectTo = state?.from
    ? `${state.from.pathname}${state.from.search ?? ''}`
    : '/account';

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!isConfigured) {
      setErrorMessage('Firebase is not configured yet. Add your VITE_FIREBASE_* keys to .env.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        await signUp(email, password, displayName);
      } else {
        await signIn(email, password);
      }
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrorMessage(formatAuthError(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage(null);
    if (!isConfigured) {
      setErrorMessage('Firebase is not configured yet. Add your VITE_FIREBASE_* keys to .env.');
      return;
    }

    setSubmitting(true);
    try {
      await signInGoogle();
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setErrorMessage(formatAuthError(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md space-y-6 px-4 py-12 sm:px-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-semibold sm:text-4xl">
          {mode === 'signin' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="text-text-muted">
          {mode === 'signin'
            ? 'Sign in to check orders, saved leaf scans, and your garden cart.'
            : 'Join Plantify to save your cart, place orders, and keep leaf scan history.'}
        </p>
      </div>

      {!isConfigured ? (
        <Card padding="sm" className="border-state-warning/40 bg-state-warning-bg/50">
          <div className="space-y-2">
            <Badge tone="warning" label="Firebase config needed" />
            <p className="text-sm text-state-warning">
              Add your <code>VITE_FIREBASE_*</code> values to <code>.env</code> (see <code>.env.example</code>) to enable sign-in.
            </p>
          </div>
        </Card>
      ) : null}

      <Card padding="lg" className="space-y-6">
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 gap-2 rounded-full bg-bg-base p-1 border border-border-default"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => {
              setMode('signin');
              setErrorMessage(null);
            }}
            className={[
              'min-h-[44px] rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer',
              mode === 'signin'
                ? 'bg-accent-primary text-bg-surface'
                : 'text-text-primary hover:text-accent-hover',
            ].join(' ')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => {
              setMode('signup');
              setErrorMessage(null);
            }}
            className={[
              'min-h-[44px] rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer',
              mode === 'signup'
                ? 'bg-accent-primary text-bg-surface'
                : 'text-text-primary hover:text-accent-hover',
            ].join(' ')}
          >
            Create Account
          </button>
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-xl border border-state-error/30 bg-state-error-bg px-4 py-3 text-sm font-medium text-state-error"
          >
            {errorMessage}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' ? (
            <Input
              label="Full name"
              type="text"
              name="displayName"
              autoComplete="name"
              placeholder="Amina Patel"
              required
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          ) : null}

          <Input
            label="Email address"
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            placeholder="gardener@example.com"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            minLength={6}
            hint={mode === 'signup' ? 'At least 6 characters.' : undefined}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={submitting}
            className="w-full"
          >
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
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
          size="lg"
          disabled={submitting}
          onClick={handleGoogleSignIn}
          className="w-full"
        >
          Continue with Google
        </Button>
      </Card>
    </div>
  );
}
