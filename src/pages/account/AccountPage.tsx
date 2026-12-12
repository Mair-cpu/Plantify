import { useState } from 'react';
import { Link } from 'react-router';
import { LogOut, RefreshCw, ShieldCheck } from 'lucide-react';
import { Badge, Button, Card } from '../../components/ui';
import { useAuth } from '../../features/auth/useAuth';
import { OrderHistory } from '../../features/orders/OrderHistory';
import { ScanHistoryList } from '../../features/scans/ScanHistoryList';
import { useDocumentTitle } from '../../routes/useDocumentTitle';

export default function AccountPage() {
  useDocumentTitle('Account');
  const { user, profile, isAdmin, signOut, refreshClaims } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [claimMessage, setClaimMessage] = useState<string | null>(null);

  async function handleRefreshClaims() {
    setRefreshing(true);
    setClaimMessage(null);
    try {
      const nextAdmin = await refreshClaims();
      setClaimMessage(
        nextAdmin
          ? 'Admin permissions verified.'
          : 'Permissions refreshed (standard user account).',
      );
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Your Account</h1>
          <p className="mt-1 text-text-muted">
            Manage your profile, orders, and saved leaf scan history.
          </p>
        </div>
        {isAdmin ? (
          <Badge tone="success" label="Admin" />
        ) : (
          <Badge tone="neutral" label="Gardener" />
        )}
      </div>

      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold">
              {profile?.displayName || user?.displayName || 'Plantify Gardener'}
            </h2>
            <p className="text-sm text-text-muted">{profile?.email || user?.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin ? (
              <Link
                to="/admin"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent-primary px-5 py-2.5 text-sm font-medium text-bg-surface transition-colors duration-200 hover:bg-accent-hover"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin Workspace</span>
              </Link>
            ) : null}

            <Button
              variant="secondary"
              size="md"
              isLoading={refreshing}
              onClick={handleRefreshClaims}
            >
              <RefreshCw className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
              Refresh Access
            </Button>

            <Button variant="ghost" size="md" onClick={signOut}>
              <LogOut className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        </div>

        {claimMessage ? (
          <p role="status" className="text-sm text-text-muted">
            {claimMessage}
          </p>
        ) : null}
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {user ? <OrderHistory uid={user.uid} /> : null}

        {user ? <ScanHistoryList uid={user.uid} /> : null}
      </div>
    </div>
  );
}
