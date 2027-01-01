import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { loginUser, clearAuthError } from '../../features/auth/authSlice';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button } from '../../components/common/Button';
import { useToast } from '../../hooks/useToast';

export const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearAuthError());
    const result = await dispatch(loginUser({ email, password }));
    if (loginUser.fulfilled.match(result)) {
      const role = result.payload.user.role;
      toast({ title: 'Welcome back', message: `Signed in as ${result.payload.user.name}`, type: 'success' });
      navigate(`/${role}`, { replace: true });
    }
  };


  return (
    <div className="min-h-screen bg-slate-50 flex flex-col" data-figma-node="3:391">
      <PublicNavbar />
      <main className="mx-auto grid w-full max-w-[1440px] flex-1 lg:grid-cols-2">
        <section className="hidden lg:flex flex-col justify-center gap-6 bg-brand-50 p-12 xl:p-16">
          <span className="hs-tag self-start bg-white">Your next chapter starts here</span>
          <h1 className="font-display text-[clamp(2.5rem,4vw,3.625rem)] font-medium leading-tight">Welcome to your next chapter.</h1>
          <p className="text-xl leading-relaxed text-slate-600">A thoughtful space for both people finding work and teams finding people.</p>
          <p className="text-sm text-slate-600">Portfolio demo · use fictional details.</p>
        </section>
        <section className="bg-white p-5 py-12 sm:p-12 xl:p-16">
          <div className="mx-auto max-w-[592px] space-y-6">
          <div><h2 className="text-4xl font-bold tracking-tight">Sign in</h2><p className="mt-2 text-[17px] text-slate-600">Pick up where you left off.</p></div>
          {error && (
            <div role="alert" className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700 mb-1.5">Email address</label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email" id="login-email" autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-brand-600 hover:text-brand-700">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? "text" : "password"} id="login-password" autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-12 py-2.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
                <button type="button" className="absolute right-1 top-0 grid size-11 place-items-center text-slate-600" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(v => !v)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </div>

            <Button type="submit" loading={loading} className="w-full" size="lg">
              Sign in
            </Button>
          </form>
          <p className="text-sm text-slate-600">New to HireSphere? <Link to="/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link></p>
          <p role="note" className="text-xs text-slate-600">Portfolio demo. Do not submit real applicant information.</p>
          </div>
        </section>
      </main>
    </div>
  );
};
