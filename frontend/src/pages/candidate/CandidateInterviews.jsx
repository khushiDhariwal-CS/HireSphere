import { useEffect, useState } from 'react';
import { Calendar, Video, MapPin } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/formatters';

export const CandidateInterviews = () => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/interviews')
      .then((res) => setInterviews(res.data.data.interviews || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Interviews</h1>
        <p className="text-sm text-slate-500 mt-1">Your upcoming and past interview sessions.</p>
      </div>

      {!loading && interviews.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled"
          description="When a recruiter invites you to an interview, details and meeting links will appear here."
        />
      ) : (
        <div className="space-y-4">
          {interviews.map((iv) => (
            <Card key={iv._id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-slate-900">{iv.job?.title}</h3>
                  <Badge tone={statusTone(iv.status)} className="capitalize">{iv.status}</Badge>
                </div>
                <p className="text-sm text-slate-600">{iv.job?.companyName} · {iv.round}</p>
                <p className="text-xs text-slate-500">
                  {formatDateTime(iv.scheduledAt)} ({iv.durationMinutes} mins) · Mode: {iv.mode}
                </p>
                {iv.notes && <p className="text-xs text-slate-600 pt-1">Note: {iv.notes}</p>}
              </div>

              {iv.meetingLink ? (
                <a
                  href={iv.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 shrink-0"
                >
                  <Video className="h-4 w-4" /> Join Meeting
                </a>
              ) : iv.location ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <MapPin className="h-4 w-4" /> {iv.location}
                </span>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
