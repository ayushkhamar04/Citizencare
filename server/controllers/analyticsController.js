const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');


const complaintsByDepartment = asyncHandler(async (req, res) => {
  const data = await Complaint.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 } } },
    {
      $lookup: {
        from: 'departments',
        localField: '_id',
        foreignField: '_id',
        as: 'department',
      },
    },
    { $unwind: { path: '$department', preserveNullAndEmptyArrays: true } },
    { $project: { department: { $ifNull: ['$department.name', 'Unassigned'] }, count: 1, _id: 0 } },
    { $sort: { count: -1 } },
  ]);
  res.json({ success: true, data });
});


const monthlyComplaints = asyncHandler(async (req, res) => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setDate(1);

  const match = { createdAt: { $gte: twelveMonthsAgo } };
  if (req.user.role === 'officer') match.department = req.user.department;

  const data = await Complaint.aggregate([
    { $match: match },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);
  res.json({ success: true, data });
});


const resolutionMetrics = asyncHandler(async (req, res) => {
  const match = {};
  if (req.user.role === 'officer') match.department = req.user.department;

  const [total, resolved, avgHours] = await Promise.all([
    Complaint.countDocuments(match),
    Complaint.countDocuments({ ...match, status: 'Resolved' }),
    Complaint.aggregate([
      { $match: { ...match, resolutionHours: { $exists: true } } },
      { $group: { _id: null, avg: { $avg: '$resolutionHours' } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      total,
      resolved,
      resolutionRate: total > 0 ? Math.round((resolved / total) * 1000) / 10 : 0,
      avgResolutionHours: avgHours[0] ? Math.round(avgHours[0].avg * 10) / 10 : 0,
    },
  });
});


const complaintsByCategory = asyncHandler(async (req, res) => {
  const match = {};
  if (req.user.role === 'officer') match.department = req.user.department;

  const data = await Complaint.aggregate([
    { $match: match },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.json({ success: true, data });
});

module.exports = {
  complaintsByDepartment,
  monthlyComplaints,
  resolutionMetrics,
  complaintsByCategory,
};
