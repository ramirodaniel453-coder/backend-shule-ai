const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getProfile,
  getMyClass,
  addMarks,
  takeAttendance
} = require('../controllers/teacherController');

router.use(protect, authorize('teacher'));

router.get('/profile', getProfile);
router.get('/my-class', getMyClass);
router.post('/marks', addMarks);
router.post('/attendance', takeAttendance);

module.exports = router;
