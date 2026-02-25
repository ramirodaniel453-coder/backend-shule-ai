const DutyRoster = require('../models/DutyRoster');
const timeService = require('../services/timeService');

// @desc    Get public duty view
// @route   GET /api/public/duty/today
// @access  Public
const getPublicDuty = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const roster = await DutyRoster.findOne({
      date: { $gte: today, $lt: tomorrow }
    });

    if (!roster) {
      return res.json({
        success: true,
        data: {
          date: today,
          duties: [],
          message: 'No duty scheduled for today'
        }
      });
    }

    const duties = roster.duties.map(d => ({
      teacherName: d.teacherName,
      type: d.type,
      area: d.area,
      time: `${d.timeSlot.start} - ${d.timeSlot.end}`
    }));

    res.json({
      success: true,
      data: {
        date: today,
        duties,
        totalOnDuty: duties.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get duty information',
      error: error.message
    });
  }
};

// @desc    Get server time
// @route   GET /api/public/time
// @access  Public
const getServerTime = (req, res) => {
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
};

// @desc    Health check
// @route   GET /api/public/health
// @access  Public
const healthCheck = (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: timeService.now(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
};

module.exports = {
  getPublicDuty,
  getServerTime,
  healthCheck
};
