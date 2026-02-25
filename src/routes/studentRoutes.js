const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

// IMPORTANT: Import all controller functions
const {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentPerformance
} = require('../controllers/studentController');

// Debug line - REMOVE after confirming it works
console.log('✅ Student routes loaded, functions:', Object.keys({
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentPerformance
}));

// Routes - Make sure each function exists!
router.get('/', protect, authorize('admin', 'teacher'), getStudents);
router.get('/:id', protect, getStudent);
router.post('/', protect, authorize('admin'), createStudent);
router.put('/:id', protect, authorize('admin'), updateStudent);
router.delete('/:id', protect, authorize('admin'), deleteStudent);
router.get('/:id/performance', protect, getStudentPerformance);

module.exports = router;