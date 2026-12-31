import { useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { suggestionService } from '../services/miscServices';
import { Lightbulb, Send, CheckCircle2, User } from 'lucide-react';

const CATEGORIES = ['Feature request', 'Bug report', 'General feedback', 'Other'];

export default function SuggestionsPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ category: 'General feedback', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.message.trim()) return;
    setSubmitting(true);
    try {
      await suggestionService.submit(form);
      toast.success('Your suggestion has been submitted to the administration team.');
      setForm({ category: 'General feedback', message: '' });
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit suggestion');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6 text-center dark:border-slate-800 space-y-3">
        <div className="gov-badge">
          <Lightbulb className="h-3.5 w-3.5 text-teal-600" />
          <span>Citizen Improvement &amp; Feedback Portal</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Submit an Idea or Suggestion
        </h1>
        <p className="mx-auto max-w-lg text-sm text-slate-600 dark:text-slate-300">
          Share ideas for new features, platform improvements, or municipal service workflows directly with administrators.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="panel-card p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-brandDark-800">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gov-800 text-white dark:bg-gov-600">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-900 dark:text-white">Submitting as Authenticated User</p>
            <p className="truncate text-slate-600 dark:text-slate-300">
              {user?.name} &middot; {user?.email}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <span className="form-label">Category</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CATEGORIES.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setForm({ ...form, category: c })}
                className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                  form.category === c
                    ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-navy-50 hover:border-navy-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="suggestion-message" className="form-label">Proposal Details *</label>
          <textarea
            id="suggestion-message"
            required
            rows={6}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="e.g. Add SMS alerts when a complaint is resolved, or add a quick filter for sanitation tickets..."
            className="form-input"
          />
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
          <Send className="h-4 w-4" />
          <span>{submitting ? 'Submitting Proposal...' : 'Submit Suggestion'}</span>
        </button>

        {submitted && (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Suggestion recorded. Thank you for helping improve CivicFix.</span>
          </div>
        )}
      </form>
    </div>
  );
}
