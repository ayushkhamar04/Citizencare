const Complaint = require('../models/Complaint');
const { DUPLICATE_RADIUS_METERS, COMPLAINT_STATUS } = require('../config/constants');

async function findNearbyDuplicates({ category, coordinates, excludeId }) {
  try {
    const query = {
      category,
      status: { $in: [COMPLAINT_STATUS.PENDING, COMPLAINT_STATUS.ASSIGNED, COMPLAINT_STATUS.IN_PROGRESS] },
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates },
          $maxDistance: DUPLICATE_RADIUS_METERS,
        },
      },
    };

    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    return await Complaint.find(query)
      .select('trackingId title category status supportCount location createdAt')
      .limit(5);
  } catch (error) {
    console.error('Duplicate detection query skipped:', error.message);
    return [];
  }
}

module.exports = { findNearbyDuplicates };
