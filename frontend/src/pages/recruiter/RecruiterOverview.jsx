import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Users, CheckCircle2, Calendar, PlusCircle } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../api/axios';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button, LinkButton } from '../../components/common/Button';
import { DashboardSkeleton } from '../../components/common/Skeleton';

export const RecruiterOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .get('/recruiter/dashboard')
      .then((res) => setData(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const stats = data?.stats || {};
  const breakdown = data?.pipelineBreakdown || [];
  const pipelineData = breakdown.map(item => ({ stage: item._id, count: item.count }));

  return (
    <div className="space-y-8">
      <div><h1 className="hs-page-title">Good hiring starts with people.</h1><p className="mt-2 text-[17px] text-slate-600">Organize roles and applications, and keep candidates informed.</p></div>
      {error && <div role="alert" className="rounded-xl bg-[var(--hs-sand)] p-4 text-[var(--hs-warning)]">We couldn’t load the latest hiring information. Refresh to try again.</div>}
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]" data-figma-node="3:316">
        <section className="hs-next-step"><span className="hs-tag bg-white">Your hiring workspace</span><h2 className="text-2xl sm:text-[30px] font-bold">Create a space for your next hire.</h2><p className="text-slate-600">Post a role when you’re ready. Review applications with transparent, advisory insights.</p><LinkButton to="/recruiter/jobs/new">Post a job</LinkButton></section>
        <Card className="space-y-4 shadow-none"><h2 className="text-xl font-bold">Upcoming interviews</h2><p className="text-slate-600">{stats.scheduledInterviewsCount ? `${stats.scheduledInterviewsCount} scheduled session(s)` : 'Nothing scheduled yet.'}</p><LinkButton to="/recruiter/interviews" variant="secondary">View interviews</LinkButton></Card>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Active Jobs"
          value={stats.activeJobsCount ?? 0}
          hint={`${stats.totalJobsCount ?? 0} total posted`}
          icon={Briefcase}
          accent="brand"
        />
        <StatCard
          label="Total Applicants"
          value={stats.totalApplicationsCount ?? 0}
          hint="Across all roles"
          icon={Users}
          accent="sky"
        />
        <StatCard
          label="Shortlisted"
          value={stats.shortlistedCount ?? 0}
          hint="Shortlist, interview, or offer"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          label="Interviews"
          value={stats.scheduledInterviewsCount ?? 0}
          hint="Scheduled sessions"
          icon={Calendar}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-bold text-slate-900 mb-4">Your application pipeline</h2>
          <p className="mb-4 text-sm text-slate-600">Matching is advisory. Your team makes the final decisions.</p>
          {pipelineData.length > 0 && <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-3">{pipelineData.map(stage => <div className="rounded-xl bg-slate-100 px-3 py-3" key={stage.stage}><p className="text-xs font-semibold capitalize text-slate-600">{stage.stage}</p><p className="text-xl font-bold">{stage.count}</p></div>)}</div>}
          {pipelineData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#16665D" radius={[8, 8, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-12 text-center">No applications to review yet.</p>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Applicants</h2>
            <Link to="/recruiter/applicants" className="text-xs font-semibold text-brand-600">
              Review all
            </Link>
          </div>
          {data?.recentApplications?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentApplications.map((app) => (
                <div key={app._id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{app.candidate?.name}</p>
                    <p className="text-xs text-slate-500">{app.job?.title}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {app.aiMatchScore != null && (
                      <Badge tone="brand">{app.aiMatchScore}% AI</Badge>
                    )}
                    <Badge tone={statusTone(app.status)} className="capitalize">
                      {app.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-12 text-center">No applications received yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
};
