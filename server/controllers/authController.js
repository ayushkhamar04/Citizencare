const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Department = require('../models/Department');
const generateToken = require('../utils/generateToken');
const { ROLES } = require('../config/constants');


const registerCitizen = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({ name, email, password, phone, role: ROLES.CITIZEN });

  res.status(201).json({
    success: true,
    data: user.toSafeObject(),
    token: generateToken(user._id, user.role),
  });
});


const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('This account has been deactivated. Contact an administrator.');
  }

  user.lastLogin = new Date();
  await user.save();
  await user.populate('department', 'name contactEmail');

  res.json({
    success: true,
    data: user.toSafeObject(),
    token: generateToken(user._id, user.role),
  });
});


const createOfficer = asyncHandler(async (req, res) => {
  const { name, email, password, phone, departmentId } = req.body;

  const department = await Department.findById(departmentId);
  if (!department) {
    res.status(404);
    throw new Error('Department not found');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  const officer = await User.create({
    name,
    email,
    password,
    phone,
    role: ROLES.OFFICER,
    department: department._id,
  });

  department.officers.push(officer._id);
  await department.save();

  res.status(201).json({ success: true, data: officer.toSafeObject() });
});


const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('department', 'name');
  res.json({ success: true, data: user });
});


const updateMe = asyncHandler(async (req, res) => {
  const { name, phone, preferredLanguage } = req.body;

  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (preferredLanguage) user.preferredLanguage = preferredLanguage;

  if (req.file) {
    user.avatar = { url: req.file.path, publicId: req.file.filename };
  }

  await user.save();
  await user.populate('department', 'name contactEmail');
  res.json({ success: true, data: user.toSafeObject() });
});


const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password updated successfully' });
});

module.exports = { registerCitizen, login, createOfficer, getMe, updateMe, changePassword };