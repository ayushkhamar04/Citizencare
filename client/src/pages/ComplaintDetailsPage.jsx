import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { complaintService } from '../services/complaintService';
import { feedbackService, userService } from '../services/miscServices';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import ComplaintTimeline from '../components/ComplaintTimeline';
import MapView from '../components/MapView';
import { Spinner } from '../components/Loaders';
import { STATUSES } from '../utils/constants';
import {
  MapPin,
  Building2,
  User,
  ThumbsUp,
  ShieldCheck,
  Star,
  Send,
  Camera,
  CheckCircle2,
  Clock,
  MessageSquare,
  UserPlus,
  Tag,
  Hash,
  ArrowLeft,
  X,
  Sparkles,
} from 'lucide-react';

const MAX_REPAIR_PHOTOS = 2;

export default function ComplaintDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [statusUpdate, setStatusUpdate] = useState({ status: '', note: '' });
  const [repairPhotos, setRepairPhotos] = useState([]);
  const [feedback, setFeedback] = useState({ rating: 5, comment: '' });
  const [departmentOfficers, setDepartmentOfficers] = useState([]);
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  const load = () => {
    setLoading(true);
    complaintService
      .getById(id)
      .then((res) => {
        setComplaint(res.data);
        setStatusUpdate({ status: res.data.status, note: '' });
      })
      .catch(() => toast.error('Could not load this complaint'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  useEffect(() => {
    if (user?.role !== 'admin' || !complaint?.department?._id) return;
    userService
      .list({ role: 'officer', limit: 100 })
      .then((res) => {
        const inDept = res.data.filter((o) => String(o.department?._id) === String(complaint.department._id));
        setDepartmentOfficers(inDept);
      })
      .catch(() => {});
  }, [user?.role, complaint?.department?._id]);

  // Create and clean up object URLs for queued repair photo previews
  const repairPreviews = useMemo(
    () => repairPhotos.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [repairPhotos]
  );

  useEffect(() => {
    return () => {
      repairPreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [repairPreviews]);

  if (loading) return <Spinner label="Loading ticket details..." />;
  if (!complaint) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="panel-card p-10 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Complaint Not Found</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            This report may not exist or you may not have permission to view it.
          </p>
          <Link to="/dashboard" className="btn-primary">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const isCitizen = user?.role === 'citizen';
  const isOwner = isCitizen && String(complaint.citizen?._id) === String(user._id);
  const isOfficer = user?.role === 'officer';
  const isAdmin = user?.role === 'admin';

  const existingRepairCount = Math.min(complaint.repairPhotos?.length || 0, MAX_REPAIR_PHOTOS);
  const remainingRepairSlots = Math.max(0, MAX_REPAIR_PHOTOS - existingRepairCount);

  const handleRepairPhotoSelect = (e) => {
    const incoming = Array.from(e.target.files || []);
    if (remainingRepairSlots <= 0) {
      toast.error(`Maximum of ${MAX_REPAIR_PHOTOS} repair proof photos already uploaded.`);
      e.target.value = '';
      return;
    }
    const merged = [...repairPhotos, ...incoming];
    if (merged.length > remainingRepairSlots) {
      toast(`Only ${MAX_REPAIR_PHOTOS} repair proof photos are allowed in total. Extra files were ignored.`);
    }
    setRepairPhotos(merged.slice(0, remainingRepairSlots));
    e.target.value = '';
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setSavingStatus(true);
    try {
      const fd = new FormData();
      fd.append('status', statusUpdate.status);
      fd.append('note', statusUpdate.note);
      repairPhotos.slice(0, remainingRepairSlots).forEach((f) => fd.append('repairPhotos', f));
      const res = await complaintService.updateStatus(id, fd);
      setComplaint(res.data);
      setStatusUpdate({ status: res.data.status, note: '' });
      setRepairPhotos([]);
      toast.success('Status updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const res = await complaintService.addComment(id, comment);
      setComplaint(res.data);
      setComment('');
      toast.success('Note posted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not post note');
    }
  };

  const handleSupport = async () => {
    try {
      const res = await complaintService.support(id);
      setComplaint({ ...complaint, supportCount: res.data.supportCount });
      toast.success('Support vote added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add support');
    }
  };

  const handleVerify = async () => {
    try {
      const res = await complaintService.verify(id);
      setComplaint(res.data);
      toast.success('Repair verified. Thank you for confirming.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not verify repair');
    }
  };

  const handleAssignOfficer = async (e) => {
    e.preventDefault();
    if (!selectedOfficerId) return;
    try {
      const res = await complaintService.assignOfficer(id, selectedOfficerId);
      setComplaint(res.data);
      toast.success('Officer assigned successfully');
      setSelectedOfficerId('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not assign officer');
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      await feedbackService.submit({ complaintId: id, ...feedback });
      toast.success('Service rating submitted. Thank you!');
      setFeedback({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Feedback submission failed');
    }
  };

  const backLink = isAdmin ? '/admin/complaints' : isOfficer ? '/officer' : isCitizen ? '/citizen' : '/dashboard';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <Link
        to={backLink}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gov-700 hover:underline dark:text-gov-300"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Queue
      </Link>

      <div className="panel-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-gov-800 dark:bg-brandDark-800 dark:text-gov-200">
              <Hash className="h-3.5 w-3.5" />
              {complaint.trackingId}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Tag className="h-3.5 w-3.5 text-gov-600 dark:text-gov-400" />
              {complaint.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} />
          </div>
        </div>

        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
          {complaint.title}
        </h1>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4 text-slate-400" />
            Reported by <strong className="text-slate-900 dark:text-white">{complaint.citizen?.name || 'Citizen'}</strong>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-slate-400" />
            Dept: <strong className="text-slate-900 dark:text-white">{complaint.department?.name || 'Unassigned'}</strong>
          </span>

          {complaint.assignedOfficer?.name && (
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-gov-600 dark:text-gov-400" />
              Officer: <strong className="text-slate-900 dark:text-white">{complaint.assignedOfficer.name}</strong>
            </span>
          )}

          {complaint.location?.address && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-teal-600" />
              {complaint.location.address}
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="panel-card p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Issue Description &amp; Evidence
            </h2>
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line">
              {complaint.description}
            </p>

            {complaint.images?.length > 0 && (
              <div className="pt-2 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Reported Photo Evidence ({complaint.images.length})
                </p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {complaint.images.map((img, i) => (
                    <a
                      key={i}
                      href={img.url}
                      target="_blank"
                      rel="noreferrer"
                      className="aspect-video overflow-hidden rounded-xl border border-slate-200 bg-slate-100 hover:opacity-95 dark:border-slate-700 dark:bg-brandDark-800"
                    >
                      <img src={img.url} alt={`Evidence ${i + 1}`} className="h-full w-full object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {complaint.repairPhotos?.length > 0 && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-emerald-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  Completed Repair Proof Photos
                </h2>
                <span className="rounded-full border border-emerald-300 bg-white px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  {existingRepairCount} / {MAX_REPAIR_PHOTOS} Photos
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {complaint.repairPhotos.slice(0, MAX_REPAIR_PHOTOS).map((img, i) => (
                  <a
                    key={i}
                    href={img.url}
                    target="_blank"
                    rel="noreferrer"
                    className="relative aspect-video overflow-hidden rounded-xl border border-emerald-200 bg-white"
                  >
                    <img src={img.url} alt={`Repair proof ${i + 1}`} className="h-full w-full object-cover" />
                    <span className="absolute top-2 left-2 rounded-md bg-emerald-700/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                      Proof #{i + 1}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="panel-card p-6 space-y-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-900">
              <MapPin className="h-5 w-5 text-teal-600" /> Incident Coordinates
            </h2>
            <div className="h-72 w-full">
              <MapView points={[complaint]} zoom={15} linkToDetails={false} />
            </div>
          </div>

          <div className="panel-card p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Status &amp; SLA Timeline
            </h2>
            <ComplaintTimeline timeline={complaint.timeline} />
          </div>

          <div className="panel-card p-6 space-y-4">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              <MessageSquare className="h-5 w-5 text-gov-700 dark:text-gov-300" /> Department Updates &amp; Notes
            </h2>

            <ul className="space-y-3">
              {complaint.officerComments?.map((c, i) => (
                <li
                  key={i}
                  className={`rounded-xl border p-4 text-sm ${
                    c.author?.role === 'admin'
                      ? 'border-navy-200 bg-navy-50/70'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  {c.author?.role === 'admin' && (
                    <span className="mb-2 inline-block rounded-md bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Admin Directive
                    </span>
                  )}
                  <p className="leading-relaxed text-slate-800 dark:text-slate-200">{c.text}</p>
                  <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {c.author?.name} ({c.author?.role}) &middot; {new Date(c.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}

              {(!complaint.officerComments || complaint.officerComments.length === 0) && (
                <p className="text-sm text-slate-500 dark:text-slate-400">No notes posted yet.</p>
              )}
            </ul>

            {(isOfficer || isAdmin) && (
              <form onSubmit={handleComment} className="flex gap-2 pt-2">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={isAdmin ? 'Post an administrative directive...' : 'Post a progress update for the citizen...'}
                  className="form-input flex-1"
                />
                <button type="submit" className="btn-primary shrink-0 px-4">
                  <span>Post</span>
                  <Send className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-5">
          {(complaint.aiSummary || complaint.aiSuggestedCategory) && (
            <div className="rounded-xl border border-navy-200 bg-navy-50/60 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-1.5 font-display text-sm font-bold text-navy-900">
                  <Sparkles className="h-4 w-4 text-teal-600" /> AI Problem Assessment
                </h3>
                {typeof complaint.aiConfidence === 'number' && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {Math.round(complaint.aiConfidence * 100)}% match
                  </span>
                )}
              </div>

              {complaint.aiSummary && (
                <p className="text-xs leading-relaxed text-navy-900 font-medium">
                  {complaint.aiSummary}
                </p>
              )}

              <div className="flex flex-wrap gap-2 text-[11px]">
                {complaint.aiSuggestedCategory && (
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-semibold text-navy-800">
                    Category: {complaint.aiSuggestedCategory}
                  </span>
                )}
                {complaint.aiSuggestedPriority && (
                  <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-semibold text-navy-800">
                    Priority: {complaint.aiSuggestedPriority}
                  </span>
                )}
              </div>

              {complaint.aiReasoning && (
                <p className="text-[11px] leading-relaxed text-slate-600 border-t border-navy-100 pt-2">
                  {complaint.aiReasoning}
                </p>
              )}
            </div>
          )}

          {isCitizen && complaint.status !== 'Resolved' && (
            <div className="panel-card p-5 space-y-3">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <ThumbsUp className="h-4 w-4 text-gov-700 dark:text-gov-300" /> Support This Report
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Affected by this same issue? Add your support vote to help prioritize municipal response.
              </p>
              <button type="button" onClick={handleSupport} className="btn-secondary w-full">
                <ThumbsUp className="h-4 w-4 text-gov-700 dark:text-gov-300" />
                <span>Add Support ({complaint.supportCount || 0})</span>
              </button>
            </div>
          )}

          {isOwner && complaint.status === 'Resolved' && !complaint.citizenVerified && (
            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-5 shadow-sm space-y-3">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-emerald-900">
                <ShieldCheck className="h-5 w-5 text-emerald-600" /> Verify Repair Work
              </h3>
              <p className="text-xs leading-relaxed text-emerald-800">
                The department marked this ticket as resolved. Review the repair proof photos and confirm completion.
              </p>
              <button
                type="button"
                onClick={handleVerify}
                className="btn-resolve w-full"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Confirm &amp; Verify Repair</span>
              </button>
            </div>
          )}

          {isOwner && complaint.citizenVerified && (
            <div className="panel-card p-5 space-y-4">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-navy-900">
                <Star className="h-4 w-4 text-amber-500 fill-amber-500" /> Rate Department Service
              </h3>
              <form onSubmit={handleFeedback} className="space-y-3">
                <div className="flex justify-center gap-1.5 py-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setFeedback({ ...feedback, rating: n })}
                      className="p-1 transition-transform hover:scale-110"
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star
                        className={`h-7 w-7 ${
                          n <= feedback.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  value={feedback.comment}
                  onChange={(e) => setFeedback({ ...feedback, comment: e.target.value })}
                  placeholder="Share feedback on response speed or quality..."
                  rows={3}
                  className="form-input text-xs"
                />
                <button type="submit" className="btn-primary w-full py-2.5 text-xs">
                  Submit Service Rating
                </button>
              </form>
            </div>
          )}

          {isAdmin && complaint.department && (
            <div className="panel-card p-5 space-y-3">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <UserPlus className="h-4 w-4 text-gov-700 dark:text-gov-300" /> Assign Officer
              </h3>
              <form onSubmit={handleAssignOfficer} className="space-y-3">
                <select
                  value={selectedOfficerId}
                  onChange={(e) => setSelectedOfficerId(e.target.value)}
                  className="form-input text-xs font-medium"
                >
                  <option value="">Select department officer...</option>
                  {departmentOfficers.map((o) => (
                    <option key={o._id} value={o._id}>
                      {o.name}
                    </option>
                  ))}
                </select>
                <button type="submit" disabled={!selectedOfficerId} className="btn-primary w-full py-2.5 text-xs">
                  Assign Officer
                </button>
              </form>
            </div>
          )}

          {(isOfficer || isAdmin) && (
            <form onSubmit={handleStatusUpdate} className="panel-card p-5 space-y-4">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900 dark:text-white">
                <Clock className="h-4 w-4 text-gov-700 dark:text-gov-300" /> Update Ticket Status
              </h3>

              <div className="space-y-1.5">
                <label htmlFor="target-status" className="form-label">Target Status</label>
                <select
                  id="target-status"
                  value={statusUpdate.status}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
                  className="form-input text-xs font-semibold"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="stage-note" className="form-label">Status Note</label>
                <textarea
                  id="stage-note"
                  value={statusUpdate.note}
                  onChange={(e) => setStatusUpdate({ ...statusUpdate, note: e.target.value })}
                  placeholder="e.g. Repair crew dispatched on-site..."
                  rows={3}
                  className="form-input text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="form-label flex items-center gap-1">
                    <Camera className="h-3.5 w-3.5" /> Repair Proof Photos
                  </span>
                  <span
                    className={`text-[11px] font-bold ${
                      remainingRepairSlots === 0
                        ? 'text-emerald-700'
                        : 'text-teal-700'
                    }`}
                  >
                    {existingRepairCount + repairPhotos.length} / {MAX_REPAIR_PHOTOS} Max
                  </span>
                </div>

                {remainingRepairSlots > 0 ? (
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleRepairPhotoSelect}
                    className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border file:border-slate-300 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-800 hover:file:bg-slate-200 dark:file:border-slate-700 dark:file:bg-brandDark-800 dark:file:text-slate-100"
                  />
                ) : (
                  <p className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-brandDark-800 dark:text-slate-300">
                    Maximum of {MAX_REPAIR_PHOTOS} proof photos have already been uploaded for this ticket.
                  </p>
                )}

                {repairPreviews.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {repairPreviews.map((item, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-video overflow-hidden rounded-lg border border-slate-200 dark:border-slate-700"
                      >
                        <img src={item.url} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
                        <span className="absolute top-1 left-1 rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          #{existingRepairCount + idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setRepairPhotos((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-navy-900/85 text-white hover:bg-red-600 transition-colors"
                          aria-label="Remove preview"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button type="submit" disabled={savingStatus} className="btn-primary w-full py-2.5 text-xs">
                {savingStatus ? 'Saving Update...' : 'Save & Broadcast Update'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
