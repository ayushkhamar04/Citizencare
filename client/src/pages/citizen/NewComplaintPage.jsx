import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { complaintService } from '../../services/complaintService';
import ImageUpload from '../../components/ImageUpload';
import MapView from '../../components/MapView';
import { CATEGORIES } from '../../utils/constants';
import {
  Sparkles,
  MapPin,
  Navigation,
  FileText,
  CheckCircle2,
  ShieldCheck,
  Check,
  Loader2,
  Building2,
} from 'lucide-react';

export default function NewComplaintPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '', priority: 'Medium', address: '' });
  const [files, setFiles] = useState([]);
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);

  const handleAnalyzeWithAI = async () => {
    if (files.length === 0 && !form.title.trim() && !form.description.trim()) {
      toast.error('Upload a photo or describe the problem first so AI can analyze it.');
      return;
    }

    setAnalyzing(true);
    try {
      const fd = new FormData();
      if (files[0]) fd.append('image', files[0]);
      if (form.title.trim()) fd.append('title', form.title.trim());
      if (form.description.trim()) fd.append('description', form.description.trim());

      const res = await complaintService.analyze(fd);
      const analysis = res.data;
      setAiAnalysis(analysis);

      // Auto-fill only blank fields so existing user input is never lost.
      setForm((prev) => ({
        ...prev,
        title: prev.title.trim() ? prev.title : analysis.suggestedTitle || prev.title,
        description: prev.description.trim()
          ? prev.description
          : analysis.suggestedDescription || prev.description,
        category: prev.category || analysis.category || '',
        priority: analysis.suggestedPriority || prev.priority,
      }));

      toast.success(`AI identified: ${analysis.category} (${Math.round((analysis.confidence || 0) * 100)}% confidence)`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not analyze this issue with AI right now.');
    } finally {
      setAnalyzing(false);
    }
  };

  const applyAllAiSuggestions = () => {
    if (!aiAnalysis) return;
    setForm((prev) => ({
      ...prev,
      title: aiAnalysis.suggestedTitle || prev.title,
      description: aiAnalysis.suggestedDescription || prev.description,
      category: aiAnalysis.category || prev.category,
      priority: aiAnalysis.suggestedPriority || prev.priority,
    }));
    toast.success('AI suggestions applied to the form.');
  };

  const handleDetectGPS = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      setLocating(false);
      setCoords((prev) => prev || { lat: 23.0225, lng: 72.5714 });
      toast.error('Geolocation is not supported — click on the map to pin the location.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        toast.success('GPS location detected');
      },
      () => {
        setLocating(false);
        setCoords((prev) => prev || { lat: 23.0225, lng: 72.5714 });
        toast.error('Could not detect GPS automatically. Click on the map to set the pin.');
      }
    );
  };

  useEffect(() => {
    handleDetectGPS();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!coords) {
      toast.error('Please place a location pin on the map.');
      return;
    }
    if (!form.category && files.length === 0) {
      toast.error('Please select a category or upload a photo for AI categorization.');
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v) fd.append(k, v);
      });
      fd.append('latitude', coords.lat);
      fd.append('longitude', coords.lng);
      files.forEach((f) => fd.append('images', f));

      const res = await complaintService.create(fd);

      if (res.possibleDuplicates?.length > 0) {
        toast(`Notice: ${res.possibleDuplicates.length} similar report(s) exist nearby.`, {
          duration: 5000,
        });
      }
      toast.success(`Report submitted. Tracking ID: ${res.data.trackingId}`);
      navigate(`/complaints/${res.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const step1Done = files.length > 0;
  const step2Done = Boolean(coords);
  const step3Done = Boolean(form.title.trim() && form.description.trim() && (form.category || files.length > 0));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-8">
      <div className="border-b border-slate-200 pb-6 dark:border-slate-800 space-y-2">
        <div className="gov-badge">
          <ShieldCheck className="h-3.5 w-3.5 text-gov-700 dark:text-gov-300" />
          <span>Official Municipal Issue Filing Portal</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          File a Municipal Incident Report
        </h1>
        <p className="max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Attach clear photo evidence, confirm the exact map pin, and submit incident details for automated dispatch to the responsible city department.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          { num: 1, label: 'Photo Evidence', done: step1Done },
          { num: 2, label: 'Pin Location', done: step2Done },
          { num: 3, label: 'Report Details', done: step3Done },
        ].map((step) => (
          <div
            key={step.num}
            className="flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-brandDark-900"
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                step.done
                  ? 'bg-emerald-600 text-white'
                  : 'bg-navy-900 text-white'
              }`}
            >
              {step.done ? <Check className="h-4 w-4" /> : step.num}
            </div>
            <span className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              {step.label}
            </span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="panel-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <FileText className="h-4 w-4 text-gov-700 dark:text-gov-300" />
              Step 1: Photo Evidence &amp; AI Classification
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Recommended &middot; Max 5 photos</span>
          </div>

          <ImageUpload files={files} onChange={setFiles} max={5} />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-3.5 text-xs">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-white">
                <Sparkles className="h-4 w-4 text-teal-300" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-navy-900">
                  AI Problem Understanding (Gemini)
                </p>
                <p className="mt-0.5 text-slate-700">
                  Upload a photo and/or describe the issue below, then let AI detect the category, urgency, department, and draft the report for you.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAnalyzeWithAI}
              disabled={analyzing || (files.length === 0 && !form.title.trim() && !form.description.trim())}
              className="btn-primary py-2 px-4 text-xs shrink-0"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Analyze with AI</span>
                </>
              )}
            </button>
          </div>

          {aiAnalysis && (
            <div className="rounded-xl border border-navy-200 bg-navy-50/60 p-4 space-y-3 text-xs animate-slide-up">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-300">
                    <Sparkles className="h-3 w-3" /> AI Understanding
                  </span>
                  <span className="font-semibold text-emerald-700">
                    {Math.round((aiAnalysis.confidence || 0) * 100)}% confident
                  </span>
                </div>
                <button
                  type="button"
                  onClick={applyAllAiSuggestions}
                  className="font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900"
                >
                  Apply all suggestions
                </button>
              </div>

              {aiAnalysis.summary && (
                <p className="text-sm font-medium text-navy-900 leading-relaxed">
                  {aiAnalysis.summary}
                </p>
              )}

              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Category</p>
                  <p className="mt-0.5 font-semibold text-navy-900">{aiAnalysis.category}</p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Recommended Priority</p>
                  <p className="mt-0.5 font-semibold text-navy-900">{aiAnalysis.suggestedPriority}</p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                  <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <Building2 className="h-3 w-3 text-teal-600" /> Department
                  </p>
                  <p className="mt-0.5 font-semibold text-navy-900 truncate">{aiAnalysis.department}</p>
                </div>
              </div>

              {aiAnalysis.reasoning && (
                <p className="text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Why:</strong> {aiAnalysis.reasoning}
                </p>
              )}
            </div>
          )}
        </section>

        <section className="panel-card p-6 space-y-4">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 pb-3 sm:flex-row sm:items-center dark:border-slate-800">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
              <MapPin className="h-4 w-4 text-gov-700 dark:text-gov-300" />
              Step 2: Incident Map Location
            </h2>

            <button
              type="button"
              onClick={handleDetectGPS}
              className="btn-secondary py-1.5 px-3 text-xs self-start sm:self-auto"
            >
              <Navigation className="h-3.5 w-3.5 text-gov-700 dark:text-gov-300" />
              <span>{locating ? 'Detecting GPS...' : 'Auto-Detect Location'}</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="complaint-address" className="form-label">
              Street Address / Landmark (Optional)
            </label>
            <input
              id="complaint-address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="e.g. Near Central Park Gate 2, MG Road"
              className="form-input"
            />
          </div>

          <div className="relative h-72 w-full overflow-hidden rounded-xl">
            <MapView
              interactive
              selectedLocation={coords}
              onSelectLocation={(loc) => setCoords(loc)}
              center={coords ? [coords.lat, coords.lng] : [23.0225, 72.5714]}
              zoom={15}
              linkToDetails={false}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-gov-700 dark:text-gov-300" />
              Click anywhere on the map to adjust the incident pin.
            </span>
            {coords && (
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
              </span>
            )}
          </div>
        </section>

        <section className="panel-card p-6 space-y-5">
          <h2 className="flex items-center gap-2 border-b border-slate-100 pb-3 font-display text-base font-bold text-slate-900 dark:border-slate-800 dark:text-white">
            <CheckCircle2 className="h-4 w-4 text-gov-700 dark:text-gov-300" />
            Step 3: Incident Details &amp; Category
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="complaint-title" className="form-label">Complaint Title *</label>
            <input
              id="complaint-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Deep pothole causing vehicle hazard on MG Road"
              className="form-input font-medium"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="complaint-description" className="form-label">Detailed Description *</label>
              <button
                type="button"
                onClick={handleAnalyzeWithAI}
                disabled={analyzing || (files.length === 0 && !form.title.trim() && !form.description.trim())}
                className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 disabled:opacity-40"
              >
                {analyzing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                <span>{analyzing ? 'Analyzing...' : 'Understand with AI'}</span>
              </button>
            </div>
            <textarea
              id="complaint-description"
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the issue, safety hazard, and how long it has been present..."
              className="form-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="complaint-category" className="form-label">
                Category {files.length > 0 ? '(Optional with photo)' : '*'}
              </label>
              <select
                id="complaint-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="form-input font-medium"
              >
                <option value="">
                  {files.length > 0 ? 'Auto-detect with AI from Photo #1' : 'Select a category...'}
                </option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="form-label">Priority Level</span>
              <div className="grid grid-cols-4 gap-1.5">
                {['Low', 'Medium', 'High', 'Critical'].map((p) => (
                  <button
                    type="button"
                    key={p}
                    onClick={() => setForm({ ...form, priority: p })}
                    className={`rounded-lg border py-2.5 text-xs font-semibold transition-all ${
                      form.priority === p
                        ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-navy-50 hover:border-navy-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-base">
          <ShieldCheck className="h-5 w-5" />
          <span>{submitting ? 'Submitting Report...' : 'Submit Ticket & Generate Tracking ID'}</span>
        </button>
      </form>
    </div>
  );
}
