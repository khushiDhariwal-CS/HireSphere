const colorMap = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  brand: 'bg-brand-50 text-brand-700 border-brand-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
};

export const Badge = ({ children, tone = 'neutral', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${colorMap[tone] || colorMap.neutral} ${className}`}
  >
    {children}
  </span>
);

export const statusTone = (status) => {
  switch (status) {
    case 'active':
    case 'shortlisted':
    case 'offered':
    case 'completed':
    case 'resolved':
      return 'success';
    case 'interview':
    case 'scheduled':
    case 'reviewing':
    case 'investigating':
      return 'brand';
    case 'applied':
    case 'paused':
    case 'open':
      return 'warning';
    case 'rejected':
    case 'closed':
    case 'expired':
    case 'cancelled':
    case 'suspended':
      return 'danger';
    default:
      return 'neutral';
  }
};
