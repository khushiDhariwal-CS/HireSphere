import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase, Clock, DollarSign, ArrowRight } from 'lucide-react';
import api from '../../api/axios';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { formatSalary, timeAgo } from '../../utils/formatters';

const initialFilters = { search: '', workMode: 'all', experienceLevel: 'all', page: 1 };
export const JobsExplorePage = () => {
  const [jobs,setJobs] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const [draftSearch,setDraftSearch] = useState('');
  const [filters,setFilters] = useState(initialFilters);
  const [pagination,setPagination] = useState({total:0,pages:1});
  const [retry,setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    api.get('/jobs', { params: {...filters, limit:9}, signal:controller.signal })
      .then(({data}) => { if (!controller.signal.aborted) { setJobs(data.data.jobs || []); setPagination(data.data.pagination || {total:0,pages:1}); } })
      .catch(() => { if (!controller.signal.aborted) { setError('We couldn’t load opportunities right now. Please try again.'); setJobs([]); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters,retry]);

  const reset = () => { setDraftSearch(''); setFilters({...initialFilters}); };
  const changeFilter = (key,value) => setFilters(prev => ({...prev,[key]:value,page:1}));
  const active = filters.search || filters.workMode !== 'all' || filters.experienceLevel !== 'all';

  return <div className="min-h-screen flex flex-col bg-slate-50" data-figma-node="3:106">
    <PublicNavbar/>
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 py-8 lg:px-12 lg:py-12">
      <div className="mb-7"><h1 className="font-display text-[clamp(2.25rem,4vw,3rem)] leading-tight font-medium tracking-tight">Find work that fits your life.</h1><p className="mt-3 text-[17px] text-slate-600">Look for roles by skill, experience level or work preference.</p></div>
      <form onSubmit={e=>{e.preventDefault();setFilters(prev=>({...prev,search:draftSearch.trim(),page:1}));}} className="mb-7 grid gap-3 lg:grid-cols-[minmax(0,1fr)_190px_180px_auto]" aria-label="Find jobs">
        <label className="relative min-w-0"><span className="sr-only">Search roles, skills or companies</span><Search aria-hidden="true" className="absolute left-4 top-4 h-5 w-5 text-slate-500"/><input value={draftSearch} onChange={e=>setDraftSearch(e.target.value)} placeholder="Search role, skills or company" className="h-[52px] w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-[15px]"/></label>
        <label><span className="sr-only">Work mode</span><select value={filters.workMode} onChange={e=>changeFilter('workMode',e.target.value)} className="h-[52px] w-full rounded-xl border border-slate-200 bg-white px-4 text-[15px]"><option value="all">All work modes</option><option value="remote">Remote</option><option value="hybrid">Hybrid</option><option value="onsite">Onsite</option></select></label>
        <label><span className="sr-only">Experience level</span><select value={filters.experienceLevel} onChange={e=>changeFilter('experienceLevel',e.target.value)} className="h-[52px] w-full rounded-xl border border-slate-200 bg-white px-4 text-[15px]"><option value="all">All levels</option><option value="entry">Entry</option><option value="mid">Mid-level</option><option value="senior">Senior</option><option value="lead">Lead</option></select></label>
        <Button type="submit" className="h-[52px]">Search</Button>
      </form>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h2 className="text-2xl font-bold">Explore opportunities</h2><div className="flex flex-wrap items-center gap-3"><span role="status" className="text-sm text-slate-600">{loading ? 'Searching…' : error ? 'Unavailable' : `${pagination.total ?? jobs.length} ${pagination.total === 1 ? 'role' : 'roles'} found`}</span>{active && <Button variant="secondary" size="sm" onClick={reset}>Reset filters</Button>}</div></div>
      {error ? <div role="alert"><EmptyState icon={Briefcase} title="Couldn’t load jobs" description={error} action={<Button onClick={()=>setRetry(n=>n+1)}>Try again</Button>}/></div> : loading ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">{Array.from({length:6},(_,i)=><div key={i} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6"><Skeleton className="h-5 w-3/4"/><Skeleton className="h-4 w-1/2"/><Skeleton className="h-16 w-full"/></div>)}</div> : !jobs.length ? <EmptyState icon={Briefcase} title="No matches right now." description="Try widening your search, or resetting a filter." action={<Button variant="secondary" onClick={reset}>Reset filters</Button>}/> : <>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{jobs.map(job=><Link key={job._id} to={`/jobs/${job._id}`} className="group flex min-w-0 flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-brand-400 hover:bg-brand-50/30">
          <div className="flex items-center gap-3"><span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-xl font-bold text-brand-700">{job.companyName?.charAt(0)||'H'}</span><div className="min-w-0 flex-1"><p className="truncate text-[15px] font-semibold text-slate-600">{job.companyName}</p><Badge tone="brand">{job.workMode}</Badge></div></div>
          <h3 className="text-xl font-bold break-words group-hover:text-brand-700">{job.title}</h3>
          <div className="flex flex-wrap gap-3 text-sm text-slate-600"><span className="inline-flex items-center gap-1"><MapPin size={15}/>{job.location}</span><span className="inline-flex items-center gap-1"><DollarSign size={15}/>{formatSalary(job.salaryRange)}</span></div>
          <div className="flex flex-wrap gap-2">{(job.skillsRequired||[]).slice(0,4).map(skill=><span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{skill}</span>)}</div>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4"><span className="inline-flex items-center gap-1 text-sm text-slate-600"><Clock size={14}/>{timeAgo(job.createdAt)}</span><span className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-brand-700">View role <ArrowRight size={15}/></span></div>
        </Link>)}</div>
        {pagination.pages>1 && <div className="mt-8 flex items-center justify-center gap-3"><Button variant="secondary" size="sm" disabled={filters.page<=1} onClick={()=>setFilters(f=>({...f,page:f.page-1}))}>Previous</Button><span className="text-sm text-slate-600">Page {filters.page} of {pagination.pages}</span><Button variant="secondary" size="sm" disabled={filters.page>=pagination.pages} onClick={()=>setFilters(f=>({...f,page:f.page+1}))}>Next</Button></div>}
      </>}
    </main><footer className="border-t border-slate-200 bg-white px-5 py-6 text-sm text-slate-600 lg:px-12">HireSphere / A more human way to work. · Portfolio demo, fictional data only.</footer>
  </div>;
};
