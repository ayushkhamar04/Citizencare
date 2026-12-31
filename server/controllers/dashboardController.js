const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const { COMPLAINT_STATUS } = require('../config/constants');


const getPublicDashboard = asyncHandler(async (req, res) => {
  const [total, pending, resolved, inProgress] = await Promise.all([
    Complaint.countDocuments({ isPublic: true }),
    Complaint.countDocuments({ isPublic: true, status: COMPLAINT_STATUS.PENDING }),
    Complaint.countDocuments({ isPublic: true, status: COMPLAINT_STATUS.RESOLVED }),
    Complaint.countDocuments({ isPublic: true, status: COMPLAINT_STATUS.IN_PROGRESS }),
  ]);

  const departmentPerformance = await Department.find({ isActive: true }).select('name stats');

  const topIssues = await Complaint.aggregate([
    { $match: { isPublic: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  const recentlyResolved = await Complaint.find({ isPublic: true, status: COMPLAINT_STATUS.RESOLVED })
    .sort('-resolvedAt')
    .limit(6)
    .select('trackingId title category resolvedAt location');

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  const monthlyTrend = await Complaint.aggregate([
    { $match: { isPublic: true, createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        submitted: { $sum: 1 },
        resolved: { $sum: { $cond: [{ $eq: ['$status', COMPLAINT_STATUS.RESOLVED] }, 1, 0] } },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({
    success: true,
    data: {
      counters: { total, pending, resolved, inProgress },
      departmentPerformance,
      topIssues,
      recentlyResolved,
      monthlyTrend,
    },
  });
});


const getPublicMapData = asyncHandler(async (req, res) => {
  const { category, status } = req.query;
  const query = { isPublic: true };
  if (category) query.category = category;
  if (status) query.status = status;

  const points = await Complaint.find(query).select('trackingId title category status location createdAt');
  res.json({ success: true, data: points });
});

module.exports = { getPublicDashboard, getPublicMapData };
