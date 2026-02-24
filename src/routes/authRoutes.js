const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  login,
  teacherSignup,
  parentSignup,
  logout,
  getMe
} = require('../controllers/authController');

// Public routes
router.post('/login', login);
router.post('/teacher/signup', teacherSignup);
router.post('/parent/signup', parentSignup);

// Protected routes
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

module.exports = router;
