import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import api from '../../../api/axios';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { Badge } from '../../../components/common/Badge';
import { useToast } from '../../../hooks/useToast';

export const ResumeAnalyzerPage = () => {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState(searchParams.get('resumeId') || '');
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('Full-Stack Software Engineer');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    api.get('/resumes').then(({ data }) => {
      const list = data.data.resumes || [];
      setResumes(list);
      if (!resumeId && list.length > 0) {
        const primary = list.find((r) => r.isPrimary) || list[0];
        setResumeId(primary._id);
      }
    }).catch(() => {});
  }, [resumeId]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/ai/resume-analyze', {
        resumeId: resumeText.trim() ? undefined : resumeId || undefined,
        resumeText: resumeText.trim() || undefined,
        targetRole,
      });
      setAnalysis(data.data.analysis);
      toast({ title: 'Analysis complete', type: 'success' });
    } catch (err) {
      toast({ title: 'Analysis failed', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Resume Analyzer</h1>
        <p className="text-sm text-slate-500 mt-1">
          Get ATS compatibility scores, keyword gaps, and section-by-section feedback.
        </p>
      </div>

      <Card>
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Select Uploaded Resume</label>
              <select
                value={resumeId}
                onChange={(e) => setResumeId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white"
              >
                <option value="">-- Or paste resume text below --</option>
                {resumes.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.title} ({r.fileName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Target Role</label>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Or Paste Resume Text (overrides selected file)
            </label>
            <textarea
              rows={5}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your resume summary, experience, and skills here…"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
          </div>

          <Button type="submit" loading={loading}>
            <Sparkles className="h-4 w-4" /> Analyze Resume
          </Button>
        </form>
      </Card>

      {analysis && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Overall Score</p>
              <p className="mt-2 text-4xl font-extrabold text-brand-600">{analysis.overallScore}/100</p>
            </Card>
            <Card>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">ATS Compatibility</p>
              <p className="mt-2 text-4xl font-extrabold text-emerald-600">{analysis.atsCompatibility}/100</p>
            </Card>
          </div>

          <Card className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">Executive Summary</h2>
            <p className="text-sm text-slate-700 leading-relaxed">{analysis.summary}</p>
            {analysis.missingKeywords?.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-semibold text-slate-500 mb-2">Recommended Keywords to Add</p>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.missingKeywords.map((kw) => (
                    <Badge key={kw} tone="warning">{kw}</Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="space-y-3">
              <h3 className="text-sm font-bold text-emerald-700 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" /> Key Strengths
              </h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {(analysis.strengths || []).map((s, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-600 mt-1">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-sm font-bold text-amber-700 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" /> Actionable Improvements
              </h3>
              <ul className="space-y-2 text-sm text-slate-700">
                {(analysis.improvements || []).map((imp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-600 mt-1">•</span>
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
