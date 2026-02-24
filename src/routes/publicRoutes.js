const express = require('express');
const router = express.Router();
const timeService = require('../services/timeService');

router.get('/time', (req, res) => {
  res.json({
    success: true,
    data: {
      serverTime: timeService.now(),
      serverDate: timeService.today(),
      timezone: timeService.getTimezoneInfo(),
      academicTerm: timeService.getCurrentTerm(),
      academicYear: timeService.getAcademicYear()
    }
  });
});

router.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: timeService.now(),
    uptime: process.uptime()
  });
});

module.exports = router;
