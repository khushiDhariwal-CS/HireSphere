import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  FileSearch,
  Target,
  MessageSquare,
  Users,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button } from '../../components/common/Button';

const features = [
  {
    icon: FileSearch,
    title: 'AI Resume Analyzer',
    description:
      'Instant ATS compatibility scoring, keyword gap detection, and section-by-section improvement guidance.',
  },
  {
    icon: Target,
    title: 'Precision Job Matching',
    description:
      'Compare your resume against any job description to surface matched strengths and missing requirements.',
  },
  {
    icon: MessageSquare,
    title: 'AI Mock Interviewer',
    description:
      'Practice role-specific technical and behavioral questions with structured scoring and sample answers.',
  },
  {
    icon: Users,
    title: 'Recruiter Pipeline & AI Ranking',
    description:
      'Organize applicants across stages with transparent AI match insights that assist—never replace—human decisions.',
  },
  {
    icon: Zap,
    title: 'Application Notifications',
    description:
      'Stay updated with notifications when applications move or interviews are scheduled.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Governance',
    description:
      'Dedicated workspaces for Candidates, Recruiters, and Platform Admins with strict JWT & RBAC security.',
  },
];

export const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicNavbar />

      <div role="note" className="bg-amber-50 text-amber-900 text-center text-sm px-4 py-2">Portfolio demonstration only. Use fictional accounts and sample résumés; do not submit real applicant data.</div>
      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700 mb-6">
                <Sparkles className="h-3.5 w-3.5" />
                Smarter Hiring. Better Careers. Powered by AI.
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
                Hire with clarity. <br />
                <span className="text-brand-600">Grow your career with AI.</span>
              </h1>
              <p className="mt-6 text-lg text-slate-600 leading-relaxed max-w-2xl">
                HireSphere AI connects ambitious candidates with modern hiring teams. Prepare stronger resumes, practice realistic interviews, and manage structured recruitment pipelines—all in one calm workspace.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/register">
                  <Button size="lg">
                    Create Free Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/jobs">
                  <Button variant="secondary" size="lg">
                    Explore Open Roles
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Built for every side of the hiring table
            </h2>
            <p className="mt-3 text-slate-600">
              Try Google Gemini on fictional samples; personal inputs use private local career guidance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft hover:shadow-card transition-shadow"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 mb-4">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} HireSphere AI. Smarter Hiring. Better Careers.</p>
          <div className="flex items-center gap-6">
            <Link to="/jobs" className="hover:text-slate-900">Jobs</Link>
            <Link to="/login" className="hover:text-slate-900">Sign in</Link>
            <Link to="/register" className="hover:text-slate-900">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
