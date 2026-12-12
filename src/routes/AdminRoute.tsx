import { Link, Navigate, Outlet, useLocation } from 'react-router';
import { ShieldAlert } from 'lucide-react';
import { Button, Card } from '../components/ui';
import { useAuth } from '../features/auth/useAuth';

/**
 * Guards admin-only routes using the verified Firebase Auth `admin` custom claim.
 * Unauthenticated visitors are directed to `/admin/login`.
 */
export function AdminRoute() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mx-auto flex w-full max-w-6xl items-center justify-center px-4 py-16 text-text-muted"
      >
        Verifying admin access…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-16 sm:px-6">
        <Card padding="lg" className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-state-error-bg text-state-error">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold">Admin privileges required</h1>
          <p className="text-sm text-text-muted">
            Signed in as <strong className="text-text-primary">{user.email}</strong>, which does not have the <code className="rounded bg-bg-base px-1.5 py-0.5 text-xs">admin: true</code> claim.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              variant="primary"
              onClick={() => {
                void signOut();
              }}
            >
              Switch Admin Account
            </Button>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-border-default px-6 py-2.5 text-sm font-medium text-text-primary transition-colors duration-200 hover:bg-bg-base"
            >
              Back to Home
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return <Outlet />;
}
