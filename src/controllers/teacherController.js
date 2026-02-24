const Teacher = require('../models/Teacher');
const User = require('../models/User');
const Student = require('../models/Student');
const AcademicRecord = require('../models/AcademicRecord');
const Attendance = require('../models/Attendance');
const timeService = require('../services/timeService');

// @desc    Get teacher profile
// @route   GET /api/teachers/profile
// @access  Private/Teacher
const getProfile = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id })
      .populate('user', 'name email phone');

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher profile not found'
      });
    }

    res.json({
      success: true,
      data: teacher
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get profile',
      error: error.message
    });
  }
};

// @desc    Get class students
// @route   GET /api/teachers/my-class
// @access  Private/Teacher
const getMyClass = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user.id });
    
    if (!teacher.isClassTeacher) {
      return res.status(403).json({
        success: false,
        message: 'You are not a class teacher'
      });
    }

    const students = await Student.find({
      className: teacher.isClassTeacher.className,
      stream: teacher.isClassTeacher.stream,
      status: 'active'
    }).populate('user', 'name');

    res.json({
      success: true,
      data: {
        className: teacher.isClassTeacher.className,
        stream: teacher.isClassTeacher.stream,
        totalStudents: students.length,
        students
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get class',
      error: error.message
    });
  }
};

// @desc    Add marks
// @route   POST /api/teachers/marks
// @access  Private/Teacher
const addMarks = async (req, res) => {
  try {
    const { studentId, subject, assessmentType, score, assessmentName } = req.body;

    const teacher = await Teacher.findOne({ user: req.user.id });
    
    const term = timeService.getAcademicTerm();

    const record = await AcademicRecord.create({
      studentId,
      term: term.term,
      year: term.year,
      subject,
      assessmentType,
      assessmentName: assessmentName || `${subject} ${assessmentType}`,
      score,
      teacherId: teacher._id,
      date: timeService.now()
    });

    // Check for alerts
    if (score < 40) {
      const Alert = require('../models/Alert');
      const student = await Student.findById(studentId).populate('user');
      
      await Alert.create({
        userId: student.user._id,
        type: 'academic',
        severity: 'critical',
        title: 'Low Score Alert',
        message: `You scored ${score}% in ${subject}`
      });

      // Alert parents
      for (const parentId of student.parentIds) {
        const parent = await Parent.findById(parentId).populate('user');
        if (parent) {
          await Alert.create({
            userId: parent.user._id,
            type: 'academic',
            severity: 'critical',
            title: `Academic Alert: ${student.user.name}`,
            message: `${student.user.name} scored ${score}% in ${subject}`
          });
        }
      }
    }

    res.status(201).json({
      success: true,
      message: 'Marks added successfully',
      data: record
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to add marks',
      error: error.message
    });
  }
};

// @desc    Take attendance
// @route   POST /api/teachers/attendance
// @access  Private/Teacher
const takeAttendance = async (req, res) => {
  try {
    const { attendance } = req.body; // Array of { studentId, status, reason }

    const teacher = await Teacher.findOne({ user: req.user.id });
    const date = timeService.now();
    const results = [];

    for (const item of attendance) {
      try {
        const record = await Attendance.findOneAndUpdate(
          { studentId: item.studentId, date: { $gte: new Date(date.setHours(0,0,0,0)) } },
          {
            studentId: item.studentId,
            date,
            status: item.status,
            reason: item.reason,
            markedBy: teacher._id
          },
          { upsert: true, new: true }
        );
        results.push(record);
      } catch (err) {
        // Skip duplicates
      }
    }

    res.json({
      success: true,
      message: `Attendance recorded for ${results.length} students`,
      data: results
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to take attendance',
      error: error.message
    });
  }
};

module.exports = {
  getProfile,
  getMyClass,
  addMarks,
  takeAttendance
};
