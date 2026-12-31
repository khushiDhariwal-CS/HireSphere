import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Sparkles, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../common/Button';

export const PublicNavbar = () => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLink = (to, label) => {
    const active = location.pathname === to;
    return (
      <Link
        to={to}
        onClick={() => setMobileOpen(false)}
        className={`text-sm font-medium transition-colors ${
          active ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-soft">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            HireSphere <span className="text-brand-600">AI</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {navLink('/', 'Home')}
          {navLink('/jobs', 'Explore Jobs')}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <Link to={`/${user.role}`}>
              <Button size="md">Go to Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="md">Sign in</Button>
              </Link>
              <Link to="/register">
                <Button size="md">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col gap-3">
            {navLink('/', 'Home')}
            {navLink('/jobs', 'Explore Jobs')}
          </div>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {user ? (
              <Link to={`/${user.role}`} onClick={() => setMobileOpen(false)}>
                <Button className="w-full">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">Sign in</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
