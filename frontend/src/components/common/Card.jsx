export const Card = ({ children, className = '', padding = 'p-6' }) => (
  <div
    className={`rounded-2xl border border-slate-200/90 bg-white shadow-soft ${padding} ${className}`}
  >
    {children}
  </div>
);
