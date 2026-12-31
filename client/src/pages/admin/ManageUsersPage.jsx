import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { userService, departmentService } from '../../services/miscServices';
import { authService } from '../../services/authService';
import { ListSkeleton } from '../../components/Loaders';
import EmptyState from '../../components/EmptyState';
import { UserPlus, X, Search, Users, Shield } from 'lucide-react';

export default function ManageUsersPage() {
  const [citizens, setCitizens] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreateOfficer, setShowCreateOfficer] = useState(false);
  const [officerForm, setOfficerForm] = useState({ name: '', email: '', password: '', phone: '', departmentId: '' });

  const load = () => {
    setLoading(true);
    Promise.all([
      userService.list({ role: 'citizen', search, limit: 100 }),
      userService.list({ role: 'officer', search, limit: 100 }),
      departmentService.list(),
    ])
      .then(([citizensRes, officersRes, deptRes]) => {
        setCitizens(citizensRes.data || []);
        setOfficers(officersRes.data || []);
        setDepartments(deptRes.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleToggleActive = async (id) => {
    try {
      await userService.toggleActive(id);
      toast.success('User status updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleReassign = async (id, departmentId) => {
    try {
      await userService.reassign(id, departmentId);
      toast.success('Officer reassigned');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reassignment failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await userService.remove(id);
      toast.success('User deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleCreateOfficer = async (e) => {
    e.preventDefault();
    try {
      await authService.createOfficer(officerForm);
      toast.success('Officer account created');
      setShowCreateOfficer(false);
      setOfficerForm({ name: '', email: '', password: '', phone: '', departmentId: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create officer');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Manage Users &amp; Officers
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Provision officer accounts, assign departments, and manage citizen accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateOfficer((s) => !s)}
          className={showCreateOfficer ? 'btn-secondary' : 'btn-primary'}
        >
          {showCreateOfficer ? <X className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          <span>{showCreateOfficer ? 'Cancel' : 'New Officer Account'}</span>
        </button>
      </div>

      {showCreateOfficer && (
        <form onSubmit={handleCreateOfficer} className="panel-card grid gap-3 p-6 sm:grid-cols-2">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white sm:col-span-2">
            Provision Officer Account
          </h2>
          <input
            required
            placeholder="Full name"
            value={officerForm.name}
            onChange={(e) => setOfficerForm({ ...officerForm, name: e.target.value })}
            className="form-input"
          />
          <input
            required
            type="email"
            placeholder="Email address"
            value={officerForm.email}
            onChange={(e) => setOfficerForm({ ...officerForm, email: e.target.value })}
            className="form-input"
          />
          <input
            required
            type="password"
            placeholder="Temporary password (min 6 chars)"
            minLength={6}
            value={officerForm.password}
            onChange={(e) => setOfficerForm({ ...officerForm, password: e.target.value })}
            className="form-input"
          />
          <input
            placeholder="Phone (optional)"
            value={officerForm.phone}
            onChange={(e) => setOfficerForm({ ...officerForm, phone: e.target.value })}
            className="form-input"
          />
          <select
            required
            value={officerForm.departmentId}
            onChange={(e) => setOfficerForm({ ...officerForm, departmentId: e.target.value })}
            className="form-input sm:col-span-2"
          >
            <option value="">Assign department...</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
          <button type="submit" className="btn-primary sm:col-span-2">
            Create Officer Account
          </button>
        </form>
      )}

      <div className="panel-card p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search citizens and officers by name or email..."
            className="form-input bg-slate-50 pl-10 py-2 dark:bg-brandDark-800"
          />
        </div>
      </div>

      {loading ? (
        <ListSkeleton />
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-gov-700 dark:text-gov-300" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Citizens</h2>
              <span className="rounded-full border border-gov-200 bg-gov-50 px-2.5 py-0.5 text-xs font-bold text-gov-800 dark:border-gov-700 dark:bg-gov-950/60 dark:text-gov-200">
                {citizens.length}
              </span>
            </div>

            {citizens.length === 0 ? (
              <EmptyState title="No citizens found" description="Try a different search term." />
            ) : (
              <div className="panel-card overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-xs font-bold uppercase tracking-wider text-slate-700 dark:bg-brandDark-800 dark:text-slate-300">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Reputation</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {citizens.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-brandDark-800/60">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{u.name}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                        <td className="px-4 py-3 font-mono font-semibold text-emerald-700">
                          {u.reputationPoints || 0}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${
                              u.isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-red-200 bg-red-50 text-red-700'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(u._id)}
                              className="btn-secondary px-2.5 py-1 text-xs"
                            >
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(u._id)}
                              className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-gov-700 dark:text-gov-300" />
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Officers</h2>
              <span className="rounded-full border border-gov-200 bg-gov-50 px-2.5 py-0.5 text-xs font-bold text-gov-800 dark:border-gov-700 dark:bg-gov-950/60 dark:text-gov-200">
                {officers.length}
              </span>
            </div>

            {officers.length === 0 ? (
              <EmptyState
                title="No officers found"
                description="Provision an officer account and assign them to a department."
                actionLabel="New Officer Account"
                onAction={() => setShowCreateOfficer(true)}
              />
            ) : (
              <div className="panel-card overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-xs font-bold uppercase tracking-wider text-slate-700 dark:bg-brandDark-800 dark:text-slate-300">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {officers.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-brandDark-800/60">
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">{u.name}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                        <td className="px-4 py-3">
                          <select
                            value={u.department?._id || ''}
                            onChange={(e) => handleReassign(u._id, e.target.value)}
                            className="form-input w-auto py-1 text-xs font-medium"
                          >
                            <option value="">Unassigned</option>
                            {departments.map((d) => (
                              <option key={d._id} value={d._id}>{d.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${
                              u.isActive
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-red-200 bg-red-50 text-red-700'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleActive(u._id)}
                              className="btn-secondary px-2.5 py-1 text-xs"
                            >
                              {u.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(u._id)}
                              className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
