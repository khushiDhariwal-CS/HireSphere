import { useEffect, useState } from 'react';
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
import { Card } from '../../components/common/Card';
import { DashboardSkeleton } from '../../components/common/Skeleton';

export const RecruiterAnalytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/recruiter/dashboard')
      .then((res) => setData(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const jobsChart = (data?.jobsPerformance || []).map((j) => ({
    name: j.title.length > 18 ? `${j.title.slice(0, 18)}…` : j.title,
    applicants: j.applicantsCount,
    views: j.viewsCount,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Recruitment Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Track job reach, conversion, and hiring funnel performance.</p>
      </div>

      <Card>
        <h2 className="text-base font-bold text-slate-900 mb-4">Job Views vs. Applicants</h2>
        {jobsChart.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={jobsChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="views" name="Views" fill="#CBD5E1" radius={[6, 6, 0, 0]} />
                <Bar dataKey="applicants" name="Applicants" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-12 text-center">Post jobs to view analytics.</p>
        )}
      </Card>
    </div>
  );
};
