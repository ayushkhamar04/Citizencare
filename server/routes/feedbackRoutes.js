const express = require('express');
const { submitFeedback, getDepartmentFeedback } = require('../controllers/feedbackController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.post('/', protect, authorize(ROLES.CITIZEN), submitFeedback);
router.get(
  '/department/:departmentId',
  protect,
  authorize(ROLES.OFFICER, ROLES.ADMIN),
  getDepartmentFeedback
);

module.exports = router;
