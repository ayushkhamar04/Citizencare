const mongoose = require('mongoose');
const { CATEGORIES } = require('../config/constants');

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    categories: [{ type: String, enum: CATEGORIES }],
    contactEmail: { type: String, trim: true },
    contactPhone: { type: String, trim: true },
    officers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    isActive: { type: Boolean, default: true },
    stats: {
      totalComplaints: { type: Number, default: 0 },
      resolvedComplaints: { type: Number, default: 0 },
      avgResolutionHours: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Department', departmentSchema);
