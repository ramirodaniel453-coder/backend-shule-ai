const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getTodayDuty,
  checkIn
} = require('../controllers/dutyController');

router.use(protect);

router.get('/today', getTodayDuty);
router.post('/check-in', authorize('teacher'), checkIn);

module.exports = router;
