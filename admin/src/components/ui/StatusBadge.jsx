// Maps backend ContentStatus enum / MembershipStatus to CSS class and label
export default function StatusBadge({ status }) {
  if (status == null) return null;

  const s = String(status).toLowerCase().replace(/\s+/g, '');

  const map = {
    published:     'status-published',
    active:        'status-active',
    approved:      'status-approved',
    draft:         'status-draft',
    archived:      'status-archived',
    deleted:       'status-deleted',
    pendingreview: 'status-pendingreview',
    pending:       'status-pending',
    review:        'status-review',
    inreview:      'status-review',
    scheduled:     'status-scheduled',
    rejected:      'status-rejected',
    expired:       'status-expired',
    suspended:     'status-suspended',
  };

  const cssClass = map[s] ?? 'status-draft';

  // Friendly label
  const labels = {
    pendingreview: 'In review',
    inreview:      'In review',
  };
  const label = labels[s] ?? (String(status).charAt(0).toUpperCase() + String(status).slice(1));

  return <span className={`status ${cssClass}`}>{label}</span>;
}
