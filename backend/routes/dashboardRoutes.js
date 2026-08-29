const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const dashboardController = require('../controllers/dashboardController');

router.get('/overview', auth, dashboardController.getOverview);

module.exports = router;
