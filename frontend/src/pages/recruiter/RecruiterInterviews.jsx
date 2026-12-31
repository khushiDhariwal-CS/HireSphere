import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { formatDateTime } from '../../utils/formatters';

export const RecruiterInterviews = () => {
  const { toast } = useToast();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/interviews')
      .then((res) => setInterviews(res.data.data.interviews || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/interviews/${id}`, { status });
    toast({ title: `Interview marked ${status}`, type: 'success' });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Interview Schedule</h1>
        <p className="text-sm text-slate-500 mt-1">Manage upcoming candidate interviews.</p>
      </div>

      {!loading && interviews.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled"
          description="Schedule interviews directly from the Applicants & AI Ranking page."
        />
      ) : (
        <div className="space-y-4">
          {interviews.map((iv) => (
            <Card key={iv._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900">{iv.candidate?.name}</h3>
                  <Badge tone={statusTone(iv.status)} className="capitalize">{iv.status}</Badge>
                </div>
                <p className="text-sm text-slate-600 mt-0.5">{iv.job?.title} · {iv.round}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {formatDateTime(iv.scheduledAt)} ({iv.durationMinutes}m) · {iv.mode}
                </p>
              </div>
              <select
                value={iv.status}
                onChange={(e) => updateStatus(iv._id, e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium bg-white"
              >
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="rescheduled">Rescheduled</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
