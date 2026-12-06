'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

/**
 * Wraps a page that needs a logged-in user.
 * `allow(user)` optionally restricts it further (e.g. by role).
 * This only controls what the UI shows; the backend enforces real permissions.
 */
export default function RequireAuth({ allow, children }) {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace('/login');
  }, [ready, user, router]);

  if (!ready || !user) return <div className="loading">Loading…</div>;
  if (allow && !allow(user)) {
    return (
      <div className="page">
        <div className="alert">Your role ({user.role}) does not have access to this page.</div>
      </div>
    );
  }
  return children;
}
