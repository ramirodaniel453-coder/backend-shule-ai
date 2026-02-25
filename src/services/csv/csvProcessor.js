const fs = require('fs');
const csv = require('csv-parser');
const { stringify } = require('csv-stringify');

class CSVProcessor {
  constructor() {
    this.results = [];
    this.errors = [];
  }

  async parse(filePath) {
    return new Promise((resolve, reject) => {
      const results = [];
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => resolve(results))
        .on('error', reject);
    });
  }

  validateStudentRow(row) {
    const errors = [];
    if (!row.name) errors.push('Name required');
    if (!row.className) errors.push('Class required');
    return errors;
  }

  validateMarksRow(row) {
    const errors = [];
    if (!row.admissionNumber) errors.push('Admission number required');
    if (!row.subject) errors.push('Subject required');
    if (!row.score) errors.push('Score required');
    return errors;
  }

  async generateTemplate(type) {
    const templates = {
      students: [
        ['name', 'email', 'phone', 'className', 'stream', 'dateOfBirth', 'gender'],
        ['John Doe', '', '0712345678', 'Form 1', 'East', '2010-01-01', 'male']
      ],
      marks: [
        ['admissionNumber', 'subject', 'score', 'assessmentType', 'date'],
        ['ADM/2024/0001', 'Mathematics', '78', 'exam', '2024-02-15']
      ]
    };

    return templates[type] || [];
  }
}

module.exports = CSVProcessor;
