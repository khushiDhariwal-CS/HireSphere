import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  MapPin,
  Briefcase,
  DollarSign,
  Bookmark,
  CheckCircle2,
  ArrowLeft,
  Flag,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { Skeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';
import { formatDate, formatSalary } from '../../utils/formatters';

export const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { toast } = useToast();

  const [job, setJob] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [loading, setLoading] = useState(true);

  const [applyOpen, setApplyOpen] = useState(false);
  const [resumes, setResumes] = useState([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [generatingCL, setGeneratingCL] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    const loadJob = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/jobs/${id}`);
        setJob(data.data.job);
        setIsSaved(data.data.isSaved);
        setHasApplied(data.data.hasApplied);
      } catch (err) {
        toast({ title: 'Error', message: err.message, type: 'error' });
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id, toast]);

  useEffect(() => {
    if (user?.role === 'candidate') {
      api.get('/resumes').then(({ data }) => {
        const list = data.data.resumes || [];
        setResumes(list);
        const primary = list.find((r) => r.isPrimary) || list[0];
        if (primary) setSelectedResume(primary._id);
      }).catch(() => {});
    }
  }, [user]);

  const handleToggleSave = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.post(`/candidate/saved-jobs/${id}`);
      setIsSaved(data.data.saved);
      toast({
        title: data.data.saved ? 'Job saved' : 'Removed from saved',
        type: 'success',
      });
    } catch (err) {
      toast({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  const handleGenerateCoverLetter = async () => {
    setGeneratingCL(true);
    try {
      const { data } = await api.post('/ai/cover-letter', {
        resumeId: selectedResume || undefined,
        jobId: id,
      });
      setCoverLetter(data.data.coverLetter);
      toast({ title: 'AI Cover Letter ready', type: 'success' });
    } catch (err) {
      toast({ title: 'Could not generate', message: err.message, type: 'error' });
    } finally {
      setGeneratingCL(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/applications', {
        jobId: id,
        resumeId: selectedResume || null,
        coverLetter,
      });
      setHasApplied(true);
      setApplyOpen(false);
      toast({ title: 'Application submitted!', message: 'Good luck!', type: 'success' });
    } catch (err) {
      toast({ title: 'Application failed', message: err.message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/reports', {
        targetType: 'job',
        targetId: id,
        reason: reportReason,
      });
      setReportOpen(false);
      setReportReason('');
      toast({ title: 'Report submitted', message: 'Thank you for keeping HireSphere safe.', type: 'success' });
    } catch (err) {
      toast({ title: 'Error', message: err.message, type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PublicNavbar />
        <div className="mx-auto max-w-4xl px-4 py-10 space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50">
        <PublicNavbar />
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <p className="text-slate-600">Job not found.</p>
          <Link to="/jobs" className="text-brand-600 font-semibold mt-2 inline-block">
            Back to jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <PublicNavbar />
      <div className={`mx-auto max-w-[1440px] px-5 py-8 lg:px-12 lg:py-12 space-y-6`}>
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Jobs
        </Link>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_400px]">
            <div className="lg:col-span-2">
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-sm font-semibold text-brand-600">{job.companyName}</span>
                <Badge tone="brand">{job.workMode}</Badge>
                <Badge tone="neutral">{job.employmentType}</Badge>
                <Badge tone="info">{job.experienceLevel}</Badge>
              </div>
              <h1 className="mt-3 font-display text-4xl sm:text-5xl leading-tight font-medium text-slate-900">{job.title}</h1>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-slate-400" /> {job.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <DollarSign className="h-4 w-4 text-slate-400" /> {formatSalary(job.salaryRange)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-slate-400" /> {job.minYearsExperience}+ yrs exp
                </span>
              </div>
            </div>
          <Card padding="p-6" className="space-y-4 bg-brand-50 lg:col-start-2 lg:row-start-2"><h2 className="text-2xl font-bold">Interested?</h2><p className="text-slate-600">Save the role for later, or apply when you’re ready. Use fictional portfolio data only.</p><div className="flex flex-wrap items-center gap-2.5">
              {(!user || user.role === 'candidate') && (
                <>
                  <Button variant="secondary" onClick={handleToggleSave}>
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-brand-600 text-brand-600' : ''}`} />
                    {isSaved ? 'Saved' : 'Save'}
                  </Button>
                  {hasApplied ? (
                    <Button disabled variant="subtle">
                      <CheckCircle2 className="h-4 w-4" /> Applied
                    </Button>
                  ) : (
                    <Button onClick={() => (user ? setApplyOpen(true) : navigate('/login'))}>
                      Apply Now
                    </Button>
                  )}
                </>
              )}
              {user && (
                <button
                  onClick={() => setReportOpen(true)}
                  className="p-2.5 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200"
                  title="Report job" aria-label="Report job"
                >
                  <Flag className="h-4 w-4" />
                </button>
              )}
            </div>
          </Card>
          <Card className="space-y-6 lg:col-start-1 lg:row-start-2">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Required Skills
              </h2>
              <div className="flex flex-wrap gap-2">
                {(job.skillsRequired || []).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900 mb-3">
                About this role
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                {job.description}
              </p>
            </div>

            {job.requirements?.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-slate-900 mb-3">
                  What you’ll bring
                </h2>
                <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                  {job.requirements.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="text-xs text-slate-400 pt-2">
              Posted {formatDate(job.createdAt)} · Closes {formatDate(job.expiresAt)}
            </div>
          </Card>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Apply for ${job.title}`}
        subtitle={job.companyName}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleApply} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Select Resume</label>
            {resumes.length === 0 ? (
              <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
                You haven&apos;t uploaded a resume yet. You can still apply, or{' '}
                <Link to="/candidate/resumes" className="underline font-semibold">
                  upload a resume first
                </Link>.
              </p>
            ) : (
              <select
                value={selectedResume}
                onChange={(e) => setSelectedResume(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
              >
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.title} {r.isPrimary ? '(Primary)' : ''}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-sm font-medium text-slate-700">Cover Letter (optional)</label>
              <Button
                type="button"
                size="sm"
                variant="subtle"
                loading={generatingCL}
                onClick={handleGenerateCoverLetter}
              >
                <Sparkles className="h-3.5 w-3.5" /> Draft with AI
              </Button>
            </div>
            <textarea
              rows={6}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Write a brief note about why you're a great fit…"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-brand-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setApplyOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Submit Application</Button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Job Posting"
        subtitle="Help us maintain high-quality, legitimate listings."
      >
        <form onSubmit={handleReport} className="space-y-4">
          <textarea
            rows={4}
            required
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe the issue (e.g. misleading compensation, spam, expired)…"
            className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-brand-500 focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReportOpen(false)}>Cancel</Button>
            <Button type="submit" variant="danger">Submit Report</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
