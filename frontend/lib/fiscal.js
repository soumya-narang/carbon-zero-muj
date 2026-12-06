// Indian fiscal year runs April–March, written like "2026-27".

/** "2026-12" -> "2026-27", "2027-02" -> "2026-27" */
export function fiscalYearFromPeriod(period) {
  const [y, m] = period.split('-').map(Number);
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

/** Current month as "YYYY-MM" */
export function currentPeriod() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function currentFiscalYear() {
  return fiscalYearFromPeriod(currentPeriod());
}

/** A few fiscal years around the current one, for dropdowns. */
export function fiscalYearOptions() {
  const start = Number(currentFiscalYear().slice(0, 4));
  return [start + 1, start, start - 1, start - 2].map(
    (y) => `${y}-${String((y + 1) % 100).padStart(2, '0')}`
  );
}

export const SCOPE_LABELS = {
  scope_1: 'Scope 1',
  scope_2: 'Scope 2',
  scope_3: 'Scope 3',
};
