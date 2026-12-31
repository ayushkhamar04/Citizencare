const express = require('express');
const {
  complaintsByDepartment,
  monthlyComplaints,
  resolutionMetrics,
  complaintsByCategory,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN, ROLES.OFFICER));

router.get('/by-department', authorize(ROLES.ADMIN), complaintsByDepartment);
router.get('/monthly', monthlyComplaints);
router.get('/resolution', resolutionMetrics);
router.get('/by-category', complaintsByCategory);

module.exports = router;
