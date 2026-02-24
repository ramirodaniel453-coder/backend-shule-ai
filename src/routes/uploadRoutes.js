const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  uploadStudents,
  uploadMarks,
  downloadTemplate
} = require('../controllers/uploadController');

router.use(protect, authorize('teacher', 'admin'));

router.post('/students', uploadStudents);
router.post('/marks', uploadMarks);
router.get('/template/:type', downloadTemplate);

module.exports = router;
