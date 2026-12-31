export const formatSalary = (salaryRange) => {
  if (!salaryRange || (!salaryRange.min && !salaryRange.max)) return 'Competitive';
  const fmt = (n) =>
    n >= 1000 ? `${Math.round(n / 1000)}k` : String(n);
  const curr = salaryRange.currency === 'USD' ? '$' : `${salaryRange.currency || '$'} `;
  if (salaryRange.min && salaryRange.max) {
    return `${curr}${fmt(salaryRange.min)} – ${curr}${fmt(salaryRange.max)}`;
  }
  return `${curr}${fmt(salaryRange.min || salaryRange.max)}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

export const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateStr);
};
