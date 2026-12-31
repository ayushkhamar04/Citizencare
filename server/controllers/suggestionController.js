const asyncHandler = require('express-async-handler');
const Suggestion = require('../models/Suggestion');
const { notifyAllAdmins } = require('../utils/notify');


const createSuggestion = asyncHandler(async (req, res) => {
  const { message, category } = req.body;

  if (!message || !message.trim()) {
    res.status(400);
    throw new Error('Suggestion message is required');
  }

  const suggestion = await Suggestion.create({
    user: req.user._id,
    message: message.trim(),
    category: category || 'General feedback',
  });

  await notifyAllAdmins({
    type: 'suggestion_submitted',
    title: 'New suggestion submitted',
    message: `${req.user.name} (${req.user.role}) sent a ${suggestion.category.toLowerCase()}: "${message.trim().slice(0, 80)}${message.trim().length > 80 ? '...' : ''}"`,
  });

  res.status(201).json({ success: true, data: suggestion });
});

const getSuggestions = asyncHandler(async (req, res) => {
  const { status, category } = req.query;
  const query = {};
  if (status) query.status = status;
  if (category) query.category = category;

  const suggestions = await Suggestion.find(query)
    .populate('user', 'name email role')
    .sort('-createdAt');

  res.json({ success: true, data: suggestions });
});

const updateSuggestionStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const suggestion = await Suggestion.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate(
    'user',
    'name email role'
  );
  if (!suggestion) {
    res.status(404);
    throw new Error('Suggestion not found');
  }

  res.json({ success: true, data: suggestion });
});

module.exports = { createSuggestion, getSuggestions, updateSuggestionStatus };