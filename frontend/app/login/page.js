'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth, canEnterData } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { useApiData } from '@/lib/useApiData';
import { currentFiscalYear } from '@/lib/fiscal';
import { Brand } from '@/components/Nav';
import { ShieldIcon, BuildingIcon, TruckIcon, WalletIcon, PeopleIcon, LockIcon } from '@/components/Icons';

// Demo accounts seeded by the backend (emails only; the password is in the backend guide).
const DEMO_ACCOUNTS = [
  { email: 'admin@muj.demo', name: 'Sustainability Office', desc: 'Admin · all scopes & emission factors', tag: 'ADMIN', Icon: ShieldIcon },
  { email: 'facilities@muj.demo', name: 'Facilities Management', desc: 'Fuel, refrigerants, electricity, solar, waste', tag: 'DATA', Icon: BuildingIcon },
  { email: 'transport@muj.demo', name: 'Transport', desc: 'Fleet fuel & mileage', tag: 'DATA', Icon: TruckIcon },
  { email: 'finance@muj.demo', name: 'Procurement / Finance', desc: 'RECs, procurement spend, business travel', tag: 'DATA', Icon: WalletIcon },
  { email: 'hr@muj.demo', name: 'HR / International Office', desc: 'Commuting & study abroad', tag: 'DATA', Icon: PeopleIcon },
];

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const fy = currentFiscalYear();
  const { data: summary } = useApiData(() => apiFetch(`/dashboard/summary?fy=${fy}`), `login-summary-${fy}`);
  const yearsToTarget = (summary?.netZeroTargetYear ?? 2040) - new Date().getFullYear();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setBusy(true);
    try {
      const user = await login(email.trim(), password);
      router.push(canEnterData(user) ? '/data-entry' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <section className="login-hero">
        <HeroLines />
        <Brand />
        <div style={{ position: 'relative' }}>
          <div className="hero-kicker">Net-Zero 2040 · Progress platform</div>
          <h1 className="hero-title">Tracking the road to a carbon-neutral campus.</h1>
          <p className="hero-text">
            One measured view of Scope 1, 2 and 3 emissions, calculated from department data with published
            emission factors.
          </p>
        </div>
        <div className="hero-stats">
          <HeroStat value={summary ? `${summary.reductionVsBaselinePct}%` : '—'} label="Emissions cut vs 2019" />
          <HeroStat value={yearsToTarget} label="Years to target" />
          <HeroStat value={summary ? `${Math.round(summary.renewableSharePct)}%` : '—'} label="Renewable share" />
        </div>
      </section>

      <section className="login-panel">
        <div className="login-box">
          <div className="mono-label">Secure sign-in</div>
          <h2 style={{ fontSize: 26, margin: '8px 0 6px' }}>Sign in to your department</h2>
          <p className="muted" style={{ marginBottom: 20 }}>
            Pick a demo account to fill the email, then enter the password.
          </p>

          <div className="grid" style={{ gap: 10, marginBottom: 22 }}>
            {DEMO_ACCOUNTS.map(({ email: e, name, desc, tag, Icon }) => (
              <button
                key={e}
                type="button"
                className={`role-card ${email === e ? 'selected' : ''}`}
                onClick={() => { setEmail(e); setError(''); }}
              >
                <span className="role-icon"><Icon /></span>
                <span style={{ flex: 1 }}>
                  <div className="role-name">{name}</div>
                  <div className="role-desc">{desc}</div>
                </span>
                <span className={`pill ${tag === 'ADMIN' ? '' : 'grey'}`}>{tag}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="grid" style={{ gap: 14 }}>
            <label className="field">
              <span>Email</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
            </label>
            <label className="field">
              <span>Password</span>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
            </label>
            {error && <div className="msg error">{error}</div>}
            <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>

          <p className="faint" style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 6 }}>
            <LockIcon width={13} height={13} /> The public dashboard needs no sign-in. <Link href="/" style={{ color: 'var(--green)' }}>View dashboard →</Link>
          </p>
        </div>
      </section>
    </div>
  );
}

function HeroStat({ value, label }) {
  return (
    <div>
      <div className="hero-stat-value">{value}</div>
      <div className="hero-stat-label">{label}</div>
    </div>
  );
}

// Decorative contour lines, like the prototype's login panel.
function HeroLines() {
  return (
    <svg className="hero-lines" viewBox="0 0 600 900" preserveAspectRatio="none">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path
          key={i}
          d={`M-20 ${560 + i * 70} C 150 ${480 + i * 70}, 300 ${600 + i * 60}, 640 ${300 + i * 80}`}
          stroke="#1e3428"
          strokeWidth="1.2"
          fill="none"
        />
      ))}
    </svg>
  );
}
