import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, Briefcase } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

export const RecruiterJobs = () => {
  const { toast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const loadJobs = () => {
    setLoading(true);
    api
      .get('/jobs/recruiter/mine', { params: { status: statusFilter } })
      .then((res) => setJobs(res.data.data.jobs || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleStatusChange = async (id, status) => {
    await api.put(`/jobs/${id}`, { status });
    toast({ title: `Job marked ${status}`, type: 'success' });
    loadJobs();
  };

  const handleDelete = async (id) => {
    await api.delete(`/jobs/${id}`);
    toast({ title: 'Job deleted', type: 'info' });
    loadJobs();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Jobs</h1>
          <p className="text-sm text-slate-500 mt-1">Create, update, pause, or close your job postings.</p>
        </div>
        <Link to="/recruiter/jobs/new">
          <Button size="sm"><PlusCircle className="h-4 w-4" /> Post New Job</Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'active', 'paused', 'closed', 'expired'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize border transition-colors ${
              statusFilter === st
                ? 'bg-brand-600 text-white border-brand-600'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {!loading && jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No jobs found"
          description="Post your first open role to start receiving AI-ranked applications."
          action={
            <Link to="/recruiter/jobs/new">
              <Button>Post a Job</Button>
            </Link>
          }
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Title</th>
                  <th className="px-5 py-3.5 font-semibold">Applicants</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Expires</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">{job.title}</p>
                      <p className="text-xs text-slate-500">{job.location} · {job.workMode}</p>
                    </td>
                    <td className="px-5 py-4 font-medium text-slate-700">{job.applicantsCount}</td>
                    <td className="px-5 py-4">
                      <Badge tone={statusTone(job.status)} className="capitalize">{job.status}</Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-500">{formatDate(job.expiresAt)}</td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <select
                        value={job.status}
                        onChange={(e) => handleStatusChange(job._id, e.target.value)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white"
                      >
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                        <option value="closed">Closed</option>
                      </select>
                      <Link
                        to={`/recruiter/jobs/${job._id}/edit`}
                        className="inline-flex p-1.5 text-slate-500 hover:text-brand-600"
                        title="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(job._id)}
                        className="inline-flex p-1.5 text-slate-400 hover:text-rose-600"
                        title="Delete"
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
      )}
    </div>
  );
};
