export function StatusBadge({ status }) {
  const statusMap = {
    pending: 'badge-pending',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled',
    missed: 'badge-missed',
  };

  const cls = statusMap[status?.toLowerCase()] || 'badge-pending';

  return (
    <span className={`badge-status ${cls}`}>
      {status}
    </span>
  );
}

export default StatusBadge;
