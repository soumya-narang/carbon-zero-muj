'use client';

import { useEffect, useMemo, useState } from 'react';
import RequireAuth from '@/components/RequireAuth';
import { useAuth, canEnterData } from '@/lib/auth';
import { currentPeriod, fiscalYearFromPeriod, SCOPE_LABELS } from '@/lib/fiscal';

export default function DataEntryPage() {
  return (
    <RequireAuth allow={canEnterData}>
      <DataEntry />
    </RequireAuth>
  );
}

function DataEntry() {
  const { user } = useAuth();
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Data entry</h1>
          <p className="page-sub">
            Monthly activity data for {user.role === 'ADMIN' ? 'all departments' : user.department}. CO₂e is calculated
            by the backend from the emission factors.
          </p>
        </div>
      </div>
      <EntryForm />
      <CsvUpload />
    </div>
  );
}

/** Returns an error message for one field's value, or '' if OK. Empty optional fields are OK. */
function validateField(field, raw) {
  const v = field.validation || {};
  if (raw === '' || raw === undefined) return v.required ? 'Required' : '';
  const n = Number(raw);
  if (!Number.isFinite(n)) return 'Must be a number';
  if (v.min !== undefined && n < v.min) return `Must be ≥ ${v.min}`;
  if (v.max !== undefined && n > v.max) return `Must be ≤ ${v.max}`;
  return '';
}

function EntryForm() {
  const { authFetch } = useAuth();
  const [fields, setFields] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [scopeFilter, setScopeFilter] = useState('all');
  const [period, setPeriod] = useState(currentPeriod());
  const [values, setValues] = useState({}); // inputKey -> string
  const [enums, setEnums] = useState({}); // inputKey -> selected option
  const [errors, setErrors] = useState({}); // inputKey -> message
  const [results, setResults] = useState({}); // inputKey -> { ok, text }
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState(null); // { ok, text }

  useEffect(() => {
    authFetch('/form-schema')
      .then((data) => setFields(data.fields || []))
      .catch((err) => setLoadError(err.message));
  }, [authFetch]);

  const visible = useMemo(
    () => (scopeFilter === 'all' ? fields : fields.filter((f) => f.scope === scopeFilter)),
    [fields, scopeFilter]
  );

  // Group visible fields: scope -> subCategory -> [fields]
  const grouped = useMemo(() => {
    const g = {};
    for (const f of visible) {
      g[f.scope] ??= {};
      g[f.scope][f.subCategory] ??= [];
      g[f.scope][f.subCategory].push(f);
    }
    return g;
  }, [visible]);

  const scopesAvailable = [...new Set(fields.map((f) => f.scope))];
  const fiscalYear = /^\d{4}-\d{2}$/.test(period) ? fiscalYearFromPeriod(period) : '';
  const filledCount = visible.filter((f) => values[f.inputKey] !== undefined && values[f.inputKey] !== '').length;

  async function handleSubmit(e) {
    e.preventDefault();
    setSummary(null);
    setResults({});

    if (!fiscalYear) {
      setSummary({ ok: false, text: 'Pick a reporting month.' });
      return;
    }

    const newErrors = {};
    for (const f of visible) {
      const msg = validateField(f, values[f.inputKey]);
      if (msg) newErrors[f.inputKey] = msg;
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length) {
      setSummary({ ok: false, text: `Fix ${Object.keys(newErrors).length} field(s) before submitting.` });
      return;
    }

    const toSend = visible.filter((f) => values[f.inputKey] !== undefined && values[f.inputKey] !== '');
    if (toSend.length === 0) {
      setSummary({ ok: false, text: 'Nothing to submit: fill in at least one value.' });
      return;
    }

    setBusy(true);
    const newResults = {};
    let okCount = 0;
    for (const f of toSend) {
      const metadata = {};
      if (f.enumField) metadata[f.enumField] = enums[f.inputKey] ?? f.enumOptions?.[0];
      try {
        const entry = await authFetch('/entries', {
          method: 'POST',
          body: {
            reportingPeriod: period,
            fiscalYear,
            scope: f.scope,
            subCategory: f.subCategory,
            inputKey: f.inputKey,
            value: Number(values[f.inputKey]),
            unit: f.unit,
            metadata,
          },
        });
        okCount++;
        const factor = entry.factorUsed;
        const noFactor = !factor || factor.unit === 'missing' || factor.unit === 'none';
        newResults[f.inputKey] = {
          saved: true,
          ok: !noFactor,
          text: noFactor
            ? `Saved, but no emission factor found (${factor?.factorKey ?? 'none'}): counted as 0 kgCO₂e`
            : `Saved · ${entry.calculatedCo2eKg.toLocaleString('en-IN')} kgCO₂e (× ${factor.value} ${factor.unit})`,
        };
      } catch (err) {
        newResults[f.inputKey] = { saved: false, ok: false, text: `Failed: ${err.message}` };
      }
    }
    setResults(newResults);
    setBusy(false);
    setSummary({ ok: okCount === toSend.length, text: `${okCount} of ${toSend.length} entries saved.` });
    // Clear values that were saved so they aren't submitted twice.
    setValues((prev) => {
      const next = { ...prev };
      for (const key of Object.keys(newResults)) if (newResults[key].saved) delete next[key];
      return next;
    });
  }

  if (loadError) return <div className="alert">Could not load form fields: {loadError}</div>;
  if (fields.length === 0) return <div className="loading">Loading form fields…</div>;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="toolbar">
          <label className="field">
            <span>Reporting month</span>
            <input className="input" type="month" value={period} onChange={(e) => setPeriod(e.target.value)} />
          </label>
          <label className="field">
            <span>Fiscal year</span>
            <input className="input" value={fiscalYear} readOnly />
          </label>
          <label className="field">
            <span>Show</span>
            <select className="input" value={scopeFilter} onChange={(e) => setScopeFilter(e.target.value)}>
              <option value="all">All my scopes</option>
              {scopesAvailable.map((s) => <option key={s} value={s}>{SCOPE_LABELS[s] || s}</option>)}
            </select>
          </label>
          <span className="spacer" style={{ flex: 1 }} />
          <span className="faint">{visible.length} fields · * required · leave optional fields blank to skip</span>
        </div>
      </div>

      {Object.entries(grouped).map(([scope, subs]) => (
        <section key={scope}>
          <h2 className="section-title">
            {SCOPE_LABELS[scope] || scope}
            <span className="mono-label">{Object.values(subs).flat().length} inputs</span>
          </h2>
          <div className="grid" style={{ gap: 14 }}>
            {Object.entries(subs).map(([sub, list]) => (
              <div className="card" key={sub} style={{ paddingTop: 16, paddingBottom: 4 }}>
                <div className="mono-label" style={{ marginBottom: 4 }}>{sub}</div>
                {list.map((f) => (
                  <FieldRow
                    key={f.inputKey}
                    field={f}
                    value={values[f.inputKey] ?? ''}
                    enumValue={enums[f.inputKey] ?? f.enumOptions?.[0] ?? ''}
                    error={errors[f.inputKey]}
                    result={results[f.inputKey]}
                    onValue={(v) => {
                      setValues((p) => ({ ...p, [f.inputKey]: v }));
                      setErrors((p) => ({ ...p, [f.inputKey]: '' }));
                    }}
                    onEnum={(v) => setEnums((p) => ({ ...p, [f.inputKey]: v }))}
                  />
                ))}
              </div>
            ))}
          </div>
        </section>
      ))}

      <div className="sticky-submit">
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? 'Submitting…' : `Submit ${filledCount || ''} ${filledCount === 1 ? 'entry' : 'entries'}`}
        </button>
        <span className="mono" style={{ fontSize: 12, color: '#8fa79a' }}>
          {period} · FY {fiscalYear}
        </span>
        {summary && (
          <span style={{ color: summary.ok ? '#1fb278' : '#f0a08c', fontSize: 13 }}>{summary.text}</span>
        )}
      </div>
    </form>
  );
}

function FieldRow({ field: f, value, enumValue, error, result, onValue, onEnum }) {
  return (
    <div className="entry-row">
      <div>
        <div style={{ fontWeight: 500 }}>
          {f.label}
          {f.validation?.required && <span style={{ color: 'var(--red)' }}> *</span>}
        </div>
        <div className="faint" style={{ marginTop: 2 }}>{f.description}</div>
        {f.updateFrequency && <div className="pill grey" style={{ marginTop: 8 }}>{f.updateFrequency}</div>}
      </div>
      <div>
        <input
          className={`input ${error ? 'invalid' : ''}`}
          type="number"
          inputMode="decimal"
          min={f.validation?.min}
          step={f.validation?.step ?? 'any'}
          placeholder={f.placeholder}
          value={value}
          onChange={(e) => onValue(e.target.value)}
        />
        <div className="unit">{f.unit}</div>
        {error && <div className="msg error">{error}</div>}
      </div>
      <div>
        {f.enumField ? (
          <label className="field">
            <span>{f.enumLabel || f.enumField}</span>
            <select className="input" value={enumValue} onChange={(e) => onEnum(e.target.value)}>
              {(f.enumOptions || []).map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </label>
        ) : null}
      </div>
      <div>
        {result && (
          <span className={`pill ${result.ok ? '' : result.saved ? 'amber' : 'red'}`} style={{ whiteSpace: 'normal' }}>
            {result.text}
          </span>
        )}
      </div>
    </div>
  );
}

function CsvUpload() {
  const { authFetch } = useAuth();
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function upload(e) {
    e.preventDefault();
    if (!file) {
      setMsg({ ok: false, text: 'Choose a CSV file first.' });
      return;
    }
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setMsg({ ok: false, text: 'File must be a .csv' });
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    setBusy(true);
    setMsg(null);
    try {
      const data = await authFetch('/entries/bulk-csv', { method: 'POST', formData });
      setMsg({ ok: true, text: `${data.message}: ${data.count} rows imported.` });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2 className="section-title">Bulk upload <span className="mono-label">CSV</span></h2>
      <div className="card">
        <p className="muted" style={{ marginBottom: 14 }}>
          Columns: <span className="mono" style={{ fontSize: 12 }}>reportingPeriod, fiscalYear, scope, subCategory, inputKey, value, unit, gasType</span> (gasType optional).
        </p>
        <form onSubmit={upload} className="toolbar" style={{ alignItems: 'center' }}>
          <input className="input" style={{ maxWidth: 360 }} type="file" accept=".csv,text/csv" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <button type="submit" className="btn" disabled={busy}>{busy ? 'Uploading…' : 'Upload CSV'}</button>
          {msg && <span className={`msg ${msg.ok ? 'success' : 'error'}`}>{msg.text}</span>}
        </form>
      </div>
    </section>
  );
}
