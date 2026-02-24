const Parent = require('../models/Parent');
const Student = require('../models/Student');
const AcademicRecord = require('../models/AcademicRecord');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const Payment = require('../models/Payment');
const Alert = require('../models/Alert');
const timeService = require('../services/timeService');

// @desc    Get parent profile
// @route   GET /api/parents/profile
// @access  Private/Parent
const getProfile = async (req, res) => {
  try {
    const parent = await Parent.findOne({ user: req.user.id })
      .populate('user', 'name email phone')
      .populate({
        path: 'children',
        populate: { path: 'user', select: 'name' }
      });

    res.json({
      success: true,
      data: parent
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
};

// @desc    Get child's dashboard
// @route   GET /api/parents/child/:childId
// @access  Private/Parent
const getChildDashboard = async (req, res) => {
  try {
    const { childId } = req.params;

    const parent = await Parent.findOne({ user: req.user.id });
    if (!parent.children.includes(childId)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this child'
      });
    }

    const child = await Student.findById(childId).populate('user');

    // Get academic records
    const academicRecords = await AcademicRecord.find({ studentId: childId })
      .sort('-date')
      .limit(20);

    // Calculate averages
    const subjectAverages = {};
    academicRecords.forEach(record => {
      if (!subjectAverages[record.subject]) {
        subjectAverages[record.subject] = { total: 0, count: 0 };
      }
      subjectAverages[record.subject].total += record.score;
      subjectAverages[record.subject].count++;
    });

    const subjects = Object.entries(subjectAverages).map(([name, data]) => ({
      name,
      average: Math.round(data.total / data.count)
    }));

    // Get attendance
    const attendance = await Attendance.find({ studentId: childId })
      .sort('-date')
      .limit(30);

    const attendanceRate = attendance.length > 0
      ? Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100)
      : 0;

    // Get fee status
    const fee = await Fee.findOne({ studentId: childId, status: { $ne: 'paid' } })
      .sort('-createdAt');

    // Get recent alerts
    const alerts = await Alert.find({ userId: child.user._id })
      .sort('-createdAt')
      .limit(10);

    res.json({
      success: true,
      data: {
        child: {
          name: child.user.name,
          className: child.fullClass,
          admissionNumber: child.admissionNumber
        },
        academics: {
          overallAverage: subjects.reduce((sum, s) => sum + s.average, 0) / subjects.length || 0,
          subjects,
          recentRecords: academicRecords.slice(0, 5)
        },
        attendance: {
          rate: attendanceRate,
          records: attendance.slice(0, 10)
        },
        fees: fee ? {
          amount: fee.balance,
          dueDate: fee.dueDate,
          status: fee.status
        } : null,
        alerts: alerts
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get child dashboard',
      error: error.message
    });
  }
};

// @desc    Report absence
// @route   POST /api/parents/report-absence
// @access  Private/Parent
const reportAbsence = async (req, res) => {
  try {
    const { childId, date, reason } = req.body;

    const parent = await Parent.findOne({ user: req.user.id });
    if (!parent.children.includes(childId)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this child'
      });
    }

    const attendance = await Attendance.findOneAndUpdate(
      { studentId: childId, date: new Date(date) },
      {
        studentId: childId,
        date: new Date(date),
        status: 'absent',
        reason,
        markedBy: parent.user
      },
      { upsert: true, new: true }
    );

    // Notify teachers
    const student = await Student.findById(childId).populate('user');
    const Teacher = require('../models/Teacher');
    const teachers = await Teacher.find({ 
      'subjects.classes': student.className 
    }).populate('user');

    for (const teacher of teachers) {
      await Alert.create({
        userId: teacher.user._id,
        type: 'attendance',
        severity: 'info',
        title: 'Absence Reported',
        message: `${student.user.name} will be absent on ${date}. Reason: ${reason}`
      });
    }

    res.json({
      success: true,
      message: 'Absence reported successfully',
      data: attendance
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to report absence',
      error: error.message
    });
  }
};

// @desc    Make payment
// @route   POST /api/parents/pay-fees
// @access  Private/Parent
const payFees = async (req, res) => {
  try {
    const { childId, amount, method, reference } = req.body;

    const parent = await Parent.findOne({ user: req.user.id });
    if (!parent.children.includes(childId)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this child'
      });
    }

    // Find or create fee record
    let fee = await Fee.findOne({ 
      studentId: childId, 
      status: { $ne: 'paid' } 
    });

    if (!fee) {
      const term = timeService.getAcademicTerm();
      fee = await Fee.create({
        studentId: childId,
        term: term.term,
        year: term.year,
        totalAmount: 5000,
        dueDate: new Date(term.year, term.term === 'Term 1' ? 3 : term.term === 'Term 2' ? 7 : 11, 15)
      });
    }

    // Create payment record
    const payment = await Payment.create({
      studentId: childId,
      parentId: parent._id,
      feeId: fee._id,
      amount,
      method,
      reference,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Payment recorded. Awaiting verification.',
      data: payment
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process payment',
      error: error.message
    });
  }
};

module.exports = {
  getProfile,
  getChildDashboard,
  reportAbsence,
  payFees
};
