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
import { Button } from '../../components/common/Button';
import { formatDateTime, formatSalary } from '../../utils/formatters';

export const CandidateOverview = () => {
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/candidate/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const stats = data?.stats || {};

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your applications, sharpen your resume, and explore AI-matched roles.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/candidate/ai/resume-analyzer">
            <Button variant="secondary" size="sm">
              <Sparkles className="h-4 w-4 text-brand-600" /> AI Resume Check
            </Button>
          </Link>
          <Link to="/jobs">
            <Button size="sm">Browse Jobs</Button>
          </Link>
        </div>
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
            <h2 className="text-lg font-bold text-slate-900">AI-Recommended Roles</h2>
            <p className="text-xs text-slate-500">Matched to your profile skills and preferences</p>
          </div>
          <Link to="/jobs" className="text-sm font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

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
            <p className="text-sm text-slate-500 py-4">No applications submitted yet.</p>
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
