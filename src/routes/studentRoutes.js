const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentPerformance
} = require('../controllers/studentController');

// Admin/Teacher routes
router.get('/', protect, authorize('admin', 'teacher'), getStudents);
router.post('/', protect, authorize('admin'), createStudent);
router.get('/:id', protect, getStudent);
router.put('/:id', protect, authorize('admin'), updateStudent);
router.delete('/:id', protect, authorize('admin'), deleteStudent);
router.get('/:id/performance', protect, getStudentPerformance);

module.exports = router;
