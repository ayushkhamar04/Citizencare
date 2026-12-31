require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Department = require('../models/Department');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');
const Notification = require('../models/Notification');
const { CATEGORY_DEPARTMENT_MAP, ROLES, CATEGORIES, TIMELINE_STAGES } = require('../config/constants');
const {
  LANDMARKS,
  jitterCoordinates,
  CATEGORY_TEMPLATES,
  CITIZEN_NAMES,
  OFFICER_NAME_POOL,
  pick,
  daysAgo,
} = require('./demoData');

const CITIZEN_PASSWORD = 'Citizen@123';
const OFFICER_PASSWORD = 'Officer@123';
const TOTAL_COMPLAINTS = 40;

async function seedDepartments() {
  const departmentEntries = [...new Set(Object.values(CATEGORY_DEPARTMENT_MAP))];

  for (const name of departmentEntries) {
    const categories = Object.entries(CATEGORY_DEPARTMENT_MAP)
      .filter(([, dept]) => dept === name)
      .map(([category]) => category);

    await Department.findOneAndUpdate(
      { name },
      { name, categories, isActive: true },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${departmentEntries.length} departments.`);
  return Department.find();
}

async function seedAdmin() {
  const adminEmail = 'admin@civicfix.gov';
  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    console.log('Default admin already exists, skipping.');
    return existing;
  }
  const admin = await User.create({
    name: 'CivicFix Admin',
    email: adminEmail,
    password: 'Admin@123',
    role: ROLES.ADMIN,
  });
  console.log(`Created default admin: ${adminEmail} / Admin@123 (change this immediately)`);
  return admin;
}

async function seedOfficers(departments) {
  const officers = [];
  for (let i = 0; i < departments.length; i += 1) {
    const dept = departments[i];
    const name = OFFICER_NAME_POOL[i % OFFICER_NAME_POOL.length];
    const email = `${name.toLowerCase().replace(/\s+/g, '.')}@civicfix.gov`;

    let officer = await User.findOne({ email });
    if (!officer) {
      officer = await User.create({
        name,
        email,
        password: OFFICER_PASSWORD,
        role: ROLES.OFFICER,
        department: dept._id,
      });
      if (!dept.officers.some((id) => String(id) === String(officer._id))) {
        dept.officers.push(officer._id);
        await dept.save();
      }
    }
    officers.push(officer);
  }
  console.log(`Seeded ${officers.length} officer accounts (password: ${OFFICER_PASSWORD}).`);
  return officers;
}

async function seedCitizens() {
  const citizens = [];
  for (const name of CITIZEN_NAMES) {
    const email = `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`;
    let citizen = await User.findOne({ email });
    if (!citizen) {
      citizen = await User.create({
        name,
        email,
        password: CITIZEN_PASSWORD,
        role: ROLES.CITIZEN,
        phone: `9${Math.floor(100000000 + Math.random() * 899999999)}`,
      });
    }
    citizens.push(citizen);
  }
  console.log(`Seeded ${citizens.length} citizen accounts (password: ${CITIZEN_PASSWORD}).`);
  return citizens;
}

function pickStatusForAge(daysOld) {
  const roll = Math.random();
  if (daysOld > 45) {
    if (roll < 0.72) return 'Resolved';
    if (roll < 0.85) return 'In Progress';
    if (roll < 0.95) return 'Rejected';
    return 'Assigned';
  }
  if (daysOld > 14) {
    if (roll < 0.4) return 'Resolved';
    if (roll < 0.75) return 'In Progress';
    if (roll < 0.9) return 'Assigned';
    return 'Pending';
  }
  if (roll < 0.15) return 'Resolved';
  if (roll < 0.4) return 'In Progress';
  if (roll < 0.7) return 'Assigned';
  return 'Pending';
}

function buildTimeline(status, createdAt, citizenVerified) {
  const timeline = [{ stage: TIMELINE_STAGES[0], timestamp: createdAt, note: 'Complaint submitted by citizen' }];
  const addStage = (index, hoursAfter, note) => {
    const ts = new Date(createdAt);
    ts.setHours(ts.getHours() + hoursAfter);
    timeline.push({ stage: TIMELINE_STAGES[index], timestamp: ts, note });
  };

  if (['Assigned', 'In Progress', 'Resolved', 'Rejected'].includes(status)) {
    addStage(1, 1, 'Routed to department');
  }
  if (['Assigned', 'In Progress', 'Resolved'].includes(status)) {
    addStage(2, 12, 'Officer accepted the complaint');
  }
  if (['In Progress', 'Resolved'].includes(status)) {
    addStage(3, 30, 'Work started on site');
  }
  if (status === 'Resolved') {
    addStage(4, 60, 'Repair completed');
    if (citizenVerified) {
      addStage(5, 84, 'Citizen verified the repair');
      addStage(6, 84, 'Complaint closed');
    }
  }
  if (status === 'Rejected') {
    timeline.push({
      stage: 'Complaint Rejected',
      timestamp: new Date(createdAt.getTime() + 24 * 60 * 60 * 1000),
      note: 'Reviewed and found to be outside department scope',
    });
  }
  return timeline;
}

async function seedComplaints(departments, citizens) {
  const existingCount = await Complaint.countDocuments();
  if (existingCount > 0) {
    console.log(`Complaints already exist (${existingCount}) — skipping complaint generation.`);
    return;
  }

  const departmentByName = Object.fromEntries(departments.map((d) => [d.name, d]));
  const placeholderImage = (seed) => `https://picsum.photos/seed/civicfix-${seed}/640/480`;

  let created = 0;
  const currentYearCounters = {};

  const categoryCycle = [];
  while (categoryCycle.length < TOTAL_COMPLAINTS) {
    categoryCycle.push(...CATEGORIES);
  }
  categoryCycle.length = TOTAL_COMPLAINTS;

  for (let i = 0; i < TOTAL_COMPLAINTS; i += 1) {
    const category = categoryCycle[i];
    const template = CATEGORY_TEMPLATES[category];
    const landmark = pick(LANDMARKS);
    const daysOld = Math.floor(Math.random() * 180);
    const createdAt = daysAgo(daysOld);
    const status = pickStatusForAge(daysOld);
    const citizen = pick(citizens);
    const department = departmentByName[CATEGORY_DEPARTMENT_MAP[category]];
    const coordinates = jitterCoordinates();

    const year = createdAt.getFullYear();
    currentYearCounters[year] = (currentYearCounters[year] || 0) + 1;
    const trackingId = `CF-${year}-${String(currentYearCounters[year]).padStart(6, '0')}`;

    const isResolved = status === 'Resolved';
    const resolvedAt = isResolved ? new Date(createdAt.getTime() + 60 * 60 * 1000 * (24 + Math.random() * 96)) : undefined;
    const resolutionHours = isResolved ? Math.round((resolvedAt - createdAt) / (1000 * 60 * 60)) : undefined;
    const citizenVerified = isResolved && Math.random() < 0.65;
    const timeline = buildTimeline(status, createdAt, citizenVerified);

    const complaint = await Complaint.create({
      trackingId,
      citizen: citizen._id,
      title: template.title.replace('{landmark}', landmark),
      description: template.description.replace('{landmark}', landmark),
      category,
      categorySource: Math.random() < 0.5 ? 'ai' : 'manual',
      aiSuggestedCategory: category,
      aiConfidence: Math.random() < 0.5 ? Math.round((0.6 + Math.random() * 0.4) * 100) / 100 : undefined,
      priority: pick(['Low', 'Medium', 'Medium', 'High', 'Critical']),
      department: department?._id,
      assignedOfficer: ['Assigned', 'In Progress', 'Resolved', 'Rejected'].includes(status)
        ? pick(department?.officers || []) || undefined
        : undefined,
      images: [{ url: placeholderImage(`${i}-a`) }, { url: placeholderImage(`${i}-b`) }],
      repairPhotos: isResolved ? [{ url: placeholderImage(`${i}-repair`) }] : [],
      location: { type: 'Point', coordinates, address: `Near ${landmark}` },
      status,
      timeline,
      supportCount: Math.random() < 0.25 ? Math.floor(Math.random() * 12) : 0,
      resolvedAt,
      resolutionHours,
      citizenVerified,
    });

    await Complaint.updateOne(
      { _id: complaint._id },
      { $set: { createdAt, updatedAt: resolvedAt || createdAt } },
      { timestamps: false }
    );

    if (department) {
      department.stats.totalComplaints += 1;
      if (isResolved) {
        department.stats.resolvedComplaints += 1;
        const prevAvg = department.stats.avgResolutionHours;
        const count = department.stats.resolvedComplaints;
        department.stats.avgResolutionHours = Math.round(((prevAvg * (count - 1) + resolutionHours) / count) * 10) / 10;
      }
      await department.save();
    }

    if (citizenVerified) {
      await Feedback.create({
        complaint: complaint._id,
        citizen: citizen._id,
        department: department?._id,
        rating: pick([3, 4, 4, 5, 5, 5]),
        comment: pick([
          'Fixed properly and faster than I expected.',
          'Took a while but the work quality was good.',
          'Thanks for taking care of this.',
          'Resolved, though it would help to get updates sooner next time.',
        ]),
      });
    }

    await Notification.create({
      user: citizen._id,
      complaint: complaint._id,
      type: 'complaint_submitted',
      title: 'Complaint submitted',
      message: `Your complaint ${trackingId} has been received.`,
      isRead: true,
    });

    created += 1;
  }

  console.log(`Seeded ${created} complaints spread across the last 6 months.`);
}

async function seed() {
  await connectDB();

  const departments = await seedDepartments();
  await seedAdmin();
  await seedOfficers(departments);
  const citizens = await seedCitizens();
  await seedComplaints(departments, citizens);

  await mongoose.connection.close();
  console.log('Seeding complete.');
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});