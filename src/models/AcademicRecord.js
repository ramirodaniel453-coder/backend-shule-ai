const mongoose = require('mongoose');

const academicRecordSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  term: {
    type: String,
    enum: ['Term 1', 'Term 2', 'Term 3'],
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  subject: {
    type: String,
    required: true
  },
  assessmentType: {
    type: String,
    enum: ['cat', 'exam', 'assignment', 'project'],
    required: true
  },
  assessmentName: String,
  score: {
    type: Number,
    min: 0,
    max: 100,
    required: true
  },
  grade: String,
  points: Number,
  remarks: String,
  teacherId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Teacher',
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

academicRecordSchema.pre('save', function(next) {
  const score = this.score;
  
  if (score >= 80) {
    this.grade = 'A';
    this.points = 12;
  } else if (score >= 75) {
    this.grade = 'A-';
    this.points = 11;
  } else if (score >= 70) {
    this.grade = 'B+';
    this.points = 10;
  } else if (score >= 65) {
    this.grade = 'B';
    this.points = 9;
  } else if (score >= 60) {
    this.grade = 'B-';
    this.points = 8;
  } else if (score >= 55) {
    this.grade = 'C+';
    this.points = 7;
  } else if (score >= 50) {
    this.grade = 'C';
    this.points = 6;
  } else if (score >= 45) {
    this.grade = 'C-';
    this.points = 5;
  } else if (score >= 40) {
    this.grade = 'D+';
    this.points = 4;
  } else {
    this.grade = 'E';
    this.points = 0;
  }
  
  next();
});

academicRecordSchema.index({ studentId: 1, term: 1, year: 1 });

module.exports = mongoose.model('AcademicRecord', academicRecordSchema);
