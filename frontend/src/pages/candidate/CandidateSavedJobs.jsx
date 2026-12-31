import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { formatSalary } from '../../utils/formatters';

export const CandidateSavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .get('/candidate/saved-jobs')
      .then((res) => setSavedJobs(res.data.data.savedJobs || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const removeSaved = async (jobId) => {
    await api.post(`/candidate/saved-jobs/${jobId}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Saved Jobs</h1>
        <p className="text-sm text-slate-500 mt-1">Roles you bookmarked to revisit or apply later.</p>
      </div>

      {!loading && savedJobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs"
          description="Bookmark roles while browsing to compare them side by side."
          action={
            <Link to="/jobs">
              <Button>Browse Jobs</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedJobs.map(({ _id, job }) => (
            <Card key={_id} className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-brand-600">{job.companyName}</span>
                <Link to={`/jobs/${job._id}`} className="block mt-1 font-bold text-slate-900 hover:text-brand-600">
                  {job.title}
                </Link>
                <p className="mt-1 text-xs text-slate-500 inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {job.location} · {formatSalary(job.salaryRange)}
                </p>
                <div className="mt-3">
                  <Badge tone="brand">{job.workMode}</Badge>
                </div>
              </div>
              <button
                onClick={() => removeSaved(job._id)}
                className="p-2 text-slate-400 hover:text-rose-600"
                title="Remove"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
