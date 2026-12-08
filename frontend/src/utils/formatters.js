/**
 * Formatting helpers for DIS
 */

export { formatBytes } from './fileValidation';
export function formatDate(dateString) {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch (e) {
    return dateString;
  }
}

export function formatTimeAgo(dateString) {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return formatDate(dateString);
  } catch (e) {
    return dateString;
  }
}

export function formatConfidence(score) {
  if (score === undefined || score === null) return '—';
  const val = typeof score === 'number' ? score : parseFloat(score);
  if (isNaN(val)) return '—';
  const percentage = val <= 1 ? val * 100 : val;
  return `${percentage.toFixed(1)}%`;
}

export function humanizeCategory(category) {
  if (!category) return 'Unclassified';
  const map = {
    invoice: 'Invoice',
    resume: 'Resume',
    contract: 'Contract',
    financial_report: 'Financial Report',
    other: 'Other / Document',
  };
  return map[category] || category.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function humanizeKey(key) {
  if (!key) return '';
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

export function formatValue(value) {
  if (value === null || value === undefined) {
    return '—';
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  if (typeof value === 'number') {
    return value.toLocaleString();
  }
  return String(value);
}
