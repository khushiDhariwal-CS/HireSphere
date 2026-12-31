import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Search, MapPin, Briefcase, Clock, DollarSign } from 'lucide-react';
import api from '../../api/axios';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { formatSalary, timeAgo } from '../../utils/formatters';

export const JobsExplorePage = () => {
  const { user } = useSelector((state) => state.auth);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [workMode, setWorkMode] = useState('all');
  const [experienceLevel, setExperienceLevel] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  const fetchJobs = async (targetPage = page) => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs', {
        params: { search, workMode, experienceLevel, page: targetPage, limit: 9 },
      });
      setJobs(data.data.jobs);
      setPagination(data.data.pagination);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workMode, experienceLevel]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {!user && <PublicNavbar />}

      <div className={`mx-auto w-full max-w-7xl ${user ? '' : 'px-4 sm:px-6 lg:px-8 py-8'}`}>
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Explore Open Opportunities
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Discover curated roles from verified hiring teams.
          </p>
        </div>

        {/* Search & Filters */}
        <form
          onSubmit={handleSearch}
          className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft grid grid-cols-1 md:grid-cols-12 gap-3"
        >
          <div className="md:col-span-6 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, skill (React, Python), or company…"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-brand-500 focus:outline-none"
            >
              <option value="all">All Modes</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:border-brand-500 focus:outline-none"
            >
              <option value="all">All Levels</option>
              <option value="entry">Entry</option>
              <option value="mid">Mid-Level</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" className="w-full">Search</Button>
          </div>
        </form>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-16 w-full" />
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No matching jobs found"
            description="Try adjusting your search keywords or clearing filters."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setWorkMode('all');
                  setExperienceLevel('all');
                  fetchJobs(1);
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {jobs.map((job) => (
                <Link
                  key={job._id}
                  to={`/jobs/${job._id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-soft hover:border-brand-300 hover:shadow-card transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-brand-600">{job.companyName}</span>
                      <Badge tone="brand">{job.workMode}</Badge>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2">
                      {job.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <DollarSign className="h-3.5 w-3.5" /> {formatSalary(job.salaryRange)}
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(job.skillsRequired || []).slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 capitalize">
                      <Clock className="h-3.5 w-3.5" /> {timeAgo(job.createdAt)}
                    </span>
                    <span className="font-semibold text-brand-600 group-hover:translate-x-0.5 transition-transform">
                      View Details →
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => {
                    const next = page - 1;
                    setPage(next);
                    fetchJobs(next);
                  }}
                >
                  Previous
                </Button>
                <span className="text-sm text-slate-600 px-3">
                  Page {page} of {pagination.pages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= pagination.pages}
                  onClick={() => {
                    const next = page + 1;
                    setPage(next);
                    fetchJobs(next);
                  }}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
