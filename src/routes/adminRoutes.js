const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getPendingApprovals,
  approveTeacher,
  getDashboardStats
} = require('../controllers/adminController');
const {
  generateRoster
} = require('../controllers/dutyController');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/approvals/pending', getPendingApprovals);
router.post('/teachers/:id/approve', approveTeacher);
router.post('/duty/generate', generateRoster);

module.exports = router;
