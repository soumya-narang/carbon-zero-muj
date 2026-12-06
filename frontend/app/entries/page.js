'use client';

import { useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { useApiData } from '@/lib/useApiData';
import { useAuth, canEnterData, isAdmin } from '@/lib/auth';
import { currentFiscalYear, fiscalYearOptions, SCOPE_LABELS } from '@/lib/fiscal';

export default function EntriesPage() {
  return (
    <RequireAuth allow={canEnterData}>
      <EntriesList />
    </RequireAuth>
  );
}

const STATUS_PILL = { APPROVED: '', SUBMITTED: 'amber', DRAFT: 'grey' };

function EntriesList() {
  const { authFetch, user } = useAuth();
  const [fy, setFy] = useState(currentFiscalYear());
  const [scope, setScope] = useState('');

  const params = new URLSearchParams({ fy });
  if (scope) params.set('scope', scope);
  const path = `/entries?${params}`;
  const { data, error, loading } = useApiData(() => authFetch(path), path);
  const entries = data?.entries || [];

  const totalKg = entries.reduce((sum, e) => sum + (e.calculatedCo2eKg || 0), 0);
  const byScope = entries.reduce((acc, e) => ({ ...acc, [e.scope]: (acc[e.scope] || 0) + (e.calculatedCo2eKg || 0) }), {});

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Entries</h1>
          <p className="page-sub">
            {isAdmin(user) ? 'Submitted data from all departments.' : `Submitted data for ${user.department}.`} Shows up to 200 most recent.
          </p>
        </div>
        <div className="toolbar">
          <label className="field">
            <span>Fiscal year</span>
            <select className="input" value={fy} onChange={(e) => setFy(e.target.value)}>
              {fiscalYearOptions().map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Scope</span>
            <select className="input" value={scope} onChange={(e) => setScope(e.target.value)}>
              <option value="">All scopes</option>
              {Object.entries(SCOPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>
      </div>

      {error && <div className="alert">{error}</div>}

      <div className="grid grid-kpi" style={{ marginBottom: 16 }}>
        <Stat label="Entries" value={entries.length.toLocaleString('en-IN')} />
        <Stat label="Total" value={(totalKg / 1000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} unit="tCO₂e" />
        {Object.keys(SCOPE_LABELS).filter((s) => byScope[s] !== undefined).map((s) => (
          <Stat key={s} label={SCOPE_LABELS[s]} value={(byScope[s] / 1000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} unit="tCO₂e" />
        ))}
      </div>

      <div className="card" style={{ padding: '8px 8px' }}>
        {loading ? (
          <div className="loading">Loading entries…</div>
        ) : entries.length === 0 ? (
          <div className="loading">No entries found</div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Scope</th>
                  <th>Input</th>
                  <th className="num">Value</th>
                  <th>Details</th>
                  <th className="num">kgCO₂e</th>
                  <th>Factor used</th>
                  <th>Department</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e._id}>
                    <td className="mono">{e.reportingPeriod}</td>
                    <td><span className="pill grey">{SCOPE_LABELS[e.scope] || e.scope}</span></td>
                    <td>
                      <div>{e.inputKey.replaceAll('_', ' ')}</div>
                      <div className="faint">{e.subCategory}</div>
                    </td>
                    <td className="num">{e.value?.toLocaleString('en-IN')} <span className="faint">{e.unit}</span></td>
                    <td className="faint">{Object.entries(e.metadata || {}).map(([k, v]) => `${k}: ${v}`).join(', ') || '—'}</td>
                    <td className="num" style={{ fontWeight: 500 }}>{e.calculatedCo2eKg?.toLocaleString('en-IN')}</td>
                    <td className="faint">{e.factorUsed?.factorKey ? `× ${e.factorUsed.value} ${e.factorUsed.unit}` : '—'}</td>
                    <td>{e.department}</td>
                    <td><span className={`pill ${STATUS_PILL[e.status] ?? 'grey'}`}>{e.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, unit }) {
  return (
    <div className="card" style={{ padding: '16px 20px' }}>
      <div className="mono-label">{label}</div>
      <div className="kpi-value" style={{ fontSize: 26, marginTop: 6 }}>
        {value}{unit && <span className="kpi-unit">{unit}</span>}
      </div>
    </div>
  );
}
