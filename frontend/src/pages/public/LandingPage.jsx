import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowUpRight } from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { LinkButton } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

const features = [
  ['01 / Discover', 'Find a role', 'Explore openings and focus on the skills you bring.', '/jobs'],
  ['02 / Prepare', 'Get interview-ready', 'Work on your résumé, practice and build confidence.', '/register?role=candidate'],
  ['03 / Hire', 'Hire with clarity', 'Review candidates, manage interviews and keep people informed.', '/register?role=recruiter'],
];

export const LandingPage = () => {
  const { user } = useSelector(state => state.auth);
  const profilePath = user?.role === 'candidate' ? '/candidate/profile' : '/register?role=candidate';
  const recruiterPath = user?.role === 'recruiter' ? '/recruiter' : '/register?role=recruiter';
  const careerPath = user?.role === 'candidate' ? '/candidate/ai' : '/register?role=candidate';
  return (
    <div className="min-h-screen flex flex-col bg-slate-50" data-figma-node="3:27">
      <PublicNavbar />
      <main id="main-content" className="mx-auto w-full max-w-[1440px] flex-1 space-y-12 px-5 py-9 lg:px-12 lg:py-12">
        <section className="grid items-center gap-10 lg:grid-cols-[1fr_1.03fr] lg:gap-12">
          <div className="space-y-6 lg:px-3">
            <span className="hs-tag hs-tag-warm">The next chapter starts here</span>
            <h1 className="font-display text-[clamp(2.65rem,4.8vw,4.25rem)] font-medium leading-[1.15] tracking-[-0.035em] text-slate-900">Good work begins with a little clarity.</h1>
            <p className="max-w-[586px] text-[18px] leading-relaxed text-slate-600 lg:text-[21px]">A calmer way to find the right role, prepare for interviews and make hiring feel more human.</p>
            <div className="flex flex-wrap gap-3.5 max-sm:flex-col max-sm:items-start">
              <LinkButton to="/jobs" size="lg">Find my next role</LinkButton>
              <LinkButton to={recruiterPath} variant="secondary" size="lg">I’m hiring</LinkButton>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
              <p className="font-semibold">See both sides of hiring in about a minute.</p>
              <p className="text-sm text-slate-600">Try the guided, fictional journey without signing in.</p>
              <LinkButton to="/demo" variant="subtle" size="sm">Try interactive demo <ArrowUpRight size={16} aria-hidden="true"/></LinkButton>
            </div>
          </div>

          <div className="rounded-[28px] bg-brand-50 p-4 sm:p-7 lg:p-[30px]">
            <Card className="space-y-4 rounded-[20px] shadow-none" padding="p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-semibold tracking-wide text-brand-700">YOUR CAREER SPACE</span>
                <span className="hs-tag hs-tag-warm">Example view</span>
              </div>
              <h2 className="text-[25px] font-bold leading-tight tracking-tight text-slate-900 sm:text-[31px]">Make your next move.</h2>
              <p className="text-[15px] text-slate-600">One step at a time.</p>
              <div className="rounded-2xl bg-slate-50 p-4 sm:p-[18px] space-y-3">
                <p className="text-[13px] font-semibold text-brand-700">Your next step</p>
                <h3 className="text-xl font-bold">Complete your profile</h3>
                <p className="text-[15px] text-slate-600">Add a few details so you can discover relevant roles.</p>
                <LinkButton to={profilePath} size="sm">Update profile</LinkButton>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-100 p-3.5"><p className="font-semibold">Applications</p><p className="text-xs text-slate-600">Track status</p></div>
                <div className="rounded-xl bg-slate-100 p-3.5"><p className="font-semibold">Interviews</p><p className="text-xs text-slate-600">Practice &amp; prepare</p></div>
              </div>
            </Card>
            <p className="mt-4 text-xs text-slate-600">Illustrative preview · not live applicant data</p>
          </div>
        </section>

        <section aria-labelledby="benefits-heading" className="space-y-5">
          <div><h2 id="benefits-heading" className="font-display text-3xl font-medium sm:text-[34px]">Your work. Your way forward.</h2><p className="mt-3 text-slate-600 text-[17px]">Everything you need for the next decision, without the noise.</p></div>
          <div className="grid gap-5 md:grid-cols-3">
            {features.map(([tag,title,description,path], index) => <Card key={title} className="flex flex-col items-start gap-3 rounded-2xl shadow-none" padding="p-5">
              <span className="hs-tag">{tag}</span><h3 className="font-bold text-xl">{title}</h3><p className="text-[15px] text-slate-600 flex-1">{description}</p>
              <Link to={index === 1 ? careerPath : index === 2 ? recruiterPath : path} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-700 hover:underline">Explore <ArrowUpRight size={16} aria-hidden="true"/></Link>
            </Card>)}
          </div>
        </section>
        <div role="note" className="rounded-[14px] bg-[var(--hs-sand)] px-[18px] py-4 text-sm text-[var(--hs-warning)]"><p className="font-bold">A quick note before you explore</p><p className="mt-1">Portfolio demonstration only. Use fictional accounts and sample résumés; do not submit real applicant data.</p></div>
      </main>
      <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm text-slate-600 lg:px-12"><p className="font-semibold">HireSphere / A more human way to work.</p><div className="flex flex-wrap items-center gap-4"><span className="text-xs">Portfolio demo · Fictional data only</span><Link to="/jobs" className="font-semibold text-brand-700 hover:underline">Browse roles</Link></div></div></footer>
    </div>
  );
};
