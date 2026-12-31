
const ROLES = {
  CITIZEN: 'citizen',
  OFFICER: 'officer',
  ADMIN: 'admin',
};

const CATEGORIES = [
  'Pothole',
  'Garbage',
  'Water Leakage',
  'Broken Streetlight',
  'Drainage',
  'Illegal Construction',
  'Fallen Tree',
  'Stray Animal',
  'Traffic Signal',
  'Other',
];


const CATEGORY_DEPARTMENT_MAP = {
  'Pothole': 'Road Department',
  'Garbage': 'Sanitation Department',
  'Water Leakage': 'Water Supply Department',
  'Broken Streetlight': 'Electrical Department',
  'Drainage': 'Drainage Department',
  'Illegal Construction': 'Town Planning Department',
  'Fallen Tree': 'Parks & Horticulture Department',
  'Stray Animal': 'Animal Control Department',
  'Traffic Signal': 'Traffic Police Department',
  'Other': 'General Administration',
};

const COMPLAINT_STATUS = {
  PENDING: 'Pending',
  ASSIGNED: 'Assigned',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

const PRIORITY = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

const TIMELINE_STAGES = [
  'Complaint Submitted',
  'Department Assigned',
  'Officer Accepted',
  'Work Started',
  'Repair Completed',
  'Citizen Verified',
  'Complaint Closed',
];

const DUPLICATE_RADIUS_METERS = 50;

module.exports = {
  ROLES,
  CATEGORIES,
  CATEGORY_DEPARTMENT_MAP,
  COMPLAINT_STATUS,
  PRIORITY,
  TIMELINE_STAGES,
  DUPLICATE_RADIUS_METERS,
};
