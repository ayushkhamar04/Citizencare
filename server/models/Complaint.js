const mongoose = require('mongoose');
const { CATEGORIES, COMPLAINT_STATUS, PRIORITY } = require('../config/constants');

const timelineEntrySchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
  
    trackingId: { type: String, required: true, unique: true, index: true },

    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },

    category: { type: String, enum: CATEGORIES, required: true },
    aiSuggestedCategory: { type: String, enum: CATEGORIES },
    aiConfidence: { type: Number, min: 0, max: 1 },
    aiSuggestedPriority: { type: String, enum: Object.values(PRIORITY) },
    aiSummary: { type: String, default: '' },
    aiReasoning: { type: String, default: '' },
    categorySource: { type: String, enum: ['ai', 'manual'], default: 'manual' },

    priority: {
      type: String,
      enum: Object.values(PRIORITY),
      default: PRIORITY.MEDIUM,
    },

    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    repairPhotos: [
      {
        url: { type: String, required: true },
        publicId: { type: String },
        uploadedAt: { type: Date, default: Date.now },
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],

  
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        required: true,
      },
      address: { type: String, default: '' },
    },

    status: {
      type: String,
      enum: Object.values(COMPLAINT_STATUS),
      default: COMPLAINT_STATUS.PENDING,
    },

    timeline: [timelineEntrySchema],

    officerComments: [
      {
        text: { type: String, required: true },
        author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        createdAt: { type: Date, default: Date.now },
      },
    ],

    isDuplicateOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', default: null },
    supportCount: { type: Number, default: 0 },

    resolvedAt: { type: Date },
    resolutionHours: { type: Number },

    citizenVerified: { type: Boolean, default: false },

    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
);

complaintSchema.index({ location: '2dsphere' });
complaintSchema.index({ category: 1, status: 1 });
complaintSchema.index({ department: 1, status: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
