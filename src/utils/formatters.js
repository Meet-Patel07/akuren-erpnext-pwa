export function formatQty(val) {
  const num = Number(val ?? 0);
  if (Number.isNaN(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

export function formatCurrency(val, currency = 'INR') {
  const num = Number(val ?? 0);
  if (Number.isNaN(num)) return '—';
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    return `${currency} ${num.toFixed(2)}`;
  }
}

export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function docStatusBadge(docstatus) {
  if (docstatus === 1) return { labelKey: 'status.submitted', className: 'badge-success' };
  if (docstatus === 2) return { labelKey: 'status.cancelled', className: 'badge-danger' };
  return { labelKey: 'status.draft', className: 'badge-warning' };
}
