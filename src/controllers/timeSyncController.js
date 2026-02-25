const timeService = require('../services/timeService');

// @desc    Get time sync status
// @route   GET /api/time/status
// @access  Public
const getTimeStatus = (req, res) => {
  res.json({
    success: true,
    data: timeService.getSyncStatus()
  });
};

// @desc    Force time sync
// @route   POST /api/time/sync
// @access  Private/Admin
const forceTimeSync = async (req, res) => {
  try {
    await timeService.timeSync.syncWithNetwork();
    res.json({
      success: true,
      message: 'Time synchronized successfully',
      data: timeService.getSyncStatus()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Time sync failed',
      error: error.message
    });
  }
};

// @desc    Get time sync history
// @route   GET /api/time/history
// @access  Private/Admin
const getTimeHistory = (req, res) => {
  const history = timeService.timeSync.getSyncHistory(20);
  res.json({
    success: true,
    data: history
  });
};

module.exports = {
  getTimeStatus,
  forceTimeSync,
  getTimeHistory
};
