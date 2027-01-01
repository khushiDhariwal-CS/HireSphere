import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LinkButton } from '../common/Button';
import { Brand } from '../common/Brand';

export const PublicNavbar = () => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => { setMobileOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    if (!mobileOpen) return;
    const close = e => { if (e.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [mobileOpen]);
  const careerPath = user?.role === 'candidate' ? '/candidate/ai' : '/register?role=candidate';
  const recruiterPath = user?.role === 'recruiter' ? '/recruiter' : '/register?role=recruiter';
  const nav = [['/jobs','Find jobs'],[careerPath,'Career tools'],[recruiterPath,'For recruiters'],['/demo','Demo']];
  const navLink = (to, label) => <NavLink key={label} to={to} onClick={() => setMobileOpen(false)} className={({isActive}) => `inline-flex min-h-11 items-center text-[15px] font-semibold transition-colors ${isActive ? 'text-brand-600' : 'text-slate-700 hover:text-brand-600'}`}>{label}</NavLink>;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[78px] max-w-[1440px] items-center justify-between gap-3 px-5 lg:px-12">
        <Brand/>
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-5 xl:gap-8">{nav.map(([to,label]) => navLink(to,label))}</nav>
        <div className="hidden lg:flex items-center gap-3">
          {user ? <LinkButton to={`/${user.role}`}>My dashboard</LinkButton> : <>
            <Link to="/login" className="inline-flex min-h-11 items-center text-[15px] font-semibold text-brand-700 hover:underline">Sign in</Link>
            <LinkButton to="/register">Get started</LinkButton>
          </>}
        </div>
        <div className="flex lg:hidden items-center gap-1">
          <LinkButton to="/jobs" size="sm">Find jobs</LinkButton>
          <button aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={mobileOpen} aria-controls="public-mobile-nav" className="grid size-11 place-items-center rounded-xl text-slate-700 hover:bg-slate-100" onClick={() => setMobileOpen(v => !v)}>
            {mobileOpen ? <X className="h-5 w-5"/> : <Menu className="h-5 w-5"/>}
          </button>
        </div>
      </div>
      {mobileOpen && <nav id="public-mobile-nav" aria-label="Mobile navigation" className="lg:hidden border-t border-slate-200 bg-white px-5 py-3">
        <div className="grid gap-1">{nav.map(([to,label]) => navLink(to,label))}</div>
        <div className="grid gap-2 border-t border-slate-200 pt-3">
          {user ? <LinkButton to={`/${user.role}`}>My dashboard</LinkButton> : <><LinkButton variant="secondary" to="/login">Sign in</LinkButton><LinkButton to="/register">Get started</LinkButton></>}
        </div>
      </nav>}
    </header>
  );
};
