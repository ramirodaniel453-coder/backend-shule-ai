const { body, param, query, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

// Validation rules
const rules = {
  // Auth validation
  login: [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required')
  ],

  teacherSignup: [
    body('name').notEmpty().withMessage('Name required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be 6+ characters')
  ],

  // Student validation
  createStudent: [
    body('name').notEmpty().withMessage('Name required'),
    body('className').isIn(['Form 1', 'Form 2', 'Form 3', 'Form 4']).withMessage('Valid class required'),
    body('dateOfBirth').isISO8601().withMessage('Valid date required'),
    body('gender').isIn(['male', 'female', 'other']).withMessage('Valid gender required')
  ],

  // Marks validation
  addMarks: [
    body('studentId').isMongoId().withMessage('Valid student ID required'),
    body('subject').notEmpty().withMessage('Subject required'),
    body('score').isInt({ min: 0, max: 100 }).withMessage('Score must be 0-100'),
    body('assessmentType').isIn(['cat', 'exam', 'assignment', 'project']).withMessage('Valid assessment type required')
  ],

  // Attendance validation
  takeAttendance: [
    body('attendance').isArray().withMessage('Attendance array required'),
    body('attendance.*.studentId').isMongoId(),
    body('attendance.*.status').isIn(['present', 'absent', 'late', 'sick'])
  ],

  // Payment validation
  makePayment: [
    body('childId').isMongoId().withMessage('Valid child ID required'),
    body('amount').isInt({ min: 1 }).withMessage('Valid amount required'),
    body('method').isIn(['mpesa', 'bank', 'cash']).withMessage('Valid payment method required'),
    body('reference').notEmpty().withMessage('Payment reference required')
  ],

  // ID validation
  mongoId: [
    param('id').isMongoId().withMessage('Invalid ID format')
  ],

  // Pagination
  pagination: [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
  ]
};

module.exports = {
  validate,
  rules
};
