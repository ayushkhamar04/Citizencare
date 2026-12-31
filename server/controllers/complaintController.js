const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const SupportVote = require('../models/SupportVote');
const generateTrackingId = require('../utils/generateTrackingId');
const { resolveDepartmentForCategory } = require('../utils/departmentRouter');
const { findNearbyDuplicates } = require('../utils/duplicateDetector');
const { analyzeCitizenComplaint, getActiveProvider } = require('../services/aiService');
const { notifyUser, notifyAllAdmins } = require('../utils/notify');
const { sendEmail, templates } = require('../services/emailService');
const { emitToDepartment, emitToPublicDashboard } = require('../services/socketService');
const { COMPLAINT_STATUS, TIMELINE_STAGES } = require('../config/constants');

const CONFIDENCE_THRESHOLD = Number(process.env.AI_CONFIDENCE_THRESHOLD) || 0.6;


const analyzeComplaint = asyncHandler(async (req, res) => {
  const { title = '', description = '' } = req.body || {};
  const file = req.file;

  if (!file && !title.trim() && !description.trim()) {
    res.status(400);
    throw new Error('Please upload a photo or describe the issue before running AI analysis');
  }

  if (!getActiveProvider()) {
    res.status(503);
    throw new Error('AI analysis service is not configured');
  }

  const analysis = await analyzeCitizenComplaint({
    imageBuffer: file?.buffer,
    mimeType: file?.mimetype,
    title,
    description,
  });

  if (!analysis.isAiGenerated) {
    res.status(502);
    throw new Error('AI could not analyze this issue right now. Please try again or fill in details manually.');
  }

  res.json({
    success: true,
    data: analysis,
  });
});

const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, latitude, longitude, address, priority } = req.body;

  if (!latitude || !longitude) {
    res.status(400);
    throw new Error('Location (latitude, longitude) is required');
  }

  const images = (req.files || []).map((f) => ({ url: f.path, publicId: f.filename }));

  let finalCategory = category;
  let finalPriority = priority || '';
  let aiSuggestedCategory;
  let aiConfidence;
  let aiSuggestedPriority;
  let aiSummary = '';
  let aiReasoning = '';
  let categorySource = 'manual';

  if (getActiveProvider() && (images.length > 0 || title?.trim() || description?.trim())) {
    const aiResult = await analyzeCitizenComplaint({
      imageUrl: images[0]?.url,
      title: title || '',
      description: description || '',
    });

    if (aiResult.isAiGenerated) {
      aiSuggestedCategory = aiResult.category;
      aiConfidence = aiResult.confidence;
      aiSuggestedPriority = aiResult.suggestedPriority;
      aiSummary = aiResult.summary || '';
      aiReasoning = aiResult.reasoning || '';

      if (!finalCategory) {
        if (aiResult.confidence >= CONFIDENCE_THRESHOLD) {
          finalCategory = aiResult.category;
          categorySource = 'ai';
        } else {
          finalCategory = 'Other';
        }
      }

      if (!finalPriority && aiResult.suggestedPriority) {
        finalPriority = aiResult.suggestedPriority;
      }
    }
  }

  if (!finalCategory) {
    res.status(400);
    throw new Error('Category is required (or upload an image / describe the issue for AI categorization)');
  }

  const department = await resolveDepartmentForCategory(finalCategory);
  const trackingId = await generateTrackingId();
  const coordinates = [parseFloat(longitude), parseFloat(latitude)];

  const complaint = await Complaint.create({
    trackingId,
    citizen: req.user._id,
    title,
    description,
    category: finalCategory,
    aiSuggestedCategory,
    aiConfidence,
    aiSuggestedPriority,
    aiSummary,
    aiReasoning,
    categorySource,
    priority: finalPriority || 'Medium',
    department: department?._id,
    images,
    location: { type: 'Point', coordinates, address: address || '' },
    status: department ? COMPLAINT_STATUS.ASSIGNED : COMPLAINT_STATUS.PENDING,
    timeline: [
      { stage: TIMELINE_STAGES[0], note: 'Complaint submitted by citizen' },
      ...(department ? [{ stage: TIMELINE_STAGES[1], note: `Routed to ${department.name}` }] : []),
    ],
  });

  if (department) {
    department.stats.totalComplaints += 1;
    await department.save();
    emitToDepartment(department._id, 'new-complaint', complaint);
  }

  emitToPublicDashboard('complaint-created', {
    id: complaint._id,
    category: complaint.category,
    status: complaint.status,
    location: complaint.location,
  });

  await notifyUser({
    userId: req.user._id,
    complaintId: complaint._id,
    type: 'complaint_submitted',
    title: 'Complaint submitted',
    message: `Your complaint ${trackingId} has been received.`,
  });
  sendEmail({ to: req.user.email, ...templates.complaintSubmitted(complaint) });

  
  if (['High', 'Critical'].includes(complaint.priority)) {
    await notifyAllAdmins({
      complaintId: complaint._id,
      type: 'complaint_submitted',
      title: `${complaint.priority} priority complaint submitted`,
      message: `${trackingId}: ${complaint.title} (${complaint.category})`,
    });
  }

 
  const duplicates = await findNearbyDuplicates({
    category: finalCategory,
    coordinates,
    excludeId: complaint._id,
  });

  if (duplicates.length > 0) {
    sendEmail({ to: req.user.email, ...templates.duplicateDetected(complaint, duplicates[0].trackingId) });
  }

  res.status(201).json({
    success: true,
    data: complaint,
    possibleDuplicates: duplicates,
  });
});


const getComplaints = asyncHandler(async (req, res) => {
  const { status, category, search, page = 1, limit = 10, department } = req.query;
  const query = {};

  if (req.user.role === 'citizen') query.citizen = req.user._id;
  if (req.user.role === 'officer') query.department = req.user.department;
  if (req.user.role === 'admin' && department) query.department = department;

  if (status) query.status = status;
  if (category) query.category = category;
  if (search) {
    const escapedSearch = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { title: { $regex: escapedSearch, $options: 'i' } },
      { trackingId: { $regex: escapedSearch, $options: 'i' } },
      { description: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [complaints, total] = await Promise.all([
    Complaint.find(query)
      .populate('citizen', 'name email')
      .populate('department', 'name')
      .populate('assignedOfficer', 'name')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Complaint.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: complaints,
    pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
  });
});


const getComplaintById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const isObjectId = id.match(/^[0-9a-fA-F]{24}$/);

  const complaint = await Complaint.findOne(isObjectId ? { _id: id } : { trackingId: id })
    .populate('citizen', 'name email')
    .populate('department', 'name contactEmail')
    .populate('assignedOfficer', 'name')
    .populate('officerComments.author', 'name role');

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

 
  if (req.user) {
    if (req.user.role === 'citizen' && String(complaint.citizen._id) !== String(req.user._id)) {
      res.status(403);
      throw new Error('Not authorized to view this complaint');
    }
    if (req.user.role === 'officer' && String(complaint.department?._id) !== String(req.user.department)) {
      res.status(403);
      throw new Error('Not authorized to view this complaint');
    }
  }

  res.json({ success: true, data: complaint });
});

const updateComplaintStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  const complaint = await Complaint.findById(req.params.id).populate('citizen', 'name email');
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  if (String(complaint.department) !== String(req.user.department) && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized to update this complaint');
  }

  complaint.status = status;
  complaint.assignedOfficer = complaint.assignedOfficer || req.user._id;

  const stageMap = {
    Assigned: TIMELINE_STAGES[2], // Officer Accepted
    'In Progress': TIMELINE_STAGES[3], // Work Started
    Resolved: TIMELINE_STAGES[4], // Repair Completed
    Rejected: 'Complaint Rejected',
  };
  complaint.timeline.push({ stage: stageMap[status] || status, note: note || '', actor: req.user._id });

  if (req.files && req.files.length > 0) {
    const photos = req.files.map((f) => ({ url: f.path, publicId: f.filename, uploadedBy: req.user._id }));
    complaint.repairPhotos.push(...photos);
  }
  if (complaint.repairPhotos.length > 2) {
    complaint.repairPhotos = complaint.repairPhotos.slice(0, 2);
  }

  if (status === COMPLAINT_STATUS.RESOLVED) {
    complaint.resolvedAt = new Date();
    complaint.resolutionHours = Math.round((complaint.resolvedAt - complaint.createdAt) / (1000 * 60 * 60));

    const department = await Department.findById(complaint.department);
    if (department) {
      department.stats.resolvedComplaints += 1;
      const prevAvg = department.stats.avgResolutionHours;
      const resolvedCount = department.stats.resolvedComplaints;
      department.stats.avgResolutionHours =
        Math.round(((prevAvg * (resolvedCount - 1) + complaint.resolutionHours) / resolvedCount) * 10) / 10;
      await department.save();
    }
  }

  await complaint.save();

  await notifyUser({
    userId: complaint.citizen._id,
    complaintId: complaint._id,
    type: status === COMPLAINT_STATUS.RESOLVED ? 'complaint_resolved' : 'status_updated',
    title: `Complaint ${complaint.trackingId} updated`,
    message: `Status changed to ${status}.`,
  });
  sendEmail({
    to: complaint.citizen.email,
    ...(status === COMPLAINT_STATUS.RESOLVED
      ? templates.complaintResolved(complaint)
      : templates.statusUpdated(complaint)),
  });
  emitToPublicDashboard('complaint-updated', { id: complaint._id, status: complaint.status });

  res.json({ success: true, data: complaint });
});

const addComment = asyncHandler(async (req, res) => {
  const { text } = req.body;
  const complaint = await Complaint.findById(req.params.id)
    .populate('citizen', 'name email')
    .populate('assignedOfficer', 'name')
    .populate('department', 'name');
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  complaint.officerComments.push({ text, author: req.user._id });
  await complaint.save();
  await complaint.populate('officerComments.author', 'name role');

  await notifyUser({
    userId: complaint.citizen._id,
    complaintId: complaint._id,
    type: 'comment_added',
    title: `New update on ${complaint.trackingId}`,
    message: text,
  });
  sendEmail({ to: complaint.citizen.email, ...templates.commentAdded(complaint, text) });

  if (req.user.role === 'admin') {
    if (complaint.assignedOfficer) {
      await notifyUser({
        userId: complaint.assignedOfficer._id,
        complaintId: complaint._id,
        type: 'comment_added',
        title: `Admin instruction on ${complaint.trackingId}`,
        message: text,
      });
    } else if (complaint.department) {
      emitToDepartment(complaint.department._id, 'notification', {
        title: `Admin instruction on ${complaint.trackingId}`,
        message: text,
        complaint: complaint._id,
      });
    }
  }

  res.json({ success: true, data: complaint });
});


const supportComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  try {
    await SupportVote.create({ complaint: complaint._id, citizen: req.user._id });
  } catch (err) {
    if (err.code === 11000) {
      res.status(400);
      throw new Error('You have already supported this complaint');
    }
    throw err;
  }

  complaint.supportCount += 1;
  await complaint.save();

  res.json({ success: true, data: { supportCount: complaint.supportCount } });
});


const verifyResolution = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }
  if (String(complaint.citizen) !== String(req.user._id)) {
    res.status(403);
    throw new Error('Not authorized');
  }
  if (complaint.status !== COMPLAINT_STATUS.RESOLVED) {
    res.status(400);
    throw new Error('Complaint has not been marked resolved yet');
  }

  complaint.citizenVerified = true;
  complaint.timeline.push({ stage: TIMELINE_STAGES[5], note: 'Citizen verified the repair' });
  complaint.timeline.push({ stage: TIMELINE_STAGES[6], note: 'Complaint closed' });
  await complaint.save();

  const User = require('../models/User');
  await User.findByIdAndUpdate(req.user._id, { $inc: { reputationPoints: 10 } });

  res.json({ success: true, data: complaint });
});


const assignOfficer = asyncHandler(async (req, res) => {
  const { officerId } = req.body;
  const User = require('../models/User');

  const complaint = await Complaint.findById(req.params.id)
    .populate('citizen', 'name email')
    .populate('department', 'name');
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  const officer = await User.findOne({ _id: officerId, role: 'officer' });
  if (!officer) {
    res.status(404);
    throw new Error('Officer not found');
  }
  if (String(officer.department) !== String(complaint.department?._id)) {
    res.status(400);
    throw new Error('That officer does not belong to this complaint\'s department');
  }

  complaint.assignedOfficer = officer._id;
  const wasPending = complaint.status === COMPLAINT_STATUS.PENDING;
  if (wasPending) complaint.status = COMPLAINT_STATUS.ASSIGNED;

  complaint.timeline.push({
    stage: TIMELINE_STAGES[2],
    note: `Assigned to ${officer.name} by an administrator`,
    actor: req.user._id,
  });
  await complaint.save();

  await notifyUser({
    userId: officer._id,
    complaintId: complaint._id,
    type: 'officer_assigned',
    title: `Complaint ${complaint.trackingId} assigned to you`,
    message: `An admin assigned you: ${complaint.title}`,
  });

  if (wasPending) {
    await notifyUser({
      userId: complaint.citizen._id,
      complaintId: complaint._id,
      type: 'status_updated',
      title: `Complaint ${complaint.trackingId} updated`,
      message: `An officer has been assigned to your complaint.`,
    });
    sendEmail({ to: complaint.citizen.email, ...templates.statusUpdated(complaint) });
  }

  emitToPublicDashboard('complaint-updated', { id: complaint._id, status: complaint.status });

  const populated = await Complaint.findById(complaint._id)
    .populate('citizen', 'name email')
    .populate('department', 'name contactEmail')
    .populate('assignedOfficer', 'name')
    .populate('officerComments.author', 'name role');

  res.json({ success: true, data: populated });
});

module.exports = {
  analyzeComplaint,
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  addComment,
  supportComplaint,
  verifyResolution,
  assignOfficer,
};