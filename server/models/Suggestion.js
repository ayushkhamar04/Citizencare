const mongoose = require('mongoose');

const suggestionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: {
      type: String,
      enum: ['Feature request', 'Bug report', 'General feedback', 'Other'],
      default: 'General feedback',
    },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: {
      type: String,
      enum: ['New', 'Reviewed', 'Planned', 'Declined'],
      default: 'New',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Suggestion', suggestionSchema);