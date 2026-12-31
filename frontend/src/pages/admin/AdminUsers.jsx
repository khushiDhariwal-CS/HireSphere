import { useEffect, useState } from 'react';
import { Search, ShieldOff, ShieldCheck, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { Card } from '../../components/common/Card';
import { Badge, statusTone } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useToast } from '../../hooks/useToast';
import { formatDate } from '../../utils/formatters';

export const AdminUsers = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('all');
  const [search, setSearch] = useState('');

  const loadUsers = () => {
    api
      .get('/admin/users', { params: { role, search } })
      .then((res) => setUsers(res.data.data.users || []));
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  const toggleSuspend = async (u) => {
    await api.patch(`/admin/users/${u._id}/suspend`, {
      isSuspended: !u.isSuspended,
      suspensionReason: !u.isSuspended ? 'Policy review by administrator' : '',
    });
    toast({
      title: !u.isSuspended ? 'Account suspended' : 'Account reinstated',
      type: 'info',
    });
    loadUsers();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/users/${id}`);
    toast({ title: 'User removed', type: 'info' });
    loadUsers();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">User Management</h1>
        <p className="text-sm text-slate-500 mt-1">Manage candidates, recruiters, and account status.</p>
      </div>

      <Card padding="p-4" className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadUsers()}
            placeholder="Search by name or email…"
            className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2 text-sm"
          />
        </div>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm bg-white"
        >
          <option value="all">All Roles</option>
          <option value="candidate">Candidates</option>
          <option value="recruiter">Recruiters</option>
          <option value="admin">Admins</option>
        </select>
        <Button size="sm" onClick={loadUsers}>Search</Button>
      </Card>

      <Card padding="p-0" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5 font-semibold">User</th>
                <th className="px-5 py-3.5 font-semibold">Role</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 font-semibold">Joined</th>
                <th className="px-5 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone="brand" className="capitalize">{u.role}</Badge>
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={u.isSuspended ? statusTone('suspended') : 'success'}>
                      {u.isSuspended ? 'Suspended' : 'Active'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-slate-500">{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-4 text-right space-x-2">
                    {u.role !== 'admin' && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => toggleSuspend(u)}
                        >
                          {u.isSuspended ? (
                            <><ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Reinstate</>
                          ) : (
                            <><ShieldOff className="h-3.5 w-3.5 text-amber-600" /> Suspend</>
                          )}
                        </Button>
                        <button
                          onClick={() => handleDelete(u._id)}
                          className="inline-flex p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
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
