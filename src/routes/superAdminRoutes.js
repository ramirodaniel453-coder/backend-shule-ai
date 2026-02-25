const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getOverview,
  getStats
} = require('../controllers/superAdminController');

router.use(protect, authorize('admin'));

router.get('/overview', getOverview);
router.get('/stats', getStats);

module.exports = router;
