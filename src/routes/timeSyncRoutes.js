const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getTimeStatus,
  forceTimeSync,
  getTimeHistory
} = require('../controllers/timeSyncController');

// Public route
router.get('/status', getTimeStatus);

// Protected routes
router.post('/sync', protect, authorize('admin'), forceTimeSync);
router.get('/history', protect, authorize('admin'), getTimeHistory);

module.exports = router;
