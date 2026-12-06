'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth, canEnterData } from '@/lib/auth';
import { LeafIcon } from './Icons';

export function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-mark"><LeafIcon width={15} height={15} /></span>
      <span>
        <div className="brand-name">MUJ Net-Zero Tracker</div>
        <div className="brand-sub">Manipal University Jaipur</div>
      </span>
    </Link>
  );
}

export default function Nav() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // The login page has its own full-screen layout.
  if (pathname === '/login') return null;

  const links = [
    { href: '/', label: 'Overview', show: true },
    { href: '/data-entry', label: 'Data entry', show: canEnterData(user) },
    { href: '/entries', label: 'Entries', show: canEnterData(user) },
    { href: '/emission-factors', label: 'Emission factors', show: true },
  ];

  return (
    <header className="topbar">
      <Brand />
      <nav className="tabs">
        {links.filter((l) => l.show).map((l) => (
          <Link key={l.href} href={l.href} className={`tab ${pathname === l.href ? 'active' : ''}`}>
            {l.label}
          </Link>
        ))}
      </nav>
      <span className="spacer" />
      {ready && user && (
        <>
          <div className="who">
            <div className="who-name">{user.name}</div>
            <div className="who-role">{user.role.replace('_', ' ')} · {user.department}</div>
          </div>
          <button
            className="btn"
            onClick={() => {
              logout();
              router.push('/login');
            }}
          >
            Sign out
          </button>
        </>
      )}
      {ready && !user && <Link href="/login" className="btn primary">Sign in</Link>}
    </header>
  );
}
