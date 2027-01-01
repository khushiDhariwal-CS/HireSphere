import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Upload, Star, Trash2, Sparkles } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

export const CandidateResumes = () => {
  const { toast } = useToast();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);

  const loadResumes = () => {
    setLoading(true);
    api
      .get('/resumes')
      .then((res) => setResumes(res.data.data.resumes || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      toast({ title: 'Upload failed', message: 'File must be 4 MB or smaller.', type: 'error' });
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      if (title.trim()) formData.append('title', title.trim());

      await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTitle('');
      setFile(null);
      toast({ title: 'Resume uploaded', message: 'Skills extracted automatically.', type: 'success' });
      loadResumes();
    } catch (err) {
      toast({ title: 'Upload failed', message: err.message, type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = async (id) => {
    await api.patch(`/resumes/${id}/primary`);
    toast({ title: 'Primary resume updated', type: 'success' });
    loadResumes();
  };

  const handleDelete = async (id) => {
    await api.delete(`/resumes/${id}`);
    toast({ title: 'Resume deleted', type: 'info' });
    loadResumes();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Resume Manager</h1>
        <p className="text-sm text-slate-500 mt-1">
          Upload PDF or TXT resumes to power applications and AI analysis.
        </p>
      </div>

      <Card>
        <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-600 mb-1">Resume Label</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full-Stack 2026"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-600 mb-1">File (PDF or TXT up to 4MB)</label>
            <input
              type="file"
              required
              accept=".pdf,.txt"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-brand-700"
            />
          </div>
          <div className="md:col-span-3">
            <Button type="submit" loading={uploading} className="w-full">
              <Upload className="h-4 w-4" /> Upload Resume
            </Button>
          </div>
        </form>
      </Card>

      {!loading && resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes uploaded yet"
          description="Upload your first resume above to unlock AI Resume Analysis and 1-click applications."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resumes.map((r) => (
            <Card key={r._id} className="flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{r.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {r.fileName} · Uploaded {formatDate(r.createdAt)}
                    </p>
                  </div>
                  {r.isPrimary && <Badge tone="success">Primary</Badge>}
                </div>

                {r.aiAnalysis?.overallScore && (
                  <div className="mt-3 rounded-xl bg-brand-50/70 border border-brand-100 px-3 py-2 text-xs text-brand-800 font-medium">
                    AI Score: {r.aiAnalysis.overallScore}/100 · ATS: {r.aiAnalysis.atsCompatibility}/100
                  </div>
                )}

                {r.parsedSkills?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.parsedSkills.slice(0, 8).map((s) => (
                      <span key={s} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {!r.isPrimary && (
                    <Button variant="secondary" size="sm" onClick={() => handleSetPrimary(r._id)}>
                      <Star className="h-3.5 w-3.5" /> Set Primary
                    </Button>
                  )}
                  <Link to={`/candidate/ai/resume-analyzer?resumeId=${r._id}`}>
                    <Button variant="subtle" size="sm">
                      <Sparkles className="h-3.5 w-3.5" /> Analyze
                    </Button>
                  </Link>
                </div>
                <button
                  onClick={() => handleDelete(r._id)}
                  className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                  title="Delete resume"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
