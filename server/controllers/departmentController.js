const asyncHandler = require('express-async-handler');
const Department = require('../models/Department');


const getDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find().populate('officers', 'name email');
  res.json({ success: true, data: departments });
});

const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id).populate('officers', 'name email');
  if (!department) {
    res.status(404);
    throw new Error('Department not found');
  }
  res.json({ success: true, data: department });
});


const createDepartment = asyncHandler(async (req, res) => {
  const { name, description, categories, contactEmail, contactPhone } = req.body;
  const department = await Department.create({ name, description, categories, contactEmail, contactPhone });
  res.status(201).json({ success: true, data: department });
});


const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    res.status(404);
    throw new Error('Department not found');
  }

  Object.assign(department, req.body);
  await department.save();
  res.json({ success: true, data: department });
});


const toggleDepartmentActive = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) {
    res.status(404);
    throw new Error('Department not found');
  }
  department.isActive = !department.isActive;
  await department.save();
  res.json({ success: true, data: department });
});

module.exports = {
  getDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  toggleDepartmentActive,
};
