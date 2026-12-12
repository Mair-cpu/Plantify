import { useEffect, useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import { Card, EmptyState, Input, Skeleton } from '../../components/ui';
import { listAllUsers } from '../../services/userService';
import type { UserProfile } from '../../types';

/**
 * Read-only directory of registered Plantify users (user carts are strictly private).
 */
export function AdminUsersPanel() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    void listAllUsers()
      .then((items) => {
        if (active) setUsers(items);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Unable to load registered users.',
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q),
    );
  }, [users, search]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold sm:text-3xl">Users</h2>
        <p className="text-sm text-text-muted">
          Read-only directory of registered gardeners. User carts are private and never exposed to admins.
        </p>
      </div>

      <Card padding="sm">
        <Input
          label="Search users"
          name="adminUserSearch"
          type="search"
          placeholder="Search by name or email..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Card>

      {error ? (
        <Card className="border-state-error/30 bg-state-error-bg/40">
          <p role="alert" className="text-sm font-medium text-state-error">
            {error}
          </p>
        </Card>
      ) : loading ? (
        <Card className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
          title="No users found"
          description={
            users.length === 0
              ? 'Registered accounts will appear here once gardeners sign in.'
              : 'No users match your search.'
          }
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="visually-hidden">
                Registered Plantify users directory
              </caption>
              <thead className="border-b border-border-default bg-bg-base/70 text-xs uppercase tracking-wide text-text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Joined
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default/60">
                {filtered.map((u) => (
                  <tr key={u.uid} className="hover:bg-bg-base/35">
                    <td className="px-4 py-3.5 font-semibold text-text-primary">
                      {u.displayName}
                    </td>
                    <td className="px-4 py-3.5 text-text-muted">
                      {u.email || '—'}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-text-muted">
                      {u.createdAt
                        ? new Date(u.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
