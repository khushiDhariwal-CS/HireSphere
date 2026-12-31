import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import api from '../../../api/axios';
import { Card } from '../../../components/common/Card';
import { Button } from '../../../components/common/Button';
import { Badge } from '../../../components/common/Badge';
import { useToast } from '../../../hooks/useToast';

export const MockInterviewPage = () => {
  const { toast } = useToast();
  const [role, setRole] = useState('Full-Stack Engineer');
  const [experienceLevel, setExperienceLevel] = useState('mid');
  const [skillsText, setSkillsText] = useState('React, Node.js, System Design');
  const [questions, setQuestions] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loadingQ, setLoadingQ] = useState(false);
  const [evaluating, setEvaluating] = useState(false);

  const generateQuestions = async (e) => {
    e.preventDefault();
    setLoadingQ(true);
    setEvaluation(null);
    setAnswer('');
    try {
      const { data } = await api.post('/ai/mock-interview/questions', {
        role,
        experienceLevel,
        skills: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        count: 5,
      });
      setQuestions(data.data.questions || []);
      setActiveIdx(0);
    } catch (err) {
      toast({ title: 'Failed', message: err.message, type: 'error' });
    } finally {
      setLoadingQ(false);
    }
  };

  const evaluateAnswer = async () => {
    if (!answer.trim()) return;
    setEvaluating(true);
    try {
      const { data } = await api.post('/ai/mock-interview/evaluate', {
        role,
        question: questions[activeIdx].question,
        answer,
      });
      setEvaluation(data.data.evaluation);
    } catch (err) {
      toast({ title: 'Evaluation failed', message: err.message, type: 'error' });
    } finally {
      setEvaluating(false);
    }
  };

  const currentQ = questions[activeIdx];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Mock Interview</h1>
        <p className="text-sm text-slate-500 mt-1">
          Practice role-specific questions and receive instant feedback on clarity and technical depth.
        </p>
      </div>

      <Card>
        <form onSubmit={generateQuestions} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-600 mb-1">Target Role</label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-slate-600 mb-1">Level</label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
            >
              <option value="entry">Entry</option>
              <option value="mid">Mid-Level</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-medium text-slate-600 mb-1">Focus Skills</label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <Button type="submit" loading={loadingQ} className="w-full">
              <MessageSquare className="h-4 w-4" /> Start
            </Button>
          </div>
        </form>
      </Card>

      {currentQ && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-wrap gap-2">
            {questions.map((q, idx) => (
              <button
                key={q.id || idx}
                onClick={() => {
                  setActiveIdx(idx);
                  setAnswer('');
                  setEvaluation(null);
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold border transition-colors ${
                  idx === activeIdx
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Q{idx + 1}: {q.category}
              </button>
            ))}
          </div>

          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge tone="brand">{currentQ.category}</Badge>
              <Badge tone="neutral">{currentQ.difficulty}</Badge>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{currentQ.question}</h2>
            <p className="text-xs text-slate-500">
              What interviewers look for: {currentQ.whatRecruitersLookFor}
            </p>

            <textarea
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your response here using the STAR method where applicable…"
              className="w-full rounded-xl border border-slate-200 p-3.5 text-sm"
            />

            <Button onClick={evaluateAnswer} loading={evaluating} disabled={!answer.trim()}>
              <Send className="h-4 w-4" /> Evaluate Response
            </Button>
          </Card>

          {evaluation && (
            <Card className="space-y-4 border-brand-200">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Overall Score</p>
                  <p className="text-3xl font-extrabold text-brand-600">{evaluation.score}/100</p>
                </div>
                <div className="flex gap-4 text-xs">
                  <span>Clarity: <strong>{evaluation.clarity}%</strong></span>
                  <span>Depth: <strong>{evaluation.technicalDepth}%</strong></span>
                  <span>Relevance: <strong>{evaluation.relevance}%</strong></span>
                </div>
              </div>
              <p className="text-sm text-slate-700">{evaluation.feedback}</p>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs font-semibold text-slate-600 mb-1">Model Answer Structure</p>
                <p className="text-sm text-slate-700">{evaluation.sampleImprovedAnswer}</p>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
