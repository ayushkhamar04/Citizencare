const express = require('express');
const { createSuggestion, getSuggestions, updateSuggestionStatus } = require('../controllers/suggestionController');
const { protect, authorize } = require('../middleware/auth');
const { ROLES } = require('../config/constants');

const router = express.Router();

router.post('/', protect, createSuggestion);
router.get('/', protect, authorize(ROLES.ADMIN), getSuggestions);
router.put('/:id/status', protect, authorize(ROLES.ADMIN), updateSuggestionStatus);

module.exports = router;