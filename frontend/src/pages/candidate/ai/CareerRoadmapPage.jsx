import { useState } from 'react';
import { Compass } from 'lucide-react';
import api from '../../../api/axios';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { Badge } from '../../../components/common/Badge';
import { useToast } from '../../../hooks/useToast';

export const CareerRoadmapPage = () => {
  const { toast } = useToast();
  const [currentRole, setCurrentRole] = useState('Junior Full-Stack Developer');
  const [targetRole, setTargetRole] = useState('Senior Backend Engineer');
  const [timeframeWeeks, setTimeframeWeeks] = useState(12);
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/ai/career-roadmap', {
        currentRole,
        targetRole,
        timeframeWeeks: Number(timeframeWeeks),
      });
      setRoadmap(data.data.roadmap);
    } catch (err) {
      toast({ title: 'Error', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Personalized Career Roadmap</h1>
        <p className="text-sm text-slate-500 mt-1">
          Build a phased learning and project plan tailored to your next career milestone.
        </p>
      </div>

      <Card>
        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-600 mb-1">Current Role</label>
            <input
              type="text"
              value={currentRole}
              onChange={(e) => setCurrentRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-600 mb-1">Target Role</label>
            <input
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Weeks</label>
            <input
              type="number"
              min={4}
              max={52}
              value={timeframeWeeks}
              onChange={(e) => setTimeframeWeeks(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" loading={loading} className="w-full">
              <Compass className="h-4 w-4" /> Build Plan
            </Button>
          </div>
        </form>
      </Card>

      {roadmap && (
        <div className="space-y-4 animate-fade-in">
          <Card>
            <h2 className="text-lg font-bold text-slate-900">{roadmap.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{roadmap.summary}</p>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(roadmap.phases || []).map((p, idx) => (
              <Card key={idx} className="space-y-3">
                <Badge tone="brand">{p.phase}</Badge>
                <h3 className="font-bold text-slate-900 text-sm">{p.focus}</h3>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-slate-700">
                  {(p.milestones || []).map((m, mi) => (
                    <li key={mi}>{m}</li>
                  ))}
                </ul>
                {p.projectIdea && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Capstone: </span>
                    {p.projectIdea}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
