import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button, LinkButton } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

export const CandidateApplications = () => {
  const { toast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = () => {
    setLoading(true);
    setError(false);
    api
      .get('/applications/mine')
      .then((res) => setApplications(res.data.data.applications || []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleWithdraw = async (id) => {
    await api.patch(`/applications/${id}/withdraw`);
    toast({ title: 'Application withdrawn', type: 'info' });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hs-page-title">Your applications</h1>
        <p className="text-sm text-slate-500 mt-1">Keep track of each step without the guesswork.</p>
      </div>

      {error ? <EmptyState title="Couldn’t load applications" description="Please try again." action={<Button onClick={load}>Try again</Button>} /> : loading ? <p role="status" className="text-slate-600">Loading your applications…</p> : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="Nothing to track yet."
          description="Once you apply, your progress will appear here."
          action={
            <LinkButton to="/jobs">Find jobs</LinkButton>
          }
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Role</th>
                  <th className="px-5 py-3.5 font-semibold">Company</th>
                  <th className="px-5 py-3.5 font-semibold">AI Match</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Applied</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      <Link to={`/jobs/${app.job?._id}`} className="hover:text-brand-600">
                        {app.job?.title || 'Role unavailable'}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-slate-600">{app.job?.companyName}</td>
                    <td className="px-5 py-4">
                      {app.aiMatchScore != null ? (
                        <Badge tone={app.aiMatchScore >= 75 ? 'success' : 'brand'}>
                          {app.aiMatchScore}%
                        </Badge>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <Badge tone={statusTone(app.status)} className="capitalize">
                        {app.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-slate-500">{formatDate(app.createdAt)}</td>
                    <td className="px-5 py-4 text-right">
                      {app.status !== 'withdrawn' && app.status !== 'rejected' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleWithdraw(app._id)}
                        >
                          Withdraw
                        </Button>
                      )}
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
