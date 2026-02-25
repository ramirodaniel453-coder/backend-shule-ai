const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Parent = require('../models/Parent');

// @desc    Get system overview
// @route   GET /api/super-admin/overview
// @access  Private/Admin
const getOverview = async (req, res) => {
  try {
    const stats = {
      totalUsers: await User.countDocuments(),
      totalStudents: await Student.countDocuments({ status: 'active' }),
      totalTeachers: await Teacher.countDocuments({ approvalStatus: 'approved' }),
      totalParents: await Parent.countDocuments(),
      pendingApprovals: await Teacher.countDocuments({ approvalStatus: 'pending' })
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get overview',
      error: error.message
    });
  }
};

// @desc    Get system stats
// @route   GET /api/super-admin/stats
// @access  Private/Admin
const getStats = async (req, res) => {
  try {
    const stats = {
      users: await User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ]),
      recentActivity: {
        last24h: await User.countDocuments({
          lastLogin: { $gte: new Date(Date.now() - 24*60*60*1000) }
        })
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get stats',
      error: error.message
    });
  }
};

module.exports = {
  getOverview,
  getStats
};
