import { useEffect, useState } from 'react';
import { Trash2, Flag } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

export const AdminJobs = () => {
  const { toast } = useToast();
  const [jobs, setJobs] = useState([]);

  const loadJobs = () => {
    api.get('/admin/jobs').then((res) => setJobs(res.data.data.jobs || []));
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const updateJob = async (id, payload) => {
    await api.patch(`/admin/jobs/${id}`, payload);
    toast({ title: 'Job updated', type: 'success' });
    loadJobs();
  };

  const deleteJob = async (id) => {
    await api.delete(`/jobs/${id}`);
    toast({ title: 'Job removed', type: 'info' });
    loadJobs();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Job Moderation</h1>
        <p className="text-sm text-slate-500 mt-1">Audit, flag, or remove platform job postings.</p>
      </div>

      <Card padding="p-0" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Job</th>
                <th className="px-5 py-3.5 font-semibold">Recruiter</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Posted</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <tr key={job._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{job.title}</p>
                    <p className="text-xs text-slate-500">{job.companyName} · {job.applicantsCount} applicants</p>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{job.recruiter?.name}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5">
                      <Badge tone={statusTone(job.status)} className="capitalize">{job.status}</Badge>
                      {job.isFlagged && <Badge tone="danger">Flagged</Badge>}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-500">{formatDate(job.createdAt)}</td>
                  <td className="px-5 py-4 text-right space-x-2">
                    <button
                      onClick={() => updateJob(job._id, { isFlagged: !job.isFlagged })}
                      className={`inline-flex p-1.5 rounded-lg ${job.isFlagged ? 'text-rose-600 bg-rose-50' : 'text-slate-400 hover:text-amber-600'}`}
                      title="Toggle Flag"
                    >
                      <Flag className="h-4 w-4" />
                    </button>
                    <select
                      value={job.status}
                      onChange={(e) => updateJob(job._id, { status: e.target.value })}
                      className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white"
                    >
                      <option value="active">Active</option>
                      <option value="paused">Paused</option>
                      <option value="closed">Closed</option>
                    </select>
                    <button
                      onClick={() => deleteJob(job._id)}
                      className="inline-flex p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
