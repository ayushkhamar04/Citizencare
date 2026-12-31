const asyncHandler = require('express-async-handler');
const Feedback = require('../models/Feedback');
const Complaint = require('../models/Complaint');
const { COMPLAINT_STATUS } = require('../config/constants');


const submitFeedback = asyncHandler(async (req, res) => {
  const { complaintId, rating, comment } = req.body;

  const complaint = await Complaint.findById(complaintId);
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
    throw new Error('Feedback can only be given after resolution');
  }

  const feedback = await Feedback.create({
    complaint: complaint._id,
    citizen: req.user._id,
    department: complaint.department,
    rating,
    comment,
  });

  res.status(201).json({ success: true, data: feedback });
});


const getDepartmentFeedback = asyncHandler(async (req, res) => {
  const feedback = await Feedback.find({ department: req.params.departmentId })
    .populate('citizen', 'name')
    .populate('complaint', 'trackingId title')
    .sort('-createdAt');

  const avgRating =
    feedback.length > 0 ? feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length : 0;

  res.json({ success: true, data: feedback, avgRating: Math.round(avgRating * 10) / 10 });
});

module.exports = { submitFeedback, getDepartmentFeedback };
