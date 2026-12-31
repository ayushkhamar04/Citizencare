const express = require('express');
const { getPublicDashboard, getPublicMapData } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/public', getPublicDashboard);
router.get('/map', getPublicMapData);

module.exports = router;
