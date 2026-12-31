const mongoose = require('mongoose');

const supportVoteSchema = new mongoose.Schema(
  {
    complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint', required: true },
    citizen: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

supportVoteSchema.index({ complaint: 1, citizen: 1 }, { unique: true });

module.exports = mongoose.model('SupportVote', supportVoteSchema);
