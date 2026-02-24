const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Add analytics routes as needed
router.get('/dashboard', protect, (req, res) => {
  res.json({
    success: true,
    message: 'Analytics endpoint'
  });
});

module.exports = router;
