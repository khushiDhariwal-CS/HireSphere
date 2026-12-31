import { useEffect, useState } from 'react';
import { Mail, Copy } from 'lucide-react';
import api from '../../../api/axios';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { useToast } from '../../../hooks/useToast';

export const CoverLetterPage = () => {
  const { toast } = useToast();
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tone, setTone] = useState('professional');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get('/resumes').then(({ data }) => {
      const list = data.data.resumes || [];
      setResumes(list);
      if (list[0]) setResumeId(list[0]._id);
    }).catch(() => {});
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/ai/cover-letter', {
        resumeId: resumeId || undefined,
        jobTitle,
        companyName,
        jobDescription,
        tone,
      });
      setResult(data.data);
    } catch (err) {
      toast({ title: 'Generation failed', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const copyText = () => {
    if (!result?.coverLetter) return;
    navigator.clipboard.writeText(result.coverLetter);
    toast({ title: 'Copied to clipboard', type: 'success' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Cover Letter Generator</h1>
        <p className="text-sm text-slate-500 mt-1">
          Generate personalized, role-aligned cover letters in seconds.
        </p>
      </div>

      <Card>
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Job Title</label>
              <input
                type="text"
                required
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="Senior Frontend Engineer"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Company Name</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Veloce Cloud"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tone</label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
              >
                <option value="professional">Professional</option>
                <option value="enthusiastic">Enthusiastic</option>
                <option value="concise">Concise</option>
                <option value="executive">Executive</option>
              </select>
            </div>
          </div>

          <textarea
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste key responsibilities or job description…"
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />

          <Button type="submit" loading={loading}>
            <Mail className="h-4 w-4" /> Generate Cover Letter
          </Button>
        </form>
      </Card>

      {result && (
        <Card className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <p className="text-sm font-bold text-slate-900">{result.subject}</p>
            <Button variant="secondary" size="sm" onClick={copyText}>
              <Copy className="h-3.5 w-3.5" /> Copy
            </Button>
          </div>
          <div className="whitespace-pre-line text-sm text-slate-700 leading-relaxed">
            {result.coverLetter}
          </div>
        </Card>
      )}
    </div>
  );
};
