import { Link } from 'react-router-dom';

const base = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl font-semibold transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 disabled:opacity-55 disabled:cursor-not-allowed';
const variants = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700',
  secondary: 'bg-white text-brand-700 border border-slate-200 hover:bg-brand-50',
  ghost: 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
  subtle: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
};
const sizes = { sm: 'px-3 py-2 text-sm', md: 'px-5 py-3 text-[15px]', lg: 'px-5 py-[13px] text-[15px]' };
const classes = (variant, size, extra) => `${base} ${variants[variant] ?? variants.primary} ${sizes[size] ?? sizes.md} ${extra}`;

export const Button = ({ children, variant = 'primary', size = 'md', loading = false, disabled = false, className = '', type = 'button', ...props }) => (
  <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={classes(variant, size, className)} {...props}>
    {loading && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
    {children}
  </button>
);

export const LinkButton = ({ children, variant = 'primary', size = 'md', className = '', ...props }) => (
  <Link className={classes(variant, size, className)} {...props}>{children}</Link>
);
