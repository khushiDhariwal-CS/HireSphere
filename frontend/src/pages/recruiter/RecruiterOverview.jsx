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
import { Button } from '../../components/common/Button';
import { DashboardSkeleton } from '../../components/common/Skeleton';

export const RecruiterOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/recruiter/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const stats = data?.stats || {};
  const pipelineData = (data?.pipelineBreakdown || []).map((item) => ({
    stage: item._id,
    count: item.count,
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Recruiter Overview</h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor active roles, AI-assisted applicant rankings, and interview schedules.
          </p>
        </div>
        <Link to="/recruiter/jobs/new">
          <Button size="sm">
            <PlusCircle className="h-4 w-4" /> Post New Job
          </Button>
        </Link>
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
          <h2 className="text-base font-bold text-slate-900 mb-4">Application Pipeline</h2>
          {pipelineData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4F46E5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-12 text-center">No applicant data yet.</p>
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
