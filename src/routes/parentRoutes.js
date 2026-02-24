const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getProfile,
  getChildDashboard,
  reportAbsence,
  payFees
} = require('../controllers/parentController');

router.use(protect, authorize('parent'));

router.get('/profile', getProfile);
router.get('/child/:childId', getChildDashboard);
router.post('/report-absence', reportAbsence);
router.post('/pay-fees', payFees);

module.exports = router;
