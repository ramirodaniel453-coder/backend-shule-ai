const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { stringify } = require('csv-stringify');
const Student = require('../models/Student');
const User = require('../models/User');
const AcademicRecord = require('../models/AcademicRecord');
const Attendance = require('../models/Attendance');
const UploadLog = require('../models/UploadLog');
const timeService = require('../services/timeService');

// @desc    Upload students CSV
// @route   POST /api/upload/students
// @access  Private/Teacher/Admin
const uploadStudents = async (req, res) => {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const file = req.files.file;
    const filePath = path.join(__dirname, '../../uploads', `${Date.now()}-${file.name}`);
    
    await file.mv(filePath);

    const results = [];
    const errors = [];
    let processed = 0;
    let created = 0;

    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', resolve)
        .on('error', reject);
    });

    for (const row of results) {
      processed++;
      try {
        // Validate required fields
        if (!row.name || !row.className) {
          errors.push({ row: processed, message: 'Missing required fields' });
          continue;
        }

        // Create user
        const user = await User.create({
          name: row.name,
          email: row.email || `${row.name.toLowerCase().replace(/\s+/g, '.')}@student.school.com`,
          password: 'Student123!',
          role: 'student',
          phone: row.phone || ''
        });

        // Create student
        await Student.create({
          user: user._id,
          className: row.className,
          stream: row.stream,
          dateOfBirth: row.dateOfBirth || new Date('2010-01-01'),
          gender: row.gender || 'other'
        });

        created++;

      } catch (error) {
        errors.push({ row: processed, message: error.message });
      }
    }

    // Clean up
    fs.unlinkSync(filePath);

    // Log upload
    await UploadLog.create({
      type: 'students',
      filename: file.name,
      uploadedBy: req.user.id,
      stats: { processed, created, errors: errors.length },
      errors
    });

    res.json({
      success: true,
      message: `Processed ${processed} rows. Created: ${created}, Errors: ${errors.length}`,
      data: { processed, created, errors }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process CSV',
      error: error.message
    });
  }
};

// @desc    Upload marks CSV
// @route   POST /api/upload/marks
// @access  Private/Teacher
const uploadMarks = async (req, res) => {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const file = req.files.file;
    const filePath = path.join(__dirname, '../../uploads', `${Date.now()}-${file.name}`);
    
    await file.mv(filePath);

    const results = [];
    const errors = [];
    let processed = 0;
    let created = 0;

    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', resolve)
        .on('error', reject);
    });

    const teacher = await Teacher.findOne({ user: req.user.id });
    const term = timeService.getAcademicTerm();

    for (const row of results) {
      processed++;
      try {
        // Find student by admission number
        const student = await Student.findOne({ admissionNumber: row.admissionNumber });
        if (!student) {
          errors.push({ row: processed, message: 'Student not found' });
          continue;
        }

        await AcademicRecord.create({
          studentId: student._id,
          term: term.term,
          year: term.year,
          subject: row.subject,
          assessmentType: row.assessmentType || 'exam',
          assessmentName: row.assessmentName || `${row.subject} Exam`,
          score: parseFloat(row.score),
          teacherId: teacher._id,
          date: row.date ? new Date(row.date) : timeService.now()
        });

        created++;

      } catch (error) {
        errors.push({ row: processed, message: error.message });
      }
    }

    fs.unlinkSync(filePath);

    await UploadLog.create({
      type: 'marks',
      filename: file.name,
      uploadedBy: req.user.id,
      stats: { processed, created, errors: errors.length },
      errors
    });

    res.json({
      success: true,
      message: `Processed ${processed} rows. Created: ${created}, Errors: ${errors.length}`,
      data: { processed, created, errors }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to process CSV',
      error: error.message
    });
  }
};

// @desc    Download template
// @route   GET /api/upload/template/:type
// @access  Private
const downloadTemplate = (req, res) => {
  const { type } = req.params;
  
  const templates = {
    students: {
      filename: 'student_template.csv',
      content: 'name,email,phone,className,stream,dateOfBirth,gender\nJohn Doe,,,Form 1,,2010-01-01,male\nJane Smith,,,Form 1,East,2010-02-15,female'
    },
    marks: {
      filename: 'marks_template.csv',
      content: 'admissionNumber,subject,score,assessmentType,assessmentName,date\nADM/2024/0001,Mathematics,78,exam,Form 1 Exam,2024-02-15\nADM/2024/0002,English,85,exam,Form 1 Exam,2024-02-15'
    },
    attendance: {
      filename: 'attendance_template.csv',
      content: 'admissionNumber,date,status,reason\nADM/2024/0001,2024-02-15,present,\nADM/2024/0002,2024-02-15,absent,Sick'
    }
  };

  const template = templates[type];
  if (!template) {
    return res.status(404).json({
      success: false,
      message: 'Template not found'
    });
  }

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=${template.filename}`);
  res.send(template.content);
};

module.exports = {
  uploadStudents,
  uploadMarks,
  downloadTemplate
};