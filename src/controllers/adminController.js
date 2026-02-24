const User = require('../models/User');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const ApprovalRequest = require('../models/ApprovalRequest');
const DutyRoster = require('../models/DutyRoster');
const Alert = require('../models/Alert');
const timeService = require('../services/timeService');
const { sendEmail } = require('../services/emailService');

// @desc    Get pending approvals
// @route   GET /api/admin/approvals/pending
// @access  Private/Admin
const getPendingApprovals = async (req, res) => {
  try {
    const pendingTeachers = await Teacher.find({ approvalStatus: 'pending' })
      .populate('user', 'name email phone createdAt');

    const pendingRequests = await ApprovalRequest.find({ status: 'pending' })
      .populate('userId', 'name email');

    res.json({
      success: true,
      data: {
        teachers: pendingTeachers.map(t => ({
          id: t._id,
          name: t.user.name,
          email: t.user.email,
          subjects: t.subjects,
          qualification: t.qualification,
          requestedAt: t.user.createdAt
        })),
        requests: pendingRequests,
        total: pendingTeachers.length
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get approvals',
      error: error.message
    });
  }
};

// @desc    Approve/reject teacher
// @route   POST /api/admin/teachers/:id/approve
// @access  Private/Admin
const approveTeacher = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, rejectionReason } = req.body;

    const teacher = await Teacher.findById(id).populate('user');
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    if (action === 'approve') {
      teacher.approvalStatus = 'approved';
      teacher.approvedBy = req.user.id;
      teacher.approvedAt = timeService.now();
      teacher.user.isActive = true;
      await teacher.user.save();

      await ApprovalRequest.findOneAndUpdate(
        { userId: teacher.user._id },
        { status: 'approved', reviewedBy: req.user.id, reviewedAt: timeService.now() }
      );

      // Send welcome email
      await sendEmail({
        to: teacher.user.email,
        subject: 'Welcome to ShuleAI - Account Approved!',
        template: 'welcome',
        data: { name: teacher.user.name }
      });

      await Alert.create({
        userId: teacher.user._id,
        type: 'system',
        severity: 'success',
        title: 'Account Approved',
        message: 'Your teacher account has been approved. You can now login.'
      });

    } else {
      teacher.approvalStatus = 'rejected';
      teacher.rejectionReason = rejectionReason;

      await ApprovalRequest.findOneAndUpdate(
        { userId: teacher.user._id },
        { status: 'rejected', reviewedBy: req.user.id, reviewedAt: timeService.now(), rejectionReason }
      );

      await Alert.create({
        userId: teacher.user._id,
        type: 'system',
        severity: 'warning',
        title: 'Account Rejected',
        message: `Your application was rejected. Reason: ${rejectionReason || 'Not specified'}`
      });
    }

    await teacher.save();

    res.json({
      success: true,
      message: `Teacher ${action === 'approve' ? 'approved' : 'rejected'} successfully`
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process approval',
      error: error.message
    });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    const stats = {
      totalStudents: await Student.countDocuments({ status: 'active' }),
      totalTeachers: await Teacher.countDocuments({ approvalStatus: 'approved' }),
      totalParents: await Parent.countDocuments(),
      pendingApprovals: await Teacher.countDocuments({ approvalStatus: 'pending' }),
      
      attendance: {
        today: await calculateTodayAttendance(),
        weekly: await calculateWeeklyAttendance()
      },
      
      fees: {
        collected: await calculateFeesCollected(),
        pending: await calculatePendingFees()
      },
      
      recentActivities: await getRecentActivities()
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

// Helper functions
const calculateTodayAttendance = async () => {
  const today = timeService.getCurrentDate();
  const Attendance = require('../models/Attendance');
  const total = await Student.countDocuments({ status: 'active' });
  const present = await Attendance.countDocuments({ 
    date: { $gte: new Date(today) },
    status: 'present'
  });
  return total > 0 ? Math.round((present / total) * 100) : 0;
};

const calculateWeeklyAttendance = async () => {
  const weekAgo = new Date(timeService.now() - 7 * 24 * 60 * 60 * 1000);
  const Attendance = require('../models/Attendance');
  const records = await Attendance.find({
    date: { $gte: weekAgo }
  });
  // Implementation
  return { average: 85 };
};

const calculateFeesCollected = async () => {
  const Payment = require('../models/Payment');
  const result = await Payment.aggregate([
    { $match: { status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
  return result[0]?.total || 0;
};

const calculatePendingFees = async () => {
  const Fee = require('../models/Fee');
  const result = await Fee.aggregate([
    { $match: { status: { $in: ['unpaid', 'partial'] } } },
    { $group: { _id: null, total: { $sum: '$balance' } } }
  ]);
  return result[0]?.total || 0;
};

const getRecentActivities = async () => {
  const activities = [];
  
  // Recent payments
  const Payment = require('../models/Payment');
  const recentPayments = await Payment.find({ status: 'completed' })
    .sort('-createdAt')
    .limit(5)
    .populate('studentId', 'admissionNumber')
    .populate('parentId', 'user')
    .populate({
      path: 'parentId',
      populate: { path: 'user', select: 'name' }
    });

  activities.push(...recentPayments.map(p => ({
    type: 'payment',
    description: `Payment of KES ${p.amount} received`,
    time: p.createdAt,
    user: p.parentId?.user?.name
  })));

  // Recent student additions
  const recentStudents = await Student.find()
    .sort('-createdAt')
    .limit(5)
    .populate('user', 'name');

  activities.push(...recentStudents.map(s => ({
    type: 'student',
    description: `New student added: ${s.user?.name}`,
    time: s.createdAt
  })));

  return activities.sort((a, b) => b.time - a.time).slice(0, 10);
};

module.exports = {
  getPendingApprovals,
  approveTeacher,
  getDashboardStats
};