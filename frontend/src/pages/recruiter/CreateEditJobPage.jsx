import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useToast } from '../../hooks/useToast';

export const CreateEditJobPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    skillsText: 'React, Node.js, TypeScript',
    requirementsText: '',
    location: 'Remote',
    workMode: 'remote',
    employmentType: 'full-time',
    experienceLevel: 'mid',
    minYearsExperience: 2,
    salaryMin: 90000,
    salaryMax: 130000,
    department: 'Engineering',
  });

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/jobs/${id}`).then(({ data }) => {
      const j = data.data.job;
      setForm({
        title: j.title || '',
        description: j.description || '',
        skillsText: (j.skillsRequired || []).join(', '),
        requirementsText: (j.requirements || []).join('\n'),
        location: j.location || '',
        workMode: j.workMode || 'hybrid',
        employmentType: j.employmentType || 'full-time',
        experienceLevel: j.experienceLevel || 'mid',
        minYearsExperience: j.minYearsExperience || 0,
        salaryMin: j.salaryRange?.min || 0,
        salaryMax: j.salaryRange?.max || 0,
        department: j.department || 'Engineering',
      });
    });
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        skillsRequired: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        requirements: form.requirementsText.split('\n').map((s) => s.trim()).filter(Boolean),
        location: form.location,
        workMode: form.workMode,
        employmentType: form.employmentType,
        experienceLevel: form.experienceLevel,
        minYearsExperience: Number(form.minYearsExperience),
        salaryRange: {
          min: Number(form.salaryMin),
          max: Number(form.salaryMax),
          currency: 'USD',
        },
        department: form.department,
      };

      if (isEdit) {
        await api.put(`/jobs/${id}`, payload);
        toast({ title: 'Job updated', type: 'success' });
      } else {
        await api.post('/jobs', payload);
        toast({ title: 'Job published!', type: 'success' });
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      toast({ title: 'Error', message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? 'Edit Job Posting' : 'Post a New Job'}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Provide clear requirements to improve AI candidate matching accuracy.
          </p>
        </div>
        <Button type="submit" loading={saving}>
          {isEdit ? 'Save Changes' : 'Publish Job'}
        </Button>
      </div>

      <Card className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Job Title</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Senior Full-Stack Engineer"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Work Mode</label>
            <select
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
            >
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Experience Level</label>
            <select
              value={form.experienceLevel}
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
            >
              <option value="entry">Entry</option>
              <option value="mid">Mid-Level</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Min Salary (USD)</label>
            <input
              type="number"
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Max Salary (USD)</label>
            <input
              type="number"
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Min Years Exp</label>
            <input
              type="number"
              min={0}
              value={form.minYearsExperience}
              onChange={(e) => setForm({ ...form, minYearsExperience: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Required Skills (comma-separated)
          </label>
          <input
            type="text"
            required
            value={form.skillsText}
            onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Job Description</label>
          <textarea
            rows={5}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Key Requirements (one per line)
          </label>
          <textarea
            rows={3}
            value={form.requirementsText}
            onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
        </div>
      </Card>
    </form>
  );
};
