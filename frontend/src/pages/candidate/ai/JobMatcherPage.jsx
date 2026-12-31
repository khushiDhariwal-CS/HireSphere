import { useEffect, useState } from 'react';
import { Target } from 'lucide-react';
import api from '../../../api/axios';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { Badge } from '../../../components/common/Badge';
import { useToast } from '../../../hooks/useToast';

export const JobMatcherPage = () => {
  const { toast } = useToast();
  const [resumes, setResumes] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [jobId, setJobId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [match, setMatch] = useState(null);

  useEffect(() => {
    api.get('/resumes').then(({ data }) => {
      const list = data.data.resumes || [];
      setResumes(list);
      if (list[0]) setResumeId(list[0]._id);
    }).catch(() => {});
    api.get('/jobs?limit=25').then(({ data }) => setJobs(data.data.jobs || [])).catch(() => {});
  }, []);

  const handleMatch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/ai/job-match', {
        resumeId: resumeId || undefined,
        jobId: jobDescription.trim() ? undefined : jobId || undefined,
        jobDescription: jobDescription.trim() || undefined,
      });
      setMatch(data.data.match);
    } catch (err) {
      toast({ title: 'Match failed', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Resume vs Job Description Matcher</h1>
        <p className="text-sm text-slate-500 mt-1">
          Measure compatibility before applying and uncover missing keywords.
        </p>
      </div>

      <Card>
        <form onSubmit={handleMatch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Your Resume</label>
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="">Select a resume…</option>
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>{r.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Select Platform Job</label>
              <select
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="">-- Or paste a custom job description --</option>
                {jobs.map((j) => (
                  <option key={j._id} value={j._id}>{j.title} — {j.companyName}</option>
                ))}
              </select>
            </div>
          </div>

          <textarea
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Or paste an external job description here…"
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />

          <Button type="submit" loading={loading}>
            <Target className="h-4 w-4" /> Calculate Match Score
          </Button>
        </form>
      </Card>

      {match && (
        <Card className="space-y-5 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Compatibility Score</p>
              <p className="text-3xl font-extrabold text-brand-600 mt-1">{match.matchScore}%</p>
            </div>
            <Badge tone={match.matchScore >= 75 ? 'success' : match.matchScore >= 55 ? 'brand' : 'warning'}>
              {match.matchScore >= 75 ? 'Strong Match' : match.matchScore >= 55 ? 'Moderate Match' : 'Needs Tailoring'}
            </Badge>
          </div>
          <p className="text-sm text-slate-700">{match.summary}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-emerald-700 mb-2">Matched Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {(match.matchedSkills || []).map((s) => <Badge key={s} tone="success">{s}</Badge>)}
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-rose-700 mb-2">Missing Skills</p>
              <div className="flex flex-wrap gap-1.5">
                {(match.missingSkills || []).map((s) => <Badge key={s} tone="danger">{s}</Badge>)}
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">Recommendations</p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
              {(match.recommendations || []).map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          </div>
        </Card>
      )}
    </div>
  );
};
