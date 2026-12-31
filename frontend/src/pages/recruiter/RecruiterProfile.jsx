import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import api from '../../api/axios';
import { setUser } from '../../features/auth/authSlice';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useToast } from '../../hooks/useToast';

export const RecruiterProfile = () => {
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    companyName: '',
    companyWebsite: '',
    industry: '',
    companySize: '11-50',
    location: '',
    designation: '',
    aboutCompany: '',
  });

  useEffect(() => {
    api.get('/recruiter/profile').then(({ data }) => {
      const { profile, user } = data.data;
      setForm({
        name: user?.name || '',
        companyName: profile?.companyName || '',
        companyWebsite: profile?.companyWebsite || '',
        industry: profile?.industry || '',
        companySize: profile?.companySize || '11-50',
        location: profile?.location || '',
        designation: profile?.designation || '',
        aboutCompany: profile?.aboutCompany || '',
      });
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/recruiter/profile', form);
      if (data.data.user) dispatch(setUser(data.data.user));
      toast({ title: 'Company profile updated', type: 'success' });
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
          <h1 className="text-2xl font-bold text-slate-900">Company & Recruiter Profile</h1>
          <p className="text-sm text-slate-500 mt-1">Manage how your organization appears to candidates.</p>
        </div>
        <Button type="submit" loading={saving}>Save Changes</Button>
      </div>

      <Card className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Your Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Designation</label>
          <input
            type="text"
            value={form.designation}
            onChange={(e) => setForm({ ...form, designation: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Company Name</label>
          <input
            type="text"
            required
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Industry</label>
          <input
            type="text"
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Company Size</label>
          <select
            value={form.companySize}
            onChange={(e) => setForm({ ...form, companySize: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
          >
            {['1-10', '11-50', '51-200', '201-500', '500+'].map((sz) => (
              <option key={sz} value={sz}>{sz} employees</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Headquarters Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Company Website</label>
          <input
            type="text"
            value={form.companyWebsite}
            onChange={(e) => setForm({ ...form, companyWebsite: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">About Company</label>
          <textarea
            rows={4}
            value={form.aboutCompany}
            onChange={(e) => setForm({ ...form, aboutCompany: e.target.value })}
            className="w-full rounded-xl border border-slate-200 p-3 text-sm"
          />
        </div>
      </Card>
    </form>
  );
};
