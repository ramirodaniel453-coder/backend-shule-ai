const AcademicRecord = require('../models/AcademicRecord');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const timeService = require('../services/timeService');

// @desc    Get student analytics
// @route   GET /api/analytics/student/:studentId
// @access  Private
const getStudentAnalytics = async (req, res) => {
  try {
    const { studentId } = req.params;

    const student = await Student.findById(studentId).populate('user', 'name');
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const records = await AcademicRecord.find({ studentId }).sort('date');

    const subjects = {};
    records.forEach(record => {
      if (!subjects[record.subject]) {
        subjects[record.subject] = {
          scores: [],
          assessments: []
        };
      }
      subjects[record.subject].scores.push(record.score);
      subjects[record.subject].assessments.push(record);
    });

    const subjectAverages = Object.entries(subjects).map(([name, data]) => ({
      subject: name,
      average: data.scores.reduce((a, b) => a + b, 0) / data.scores.length,
      trend: calculateTrend(data.scores),
      assessments: data.assessments.length
    }));

    const allScores = records.map(r => r.score);
    const overallAverage = allScores.length > 0 
      ? allScores.reduce((a, b) => a + b, 0) / allScores.length 
      : 0;

    const attendance = await Attendance.find({ studentId });
    const attendanceRate = attendance.length > 0
      ? (attendance.filter(a => a.status === 'present').length / attendance.length) * 100
      : 0;

    res.json({
      success: true,
      data: {
        student: student.user.name,
        class: student.fullClass,
        overallAverage: overallAverage.toFixed(1),
        attendanceRate: attendanceRate.toFixed(1),
        subjectAverages,
        totalAssessments: records.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get analytics',
      error: error.message
    });
  }
};

// @desc    Get class analytics
// @route   GET /api/analytics/class/:className
// @access  Private/Teacher/Admin
const getClassAnalytics = async (req, res) => {
  try {
    const { className } = req.params;
    const { term, year } = req.query;

    const currentTerm = term || timeService.getCurrentTerm().term;
    const currentYear = year || timeService.getCurrentTerm().year;

    const students = await Student.find({ className, status: 'active' })
      .populate('user', 'name');

    const records = await AcademicRecord.find({
      studentId: { $in: students.map(s => s._id) },
      term: currentTerm,
      year: currentYear
    });

    const subjectData = {};
    records.forEach(record => {
      if (!subjectData[record.subject]) {
        subjectData[record.subject] = {
          total: 0,
          count: 0,
          scores: []
        };
      }
      subjectData[record.subject].total += record.score;
      subjectData[record.subject].count++;
      subjectData[record.subject].scores.push(record.score);
    });

    const subjectAverages = Object.entries(subjectData).map(([name, data]) => ({
      subject: name,
      average: data.total / data.count,
      distribution: calculateDistribution(data.scores)
    }));

    res.json({
      success: true,
      data: {
        className,
        term: currentTerm,
        year: currentYear,
        totalStudents: students.length,
        subjectAverages,
        classAverage: subjectAverages.reduce((sum, s) => sum + s.average, 0) / subjectAverages.length || 0
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get class analytics',
      error: error.message
    });
  }
};

// Helper functions
const calculateTrend = (scores) => {
  if (scores.length < 3) return 'stable';
  const first = scores[0];
  const last = scores[scores.length - 1];
  if (last > first + 5) return 'improving';
  if (last < first - 5) return 'declining';
  return 'stable';
};

const calculateDistribution = (scores) => {
  const dist = { A: 0, B: 0, C: 0, D: 0, E: 0 };
  scores.forEach(score => {
    if (score >= 80) dist.A++;
    else if (score >= 65) dist.B++;
    else if (score >= 50) dist.C++;
    else if (score >= 40) dist.D++;
    else dist.E++;
  });
  return dist;
};

module.exports = {
  getStudentAnalytics,
  getClassAnalytics
};
