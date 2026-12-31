const Complaint = require('../models/Complaint');
async function generateTrackingId() {
  const year = new Date().getFullYear();
  const count = await Complaint.countDocuments({
    createdAt: { $gte: new Date(`${year}-01-01`) },
  });
  const sequence = String(count + 1).padStart(6, '0');
  const candidate = `CF-${year}-${sequence}`;

  const exists = await Complaint.exists({ trackingId: candidate });
  if (exists) {
    return `CF-${year}-${Date.now().toString().slice(-6)}`;
  }
  return candidate;
}

module.exports = generateTrackingId;
