import { useState } from 'react';
import { TrendingUp } from 'lucide-react';
import api from '../../../api/axios';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { Badge } from '../../../components/common/Badge';
import { useToast } from '../../../hooks/useToast';

export const SkillGapPage = () => {
  const { toast } = useToast();
  const [targetRole, setTargetRole] = useState('Staff Full-Stack Engineer');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/ai/skill-gap', { targetRole, jobDescription });
      setAnalysis(data.data.analysis);
    } catch (err) {
      toast({ title: 'Error', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Skill Gap Analysis</h1>
        <p className="text-sm text-slate-500 mt-1">
          Identify missing skills between your current profile and your target role.
        </p>
      </div>

      <Card>
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Target Role</label>
            <input
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <textarea
            rows={4}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Optional: Paste a target job description for exact skill benchmarking…"
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
          <Button type="submit" loading={loading}>
            <TrendingUp className="h-4 w-4" /> Analyze Skill Gaps
          </Button>
        </form>
      </Card>

      {analysis && (
        <div className="space-y-5 animate-fade-in">
          <Card>
            <p className="text-xs font-semibold uppercase text-slate-500">Role Readiness</p>
            <p className="text-3xl font-extrabold text-brand-600 mt-1">{analysis.readinessScore}%</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {(analysis.matchingSkills || []).map((s) => (
                <Badge key={s} tone="success">{s}</Badge>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">Missing Skills to Prioritize</h2>
            <div className="divide-y divide-slate-100">
              {(analysis.missingCriticalSkills || []).map((item, i) => (
                <div key={i} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.skill}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{item.reason}</p>
                  </div>
                  <Badge tone={item.priority === 'High' ? 'danger' : 'warning'}>{item.priority}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
