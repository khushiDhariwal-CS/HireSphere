import { Link } from 'react-router-dom';

export const Brand = ({ className = '' }) => (
  <Link to="/" aria-label="HireSphere home" className={`inline-flex items-center gap-2.5 font-semibold text-slate-900 ${className}`}>
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-brand-600 text-[22px] font-bold leading-none text-white">H</span>
    <span className="text-[15px] tracking-tight">HireSphere</span>
  </Link>
);
