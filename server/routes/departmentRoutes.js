const express = require('express');
const {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  toggleDepartmentActive,
} = require('../controllers/departmentController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.get('/', getDepartments);
router.get('/:id', getDepartmentById);
router.post('/', protect, authorize(ROLES.ADMIN), createDepartment);
router.put('/:id', protect, authorize(ROLES.ADMIN), updateDepartment);
router.put('/:id/toggle-active', protect, authorize(ROLES.ADMIN), toggleDepartmentActive);

module.exports = router;
