const express = require('express');
const { body } = require('express-validator');
const {
  registerCitizen,
  login,
  createOfficer,
  getMe,
  updateMe,
  changePassword,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  registerCitizen
);

router.post(
  '/login',
  [body('email').isEmail(), body('password').notEmpty()],
  validate,
  login
);

router.post('/create-officer', protect, authorize(ROLES.ADMIN), createOfficer);

router.get('/me', protect, getMe);
router.put('/me', protect, upload.single('avatar'), updateMe);
router.put(
  '/change-password',
  protect,
  [body('newPassword').isLength({ min: 6 })],
  validate,
  changePassword
);

module.exports = router;
