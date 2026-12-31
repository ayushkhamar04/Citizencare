const express = require('express');
const {
  getUsers,
  getUserById,
  toggleUserActive,
  reassignOfficer,
  deleteUser,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN));

router.get('/', getUsers);
router.get('/:id', getUserById);
router.put('/:id/toggle-active', toggleUserActive);
router.put('/:id/reassign', reassignOfficer);
router.delete('/:id', deleteUser);

module.exports = router;
