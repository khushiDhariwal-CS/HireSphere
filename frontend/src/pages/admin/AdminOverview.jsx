import { useEffect, useState } from 'react';
import { Users, Briefcase, FileCheck, ShieldAlert } from 'lucide-react';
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
import { DashboardSkeleton } from '../../components/common/Skeleton';
import { formatDate } from '../../utils/formatters';

export const AdminOverview = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const stats = data?.stats || {};
  const appChart = (data?.applicationsByStatus || []).map((a) => ({
    status: a._id,
    count: a.count,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-sm text-slate-500 mt-1">
          Monitor HireSphere AI health, user growth, and moderation queues.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Users"
          value={stats.totalUsers ?? 0}
          hint={`${stats.candidatesCount ?? 0} candidates · ${stats.recruitersCount ?? 0} recruiters`}
          icon={Users}
          accent="brand"
        />
        <StatCard
          label="Active Jobs"
          value={stats.activeJobs ?? 0}
          hint={`${stats.totalJobs ?? 0} total postings`}
          icon={Briefcase}
          accent="sky"
        />
        <StatCard
          label="Applications"
          value={stats.totalApplications ?? 0}
          hint={`${stats.totalInterviews ?? 0} interviews scheduled`}
          icon={FileCheck}
          accent="emerald"
        />
        <StatCard
          label="Open Reports"
          value={stats.openReportsCount ?? 0}
          hint={`${stats.suspendedCount ?? 0} suspended accounts`}
          icon={ShieldAlert}
          accent="rose"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-4">Applications by Stage</h2>
          {appChart.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={appChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-12 text-center">No application metrics yet.</p>
          )}
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900 mb-4">Recently Joined Users</h2>
          <div className="divide-y divide-slate-100">
            {(data?.recentUsers || []).map((u) => (
              <div key={u._id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email} · Joined {formatDate(u.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="brand" className="capitalize">{u.role}</Badge>
                  {u.isSuspended && <Badge tone={statusTone('suspended')}>Suspended</Badge>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
