import { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

export const AdminReports = () => {
  const { toast } = useToast();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReports = () => {
    setLoading(true);
    api
      .get('/admin/reports')
      .then((res) => setReports(res.data.data.reports || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReports();
  }, []);

  const updateReport = async (id, status) => {
    await api.patch(`/admin/reports/${id}`, { status });
    toast({ title: `Report marked ${status}`, type: 'success' });
    loadReports();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Report Management</h1>
        <p className="text-sm text-slate-500 mt-1">Investigate and resolve user-submitted moderation reports.</p>
      </div>

      {!loading && reports.length === 0 ? (
        <EmptyState
          icon={ShieldAlert}
          title="No reports to review"
          description="Submitted reports about jobs or accounts will appear here."
        />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <Card key={r._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="neutral" className="uppercase">{r.targetType}</Badge>
                  <Badge tone={statusTone(r.status)} className="capitalize">{r.status}</Badge>
                  <span className="text-xs text-slate-400">{formatDate(r.createdAt)}</span>
                </div>
                <p className="text-sm font-semibold text-slate-900 mt-2">{r.reason}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Reported by {r.reporter?.name} ({r.reporter?.email})
                </p>
              </div>
              <select
                value={r.status}
                onChange={(e) => updateReport(r._id, e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium bg-white"
              >
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
                <option value="dismissed">Dismissed</option>
              </select>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
