const Student = require('../models/Student');
const User = require('../models/User');
const AcademicRecord = require('../models/AcademicRecord');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const timeService = require('../services/timeService');

// @desc    Get all students
// @route   GET /api/students
// @access  Private/Teacher/Admin
const getStudents = async (req, res) => {
  try {
    console.log('📋 getStudents called');
    const { class: className, status = 'active' } = req.query;

    const query = { status };
    if (className) {
      query.className = className;
    }

    const students = await Student.find(query)
      .populate('user', 'name email phone')
      .populate('parentIds', 'parentId relationship')
      .sort('className stream');

    res.json({
      success: true,
      data: students
    });
  } catch (error) {
    console.error('❌ getStudents error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get students',
      error: error.message
    });
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private
const getStudent = async (req, res) => {
  try {
    console.log('👤 getStudent called for id:', req.params.id);
    const student = await Student.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('parentIds', 'parentId relationship')
      .populate({
        path: 'parentIds',
        populate: { path: 'user', select: 'name email phone' }
      });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Get academic records
    const academicRecords = await AcademicRecord.find({ studentId: student._id })
      .sort('-date')
      .limit(10)
      .populate('teacherId', 'subjects');

    // Get attendance
    const attendance = await Attendance.find({ studentId: student._id })
      .sort('-date')
      .limit(30);

    // Calculate averages
    const averageScore = academicRecords.length > 0
      ? academicRecords.reduce((sum, r) => sum + r.score, 0) / academicRecords.length
      : 0;

    const attendanceRate = attendance.length > 0
      ? (attendance.filter(a => a.status === 'present').length / attendance.length) * 100
      : 0;

    res.json({
      success: true,
      data: {
        ...student.toObject(),
        academicRecords,
        attendance,
        averageScore: Math.round(averageScore),
        attendanceRate: Math.round(attendanceRate)
      }
    });
  } catch (error) {
    console.error('❌ getStudent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get student',
      error: error.message
    });
  }
};

// @desc    Create student
// @route   POST /api/students
// @access  Private/Admin
const createStudent = async (req, res) => {
  try {
    console.log('➕ createStudent called with body:', req.body);
    const { name, email, password, phone, className, stream, dateOfBirth, gender } = req.body;

    // Create user
    const user = await User.create({
      name,
      email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@student.school.com`,
      password: password || 'Student123!',
      role: 'student',
      phone
    });

    // Create student
    const student = await Student.create({
      user: user._id,
      className,
      stream,
      dateOfBirth,
      gender
    });

    // Create fee record
    const term = timeService.getCurrentTerm();
    await Fee.create({
      studentId: student._id,
      term: term.term,
      year: term.year,
      totalAmount: 5000,
      dueDate: new Date(term.year, term.term === 'Term 1' ? 3 : term.term === 'Term 2' ? 7 : 11, 15)
    });

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: {
        ...student.toObject(),
        user: user.getPublicProfile(),
        admissionNumber: student.admissionNumber
      }
    });
  } catch (error) {
    console.error('❌ createStudent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create student',
      error: error.message
    });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private/Admin
const updateStudent = async (req, res) => {
  try {
    console.log('✏️ updateStudent called for id:', req.params.id);
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const updates = req.body;
    Object.keys(updates).forEach(key => {
      if (key !== 'user' && key !== '_id') {
        student[key] = updates[key];
      }
    });

    await student.save();

    res.json({
      success: true,
      message: 'Student updated successfully',
      data: student
    });
  } catch (error) {
    console.error('❌ updateStudent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update student',
      error: error.message
    });
  }
};

// @desc    Delete student (deactivate)
// @route   DELETE /api/students/:id
// @access  Private/Admin
const deleteStudent = async (req, res) => {
  try {
    console.log('🗑️ deleteStudent called for id:', req.params.id);
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    student.status = 'inactive';
    await student.save();

    await User.findByIdAndUpdate(student.user, { isActive: false });

    res.json({
      success: true,
      message: 'Student deactivated successfully'
    });
  } catch (error) {
    console.error('❌ deleteStudent error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete student',
      error: error.message
    });
  }
};

// @desc    Get student performance
// @route   GET /api/students/:id/performance
// @access  Private
const getStudentPerformance = async (req, res) => {
  try {
    console.log('📊 getStudentPerformance called for id:', req.params.id);
    const studentId = req.params.id;

    const records = await AcademicRecord.find({ studentId })
      .sort('-date')
      .populate('teacherId', 'user subjects')
      .populate({
        path: 'teacherId',
        populate: { path: 'user', select: 'name' }
      });

    // Group by subject
    const bySubject = {};
    records.forEach(record => {
      if (!bySubject[record.subject]) {
        bySubject[record.subject] = [];
      }
      bySubject[record.subject].push(record);
    });

    const subjectAverages = Object.entries(bySubject).map(([subject, scores]) => ({
      subject,
      average: scores.reduce((sum, s) => sum + s.score, 0) / scores.length,
      count: scores.length,
      trend: calculateTrend(scores.map(s => s.score))
    }));

    const overallAverage = records.length > 0
      ? records.reduce((sum, r) => sum + r.score, 0) / records.length
      : 0;

    res.json({
      success: true,
      data: {
        overallAverage: Math.round(overallAverage),
        subjectAverages,
        recentRecords: records.slice(0, 10),
        totalAssessments: records.length
      }
    });
  } catch (error) {
    console.error('❌ getStudentPerformance error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get performance',
      error: error.message
    });
  }
};

// Helper function
const calculateTrend = (scores) => {
  if (scores.length < 3) return 'stable';
  const first = scores[0];
  const last = scores[scores.length - 1];
  if (last > first + 5) return 'improving';
  if (last < first - 5) return 'declining';
  return 'stable';
};

// ✅ CRITICAL - EXPORT ALL FUNCTIONS!
module.exports = {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentPerformance
};