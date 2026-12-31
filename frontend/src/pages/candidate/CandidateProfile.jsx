import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Plus, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { setUser } from '../../features/auth/authSlice';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { useToast } from '../../hooks/useToast';

export const CandidateProfile = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    headline: '',
    bio: '',
    phone: '',
    location: '',
    yearsOfExperience: 0,
    preferredWorkMode: 'any',
    skillsText: '',
    desiredRolesText: '',
    portfolioUrl: '',
    linkedinUrl: '',
    githubUrl: '',
    experience: [],
    education: [],
  });

  useEffect(() => {
    api
      .get('/candidate/profile')
      .then(({ data }) => {
        const { profile, user } = data.data;
        setForm({
          name: user?.name || '',
          headline: profile?.headline || '',
          bio: profile?.bio || '',
          phone: profile?.phone || '',
          location: profile?.location || '',
          yearsOfExperience: profile?.yearsOfExperience || 0,
          preferredWorkMode: profile?.preferredWorkMode || 'any',
          skillsText: (profile?.skills || []).join(', '),
          desiredRolesText: (profile?.desiredRoles || []).join(', '),
          portfolioUrl: profile?.portfolioUrl || '',
          linkedinUrl: profile?.linkedinUrl || '',
          githubUrl: profile?.githubUrl || '',
          experience: profile?.experience || [],
          education: profile?.education || [],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        headline: form.headline,
        bio: form.bio,
        phone: form.phone,
        location: form.location,
        yearsOfExperience: Number(form.yearsOfExperience),
        preferredWorkMode: form.preferredWorkMode,
        skills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        desiredRoles: form.desiredRolesText.split(',').map((s) => s.trim()).filter(Boolean),
        portfolioUrl: form.portfolioUrl,
        linkedinUrl: form.linkedinUrl,
        githubUrl: form.githubUrl,
        experience: form.experience,
        education: form.education,
      };
      const { data } = await api.put('/candidate/profile', payload);
      if (data.data.user) dispatch(setUser(data.data.user));
      toast({ title: 'Profile saved', message: 'Your candidate profile is up to date.', type: 'success' });
    } catch (err) {
      toast({ title: 'Save failed', message: err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const addExperience = () => {
    setForm((f) => ({
      ...f,
      experience: [
        ...f.experience,
        { title: '', company: '', startDate: '2023-01', endDate: 'Present', current: true, description: '' },
      ],
    }));
  };

  const addEducation = () => {
    setForm((f) => ({
      ...f,
      education: [
        ...f.education,
        { institution: '', degree: '', fieldOfStudy: '', startYear: '2019', endYear: '2023' },
      ],
    }));
  };

  if (loading) return <Skeleton className="h-96 w-full" />;

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Candidate Profile</h1>
          <p className="text-sm text-slate-500 mt-1">
            Keep your skills and experience current for better AI job recommendations.
          </p>
        </div>
        <Button type="submit" loading={saving}>Save Changes</Button>
      </div>

      <Card className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="San Francisco, CA / Remote"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Professional Headline</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
              placeholder="Full-Stack Engineer | React, Node.js, TypeScript"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Years of Experience</label>
            <input
              type="number"
              min={0}
              max={60}
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Preferred Work Mode</label>
            <select
              value={form.preferredWorkMode}
              onChange={(e) => setForm({ ...form, preferredWorkMode: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
            >
              <option value="any">Any</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">Onsite</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Bio / Summary</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-xl border border-slate-200 p-3 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Skills (comma-separated)
            </label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="React, Node.js, TypeScript, MongoDB, Docker"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </Card>

      {/* Experience */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Work Experience</h2>
          <Button type="button" variant="secondary" size="sm" onClick={addExperience}>
            <Plus className="h-4 w-4" /> Add Role
          </Button>
        </div>
        {form.experience.map((exp, idx) => (
          <div key={idx} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Job Title"
                value={exp.title}
                onChange={(e) => {
                  const next = [...form.experience];
                  next[idx].title = e.target.value;
                  setForm({ ...form, experience: next });
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Company"
                value={exp.company}
                onChange={(e) => {
                  const next = [...form.experience];
                  next[idx].company = e.target.value;
                  setForm({ ...form, experience: next });
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Key achievements & impact"
              value={exp.description}
              onChange={(e) => {
                const next = [...form.experience];
                next[idx].description = e.target.value;
                setForm({ ...form, experience: next });
              }}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm"
            />
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, experience: form.experience.filter((_, i) => i !== idx) })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        ))}
      </Card>

      {/* Education */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Education</h2>
          <Button type="button" variant="secondary" size="sm" onClick={addEducation}>
            <Plus className="h-4 w-4" /> Add Education
          </Button>
        </div>
        {form.education.map((edu, idx) => (
          <div key={idx} className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Institution"
                value={edu.institution}
                onChange={(e) => {
                  const next = [...form.education];
                  next[idx].institution = e.target.value;
                  setForm({ ...form, education: next });
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Degree (e.g. B.Tech)"
                value={edu.degree}
                onChange={(e) => {
                  const next = [...form.education];
                  next[idx].degree = e.target.value;
                  setForm({ ...form, education: next });
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Field of Study"
                value={edu.fieldOfStudy}
                onChange={(e) => {
                  const next = [...form.education];
                  next[idx].fieldOfStudy = e.target.value;
                  setForm({ ...form, education: next });
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setForm({ ...form, education: form.education.filter((_, i) => i !== idx) })
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>
        ))}
      </Card>
    </form>
  );
};
