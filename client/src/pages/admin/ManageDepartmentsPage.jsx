import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { departmentService } from '../../services/miscServices';
import { CATEGORIES } from '../../utils/constants';
import { Building2, Plus, X, Mail, Phone, Users } from 'lucide-react';

export default function ManageDepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', contactEmail: '', contactPhone: '', categories: [] });

  const load = () => departmentService.list().then((res) => setDepartments(res.data || []));

  useEffect(() => {
    load();
  }, []);

  const toggleCategory = (cat) => {
    setForm((f) => ({
      ...f,
      categories: f.categories.includes(cat) ? f.categories.filter((c) => c !== cat) : [...f.categories, cat],
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await departmentService.create(form);
      toast.success('Department created');
      setShowCreate(false);
      setForm({ name: '', description: '', contactEmail: '', contactPhone: '', categories: [] });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create department');
    }
  };

  const handleToggleActive = async (id) => {
    try {
      await departmentService.toggleActive(id);
      toast.success('Department status updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Manage Departments
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Configure municipal departments, contact lines, and issue routing categories.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((s) => !s)}
          className={showCreate ? 'btn-secondary' : 'btn-primary'}
        >
          {showCreate ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showCreate ? 'Cancel' : 'New Department'}</span>
        </button>
      </div>

      {showCreate && (
        <form onSubmit={handleCreate} className="panel-card p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">Create Department</h2>
          <input
            required
            placeholder="Department name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="form-input"
          />
          <textarea
            placeholder="Department description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={2}
            className="form-input"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="email"
              placeholder="Contact email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="form-input"
            />
            <input
              placeholder="Contact phone"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="form-input"
            />
          </div>
          <div className="space-y-2">
            <span className="form-label">Handled Categories</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const selected = form.categories.includes(c);
                return (
                  <button
                    type="button"
                    key={c}
                    onClick={() => toggleCategory(c)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-navy-50'
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Create Department
          </button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {departments.map((d) => (
          <div key={d._id} className="panel-card flex flex-col justify-between gap-4 p-5">
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gov-50 text-gov-700 dark:bg-brandDark-800 dark:text-gov-300">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">{d.name}</h2>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    d.isActive
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-red-200 bg-red-50 text-red-700'
                  }`}
                >
                  {d.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">
                {d.description || 'No description provided.'}
              </p>

              {(d.contactEmail || d.contactPhone) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  {d.contactEmail && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" /> {d.contactEmail}
                    </span>
                  )}
                  {d.contactPhone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" /> {d.contactPhone}
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {d.categories.map((c) => (
                  <span
                    key={c}
                    className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-brandDark-800 dark:text-slate-200"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-400">
                <Users className="h-3.5 w-3.5" /> {d.officers?.length || 0} officer{d.officers?.length === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={() => handleToggleActive(d._id)}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                {d.isActive ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
