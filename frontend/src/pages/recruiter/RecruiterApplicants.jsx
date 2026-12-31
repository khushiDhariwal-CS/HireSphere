import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Users, Sparkles, Calendar, FileText } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

export const RecruiterApplicants = () => {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState(searchParams.get('jobId') || 'all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [selectedApp, setSelectedApp] = useState(null);
  const [interviewModalApp, setInterviewModalApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    scheduledAt: '',
    durationMinutes: 45,
    mode: 'video',
    meetingLink: '',
    round: 'Technical Round 1',
    notes: '',
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      api.get('/applications/recruiter', { params: { jobId, status: statusFilter } }),
      api.get('/jobs/recruiter/mine'),
    ])
      .then(([appRes, jobRes]) => {
        setApplications(appRes.data.data.applications || []);
        setJobs(jobRes.data.data.jobs || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobId, statusFilter]);

  const updateStatus = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      toast({ title: `Candidate moved to ${status}`, type: 'success' });
    } catch (err) {
      toast({ title: 'Status update failed', message: err.message, type: 'error' });
    } finally {
      loadData();
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/interviews', {
        applicationId: interviewModalApp._id,
        ...interviewForm,
      });
      toast({ title: 'Interview scheduled & candidate notified', type: 'success' });
      setInterviewModalApp(null);
      loadData();
    } catch (err) {
      toast({ title: 'Scheduling failed', message: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Applicants & AI Ranking</h1>
        <p className="text-sm text-slate-500 mt-1">
          Applicants are ranked by AI compatibility to assist your review. Final hiring decisions always remain yours.
        </p>
      </div>

      {/* Filters */}
      <Card padding="p-4" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
        >
          <option value="all">All Jobs</option>
          {jobs.map((j) => (
            <option key={j._id} value={j._id}>{j.title}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
        >
          <option value="all">All Pipeline Stages</option>
          <option value="applied">Applied</option>
          <option value="reviewing">Reviewing</option>
          <option value="shortlisted">Shortlisted</option>
          <option value="interview">Interview</option>
          <option value="offered">Offered</option>
          <option value="rejected">Rejected</option>
          <option value="withdrawn">Withdrawn</option>
        </select>
      </Card>

      {!loading && applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants match these filters"
          description="Try selecting a different job or clearing pipeline filters."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app._id} className="space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-bold text-slate-900">{app.candidate?.name}</h3>
                    {app.aiMatchScore != null && (
                      <Badge tone={app.aiMatchScore >= 75 ? 'success' : 'brand'}>
                        <Sparkles className="h-3 w-3" /> {app.aiMatchScore}% AI Fit
                      </Badge>
                    )}
                    <Badge tone={statusTone(app.status)} className="capitalize">{app.status}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {app.candidate?.email && <>{app.candidate.email} · </>}Applied for <strong>{app.job?.title}</strong> on {formatDate(app.createdAt)}
                  </p>
                  {app.candidateProfile?.headline && (
                    <p className="text-xs text-slate-600 mt-1">{app.candidateProfile.headline}</p>
                  )}
                </div>

                {app.status === 'withdrawn' ? (
                  <p className="text-xs text-slate-500">Withdrawn — private application details are no longer available.</p>
                ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setSelectedApp(app)}>
                    <FileText className="h-3.5 w-3.5" /> Inspect
                  </Button>
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => setInterviewModalApp(app)}
                  >
                    <Calendar className="h-3.5 w-3.5" /> Schedule Interview
                  </Button>
                  <select
                    value={app.status}
                    onChange={(e) => updateStatus(app._id, e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium bg-white"
                  >
                    <option value="applied">Applied</option>
                    <option value="reviewing">Reviewing</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interview">Interview</option>
                    <option value="offered">Offered</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                )}
              </div>

              {app.aiEvaluation?.summary && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-700">
                  <span className="font-semibold text-slate-900">AI Assessment: </span>
                  {app.aiEvaluation.summary}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Inspect Candidate Modal */}
      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={selectedApp?.candidate?.name || 'Candidate Details'}
        subtitle={selectedApp?.job?.title}
        maxWidth="max-w-2xl"
      >
        {selectedApp && (
          <div className="space-y-4 text-sm">
            {selectedApp.resume?.fileUrl && (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3 bg-slate-50">
                <span className="font-medium text-slate-700">{selectedApp.resume.fileName}</span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const { data } = await api.get(`/resumes/${selectedApp.resume._id}/download`, { responseType: 'blob' });
                      const url = URL.createObjectURL(data);
                      const anchor = document.createElement('a');
                      anchor.href = url;
                      anchor.download = selectedApp.resume.fileName || 'resume';
                      anchor.click();
                      setTimeout(() => URL.revokeObjectURL(url), 1000);
                    } catch (error) {
                      toast({ title: 'Resume download failed', message: error.message, type: 'error' });
                    }
                  }}
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  Download Resume
                </button>
              </div>
            )}

            {selectedApp.aiEvaluation && (
              <div className="space-y-2">
                <p className="font-semibold text-slate-900">AI Strengths & Gaps (Advisory)</p>
                <p className="text-xs text-slate-600">{selectedApp.aiEvaluation.recommendation}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-emerald-50 p-3">
                    <p className="text-xs font-semibold text-emerald-800 mb-1">Strengths</p>
                    <ul className="list-disc pl-4 text-xs text-emerald-900 space-y-1">
                      {(selectedApp.aiEvaluation.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-3">
                    <p className="text-xs font-semibold text-amber-800 mb-1">Skill Gaps</p>
                    <ul className="list-disc pl-4 text-xs text-amber-900 space-y-1">
                      {(selectedApp.aiEvaluation.gaps || []).map((g, i) => <li key={i}>{g}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {selectedApp.coverLetter && (
              <div>
                <p className="font-semibold text-slate-900 mb-1">Cover Letter</p>
                <p className="whitespace-pre-line text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {selectedApp.coverLetter}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Schedule Interview Modal */}
      <Modal
        open={Boolean(interviewModalApp)}
        onClose={() => setInterviewModalApp(null)}
        title={`Schedule Interview — ${interviewModalApp?.candidate?.name || ''}`}
        subtitle={interviewModalApp?.job?.title}
      >
        <form onSubmit={handleScheduleInterview} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Date & Time</label>
            <input
              type="datetime-local"
              required
              value={interviewForm.scheduledAt}
              onChange={(e) => setInterviewForm({ ...interviewForm, scheduledAt: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Mode</label>
              <select
                value={interviewForm.mode}
                onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option value="video">Video Call</option>
                <option value="phone">Phone</option>
                <option value="onsite">Onsite</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Round</label>
              <input
                type="text"
                value={interviewForm.round}
                onChange={(e) => setInterviewForm({ ...interviewForm, round: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Meeting Link (optional)</label>
            <input
              type="url"
              value={interviewForm.meetingLink}
              onChange={(e) => setInterviewForm({ ...interviewForm, meetingLink: e.target.value })}
              placeholder="https://meet.google.com/..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            value={interviewForm.notes}
            onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
            placeholder="Preparation instructions for candidate…"
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setInterviewModalApp(null)}>Cancel</Button>
            <Button type="submit">Send Invitation</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
