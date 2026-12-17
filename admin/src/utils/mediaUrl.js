const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/api';

function getApiOrigin() {
  try {
    if (/^https?:\/\//i.test(apiBaseUrl)) return new URL(apiBaseUrl).origin;
  } catch {}
  return typeof window !== 'undefined' ? window.location.origin : '';
}

/** Resolve API-served uploads without changing the value stored in the database. */
export function mediaUrl(value) {
  if (!value || typeof value !== 'string') return value || '';
  if (/^(https?:|blob:|data:)/i.test(value)) return value;
  const normalized = value.startsWith('/') ? value : `/${value}`;
  if (normalized.startsWith('/uploads/')) return `${getApiOrigin()}${normalized}`;
  return value;
}
