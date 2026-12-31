const express = require('express');
const {
  analyzeComplaint,
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  addComment,
  supportComplaint,
  verifyResolution,
  assignOfficer,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { memoryUpload } = require('../middleware/upload');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.post('/analyze', protect, authorize(ROLES.CITIZEN), memoryUpload.single('image'), analyzeComplaint);
router.post('/', protect, authorize(ROLES.CITIZEN), upload.array('images', 5), createComplaint);
router.get('/', protect, getComplaints);
router.get('/:id', protect, getComplaintById);

router.put(
  '/:id/status',
  protect,
  authorize(ROLES.OFFICER, ROLES.ADMIN),
  upload.array('repairPhotos', 2),
  updateComplaintStatus
);
router.post('/:id/comments', protect, authorize(ROLES.OFFICER, ROLES.ADMIN), addComment);
router.put('/:id/assign', protect, authorize(ROLES.ADMIN), assignOfficer);
router.post('/:id/support', protect, authorize(ROLES.CITIZEN), supportComplaint);
router.put('/:id/verify', protect, authorize(ROLES.CITIZEN), verifyResolution);

module.exports = router;