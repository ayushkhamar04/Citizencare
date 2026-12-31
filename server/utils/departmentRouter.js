const Department = require('../models/Department');
const { CATEGORY_DEPARTMENT_MAP } = require('../config/constants');

async function resolveDepartmentForCategory(category) {
  const departmentName = CATEGORY_DEPARTMENT_MAP[category] || CATEGORY_DEPARTMENT_MAP.Other;

  let department = await Department.findOne({ name: departmentName, isActive: true });

  if (!department) {
    department = await Department.findOne({ name: 'General Administration', isActive: true });
  }

  return department;
}

module.exports = { resolveDepartmentForCategory };
