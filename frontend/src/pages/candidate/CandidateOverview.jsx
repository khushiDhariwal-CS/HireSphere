import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Briefcase,
  CheckCircle2,
  Calendar,
  Bookmark,
  Sparkles,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import api from '../../api/axios';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { DashboardSkeleton } from '../../components/common/Skeleton';
import { Button, LinkButton } from '../../components/common/Button';
import { formatDateTime, formatSalary } from '../../utils/formatters';

export const CandidateOverview = () => {
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .get('/candidate/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => { setError(true); setData(null); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (error) return <Card><h1 className="hs-page-title">Couldn’t load your workspace.</h1><p role="alert" className="mt-3 text-slate-600">Please refresh and try again. Your account and applications are safe.</p><Button onClick={() => window.location.reload()} className="mt-4">Try again</Button></Card>;
  const stats = data?.stats || {};

  return (
    <div className="space-y-8">
      <div><h1 className="hs-page-title">Welcome back, {user?.name?.split(' ')[0] || 'there'}.</h1><p className="mt-2 text-[17px] text-slate-600">Let’s take the next step in your career.</p></div>
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]" data-figma-node="3:252">
        <section className="hs-next-step">
          <span className="hs-tag bg-white">Your next step</span>
          <h2 className="text-2xl sm:text-[30px] font-bold">{(stats.profileCompleteness ?? 0) < 100 ? 'Build a stronger profile.' : 'Make your next move.'}</h2>
          <p className="text-slate-600">{(stats.profileCompleteness ?? 0) < 100 ? 'Add your skills and a sample résumé so you can get useful guidance.' : 'Explore relevant jobs and prepare for your next interview.'}</p>
          <div className="flex flex-wrap gap-3"><LinkButton to="/candidate/profile">Update profile</LinkButton><LinkButton to="/candidate/ai" variant="secondary">Career tools</LinkButton></div>
        </section>
        <Card className="space-y-4 shadow-none"><h2 className="text-xl font-bold">Start here</h2><div className="flex flex-wrap gap-3"><LinkButton to="/jobs">Find jobs</LinkButton><LinkButton to="/candidate/applications" variant="secondary">Track applications</LinkButton></div><p className="text-sm text-slate-600">One step at a time, at your own pace.</p></Card>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Applications"
          value={stats.applicationsCount ?? 0}
          hint={`${stats.shortlistedCount ?? 0} shortlisted or further`}
          icon={Briefcase}
          accent="brand"
        />
        <StatCard
          label="Interviews"
          value={stats.interviewsCount ?? 0}
          hint="Upcoming scheduled"
          icon={Calendar}
          accent="emerald"
        />
        <StatCard
          label="Saved Jobs"
          value={stats.savedJobsCount ?? 0}
          hint="Bookmarked roles"
          icon={Bookmark}
          accent="sky"
        />
        <StatCard
          label="Profile Strength"
          value={`${stats.profileCompleteness ?? 20}%`}
          hint={`${stats.resumesCount ?? 0} resume(s) uploaded`}
          icon={CheckCircle2}
          accent="amber"
        />
      </div>

      {/* Recommended Jobs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recommended roles</h2>
            <p className="text-xs text-slate-500">Matched to your profile skills and preferences (advisory)</p>
          </div>
          <Link to="/jobs" className="text-sm font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {!data?.recommendedJobs?.length && <Card className="shadow-none"><h3 className="font-bold text-xl">Find work that fits your life.</h3><p className="mt-2 text-sm text-slate-600">We’ll show relevant roles here when matches are available.</p><LinkButton className="mt-4" to="/jobs" variant="secondary">Browse roles</LinkButton></Card>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(data?.recommendedJobs || []).map((job) => (
            <Link
              key={job._id}
              to={`/jobs/${job._id}`}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft hover:border-brand-300 hover:shadow-card transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">{job.companyName}</span>
                  <Badge tone={job.matchScore >= 75 ? 'success' : 'brand'}>
                    {job.matchScore}% Match
                  </Badge>
                </div>
                <h3 className="mt-2 font-bold text-slate-900 text-sm line-clamp-1">{job.title}</h3>
                <p className="mt-1 text-xs text-slate-500 inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {job.location} · {formatSalary(job.salaryRange)}
                </p>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(job.skillsRequired || []).slice(0, 3).map((s) => (
                  <span key={s} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {s}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Applications & Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Applications</h2>
            <Link to="/candidate/applications" className="text-xs font-semibold text-brand-600">
              See all
            </Link>
          </div>
          {data?.recentApplications?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentApplications.map((app) => (
                <div key={app._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{app.job?.title}</p>
                    <p className="text-xs text-slate-500">{app.job?.companyName}</p>
                  </div>
                  <Badge tone={statusTone(app.status)} className="capitalize">
                    {app.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4">You haven’t applied to any jobs yet. Explore roles when you’re ready.</p>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Upcoming Interviews</h2>
            <Link to="/candidate/interviews" className="text-xs font-semibold text-brand-600">
              See all
            </Link>
          </div>
          {data?.upcomingInterviews?.length ? (
            <div className="divide-y divide-slate-100">
              {data.upcomingInterviews.map((iv) => (
                <div key={iv._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{iv.job?.title}</p>
                    <p className="text-xs text-slate-500">
                      {iv.round} · {formatDateTime(iv.scheduledAt)}
                    </p>
                  </div>
                  <Badge tone="brand" className="capitalize">{iv.mode}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4">No upcoming interviews scheduled.</p>
          )}
        </Card>
      </div>
    </div>
  );
};
