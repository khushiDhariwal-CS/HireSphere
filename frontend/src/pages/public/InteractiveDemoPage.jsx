import { useReducer, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, CalendarDays, Check, CircleHelp, RotateCcw, UserRound, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button, LinkButton } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { createDemoState, demoReducer, demoCandidate, demoSlots, getDemoJob, getDemoSlot, filterDemoJobs, matchingSkills, statusLabels } from '../../features/demo/demoState';

const steps = ['Discover a role', 'Submit an application', 'Review & shortlist', 'Schedule an interview'];
const Status = ({ status }) => <span className="hs-tag">{statusLabels[status]}</span>;
const Skills = ({ skills }) => <div className="flex flex-wrap gap-2">{skills.map(skill => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{skill}</span>)}</div>;

function ApplicationTimeline({ application }) {
  return (
    <ol aria-label="Application history" className="flex flex-wrap items-center gap-x-2 gap-y-2 text-xs text-slate-600">
      {application.history.map((status, index) => <li key={status} className="flex items-center gap-2">
        {index > 0 && <ArrowRight size={12} aria-hidden="true"/>}
        <span className={index === application.history.length - 1 ? 'font-bold text-brand-700' : ''}>{statusLabels[status]}</span>
      </li>)}
    </ol>
  );
}

function RecruiterApplication({ job, application, dispatch }) {
  const [slot, setSlot] = useState('');
  return (
    <Card className="space-y-4 shadow-none" padding="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div><p className="text-xs font-semibold text-slate-600">{job.company} · {job.title}</p><h3 className="mt-1 text-xl font-bold">{demoCandidate.name}</h3><p className="text-sm text-slate-600">{demoCandidate.headline}</p></div>
        <Status status={application.status}/>
      </div>
      <Skills skills={demoCandidate.skills}/>
      <div className="rounded-xl bg-slate-50 p-4">
        <p className="font-bold text-sm">Sample skill overlap</p>
        <p className="mt-1 text-sm text-slate-600">{matchingSkills(job).length} of {job.skills.length} listed skills match. This is a simple comparison, not an AI score or hiring recommendation.</p>
      </div>
      {application.status === 'applied' && <Button onClick={() => dispatch({ type: 'review', jobId: job.id })}>Start review <ArrowRight size={16} aria-hidden="true"/></Button>}
      {application.status === 'reviewing' && <Button onClick={() => dispatch({ type: 'shortlist', jobId: job.id })}>Shortlist candidate <ArrowRight size={16} aria-hidden="true"/></Button>}
      {application.status === 'shortlisted' && <form className="space-y-3" onSubmit={event => { event.preventDefault(); dispatch({ type: 'interview', jobId: job.id, slotId: slot }); }}>
        <label htmlFor={`demo-slot-${job.id}`} className="block text-sm font-semibold">Choose a fictional interview slot</label>
        <select className="w-full rounded-xl border border-slate-200 bg-white px-3 text-sm" id={`demo-slot-${job.id}`} required value={slot} onChange={event => setSlot(event.target.value)}>
          <option value="">Select a time</option>
          {demoSlots.map(time => <option key={time.id} value={time.id}>{time.label}</option>)}
        </select>
        <Button type="submit" disabled={!slot}>Schedule sample interview <CalendarDays size={16} aria-hidden="true"/></Button>
        <p className="text-xs text-slate-600">No calendar event is created and no email is sent.</p>
      </form>}
      {application.status === 'interview' && <div className="rounded-xl bg-brand-50 p-4 text-brand-700"><p className="font-bold">Sample interview booked</p><p className="mt-1 text-sm">{getDemoSlot(application.slotId).label} · Video interview</p></div>}
      <ApplicationTimeline application={application}/>
    </Card>
  );
}

export function InteractiveDemoPage() {
  const [workspace, setWorkspace] = useState('candidate');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [state, dispatch] = useReducer(demoReducer, undefined, createDemoState);
  const applications = Object.entries(state.applications);
  const reviewed = applications.some(([, app]) => app.history.includes('shortlisted'));
  const scheduled = applications.some(([, app]) => app.status === 'interview');
  const completed = [Boolean(selected) || applications.length > 0, applications.length > 0, reviewed, scheduled];
  const count = completed.filter(Boolean).length;
  const jobs = filterDemoJobs(search);
  const switchRole = (role) => setWorkspace(role);
  const reset = () => { dispatch({ type: 'reset' }); setSearch(''); setSelected(null); setWorkspace('candidate'); };

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar/>
      <main id="main-content" className="mx-auto max-w-[1240px] space-y-6 px-5 py-8 lg:px-12 lg:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-3xl space-y-3">
            <span className="hs-tag hs-tag-warm">Interactive demo · Fictional data only</span>
            <h1 className="hs-page-title">Experience hiring from both sides.</h1>
            <p className="text-slate-600 leading-relaxed">Try a complete hiring journey without an account, real résumé or personal information. Your choices stay in this page and disappear on refresh or reset.</p>
          </div>
          <Button variant="secondary" onClick={reset}><RotateCcw size={17} aria-hidden="true"/> Reset demo</Button>
        </div>
        <div role="note" className="rounded-2xl bg-[var(--hs-sand)] px-4 py-3 text-sm text-[var(--hs-warning)]"><strong>Safe practice space.</strong> No real application, account, AI request, email or calendar event is created by this demo.</div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_290px] items-start">
          <section className="min-w-0 space-y-5" aria-label="Interactive workspace">
            <div className="grid grid-cols-2 gap-3">
              <Button aria-pressed={workspace === 'candidate'} variant={workspace === 'candidate' ? 'primary' : 'secondary'} onClick={() => switchRole('candidate')}><UserRound size={18} aria-hidden="true"/> Candidate view</Button>
              <Button aria-pressed={workspace === 'recruiter'} variant={workspace === 'recruiter' ? 'primary' : 'secondary'} onClick={() => switchRole('recruiter')}><UsersRound size={18} aria-hidden="true"/> Recruiter view</Button>
            </div>
            <p className="sr-only" role="status">{count} of 4 steps complete. {workspace === 'candidate' ? 'Candidate' : 'Recruiter'} workspace. {applications.length} sample applications.</p>
            {workspace === 'candidate' ? <>
              <div className="hs-next-step">
                <p className="text-xs font-bold text-brand-700 uppercase tracking-wide">Candidate workspace · {demoCandidate.name}</p>
                <h2 className="text-2xl font-bold">Find a role that fits.</h2>
                <p className="text-slate-600 text-sm">Discover sample openings and submit a fictional application. Then switch to recruiter view to move it forward.</p>
                <label className="block text-sm font-semibold" htmlFor="demo-search">Search sample roles</label>
                <input id="demo-search" placeholder="Try React or Remote" className="w-full rounded-xl border border-slate-200 bg-white px-4 text-sm" value={search} onChange={event => setSearch(event.target.value)}/>
              </div>
              <div className="space-y-3">
                {jobs.length === 0 && <Card className="shadow-none"><p className="font-bold">No matching sample roles.</p><Button variant="ghost" onClick={() => setSearch('')}>Clear search</Button></Card>}
                {jobs.map(job => <Card key={job.id} className="space-y-3 shadow-none" padding="p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="text-xs font-bold text-brand-700">{job.company}</p><h3 className="text-xl font-bold">{job.title}</h3><p className="text-sm text-slate-600">{job.location} · {job.type}</p></div>
                    {state.applications[job.id] && <Status status={state.applications[job.id].status}/>}
                  </div>
                  <Skills skills={job.skills}/>
                  <Button variant="secondary" aria-expanded={selected === job.id} onClick={() => setSelected(selected === job.id ? null : job.id)}>{selected === job.id ? 'Hide details' : 'View role'} <span className="sr-only">{job.title}</span></Button>
                  {selected === job.id && <div className="border-t border-slate-200 pt-3 space-y-3">
                    <p className="text-sm text-slate-600">{job.description}</p>
                    <p className="text-xs text-slate-600">Fictional profile: {demoCandidate.name}. No résumé upload needed.</p>
                    <Button disabled={Boolean(state.applications[job.id])} onClick={() => dispatch({ type: 'apply', jobId: job.id })}>{state.applications[job.id] ? 'Already applied' : 'Submit sample application'} <span className="sr-only">{job.title}</span></Button>
                  </div>}
                </Card>)}
              </div>
              <section aria-labelledby="demo-applications-heading" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2"><h2 id="demo-applications-heading" className="text-xl font-bold">Your sample applications</h2>{applications.length > 0 && <Button variant="subtle" onClick={() => switchRole('recruiter')}>Continue as recruiter <ArrowRight size={16} aria-hidden="true"/></Button>}</div>
                {applications.length === 0 ? <Card className="shadow-none"><p className="text-sm text-slate-600">Nothing to track yet. Apply to one of the fictional openings above.</p></Card> :
                  applications.map(([id, application]) => <Card key={id} className="space-y-3 shadow-none" padding="p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="font-bold">{getDemoJob(id).title}</h3><Status status={application.status}/></div>
                    <ApplicationTimeline application={application}/>
                    {application.slotId && <p className="flex items-center gap-2 text-sm font-semibold text-brand-700"><CalendarDays size={18} aria-hidden="true"/> {getDemoSlot(application.slotId).label} · Video interview</p>}
                  </Card>)}
              </section>
            </> : <>
              <div className="hs-next-step">
                <p className="text-xs font-bold text-brand-700 uppercase tracking-wide">Recruiter workspace · Fictional recruiter</p>
                <h2 className="text-2xl font-bold">Move an application forward.</h2>
                <p className="text-sm text-slate-600">Review the sample candidate’s skills, shortlist and schedule a mock interview. Switch back to see the updated candidate timeline.</p>
                <Button variant="secondary" onClick={() => switchRole('candidate')}>Return to candidate view <ArrowRight size={16} aria-hidden="true"/></Button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[[applications.length, 'Applications'], [applications.filter(([, app]) => app.status === 'shortlisted').length, 'Shortlisted'], [applications.filter(([, app]) => app.status === 'interview').length, 'Interviews']].map(([num, label]) => <Card key={label} padding="p-3" className="shadow-none"><p className="text-2xl font-bold text-brand-700">{num}</p><p className="break-words text-xs text-slate-600">{label}</p></Card>)}
              </div>
              {applications.length === 0 ? <Card className="space-y-3 shadow-none"><BriefcaseBusiness className="text-brand-700" aria-hidden="true"/><h3 className="text-lg font-bold">No applications yet.</h3><p className="text-sm text-slate-600">Start with a fictional submission from the candidate workspace.</p><Button onClick={() => switchRole('candidate')}>Explore sample roles</Button></Card> :
                applications.map(([id, application]) => <RecruiterApplication key={id} job={getDemoJob(id)} application={application} dispatch={dispatch}/>)}
            </>}
          </section>
          <aside aria-label="Demo guide" className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <Card className="space-y-4 shadow-none" padding="p-5">
              <div className="flex flex-wrap justify-between items-center gap-2"><h2 className="font-bold text-lg">Your guided tour</h2><span className="hs-tag">{count}/4 done</span></div>
              <progress className="h-2 w-full accent-brand-600" aria-label="Tour progress" value={count} max="4"/>
              <ol className="space-y-3">{steps.map((step, i) => <li key={step} className="flex gap-3 items-center text-sm">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full font-bold ${completed[i] ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{completed[i] ? <><Check size={16} aria-hidden="true"/><span className="sr-only">Completed</span></> : i + 1}</span>
                {step}
              </li>)}</ol>
              {scheduled && <p className="rounded-xl bg-brand-50 p-3 text-sm font-semibold text-brand-700">Tour complete! Return to the candidate workspace to see the interview.</p>}
            </Card>
            <Card className="space-y-3 shadow-none" padding="p-5">
              <div className="flex items-center gap-2"><CircleHelp className="text-brand-700" size={20} aria-hidden="true"/><h2 className="font-bold">What is real?</h2></div>
              <p className="text-sm text-slate-600">This tour models the real candidate and recruiter workflows with local sample data. The full app uses authenticated APIs and MongoDB.</p>
              <p className="text-sm text-slate-600">Career guidance is advisory. Gemini Lab and optional test email are separate integrations; neither is called during this tour.</p>
              <LinkButton className="w-full" to="/jobs" variant="secondary">Browse full app</LinkButton>
              <Link className="block p-2 text-center text-sm font-semibold text-brand-700 hover:underline" to="/register">Explore with a fictional account</Link>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
