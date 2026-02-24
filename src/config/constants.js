module.exports = {
  SCHOOL_TYPES: {
    primary: 'Primary School',
    secondary: 'Secondary School',
    combined: 'Combined School'
  },
  
  SCHOOL_SYSTEMS: {
    '844': '8-4-4 System',
    'cbc': 'Competency Based Curriculum',
    'british': 'British Curriculum',
    'american': 'American Curriculum'
  },
  
  CLASSES: {
    primary: ['PP1', 'PP2', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8'],
    secondary: ['Form 1', 'Form 2', 'Form 3', 'Form 4']
  },
  
  TERMS: ['Term 1', 'Term 2', 'Term 3'],
  
  ASSESSMENT_TYPES: ['test', 'exam', 'assignment', 'project', 'quiz', 'cat'],
  
  ATTENDANCE_STATUS: ['present', 'absent', 'late', 'sick', 'holiday'],
  
  ALERT_TYPES: ['academic', 'attendance', 'fee', 'system', 'improvement', 'duty'],
  
  ALERT_SEVERITY: ['critical', 'warning', 'info', 'success'],
  
  PAYMENT_METHODS: ['mpesa', 'bank', 'cash', 'card'],
  
  PAYMENT_PLANS: {
    basic: { name: 'Basic Access', price: 5000 },
    premium: { name: 'Premium Access', price: 10000 },
    ultimate: { name: 'Ultimate Access', price: 15000 }
  },
  
  DUTY_TYPES: {
    morning: { start: '07:30', end: '08:30' },
    lunch: { start: '12:30', end: '14:00' },
    afternoon: { start: '15:30', end: '16:30' },
    gate: { start: '07:00', end: '08:30' },
    dining: { start: '12:00', end: '14:00' }
  },
  
  APPROVAL_STATUS: ['pending', 'approved', 'rejected'],
  
  ID_PREFIXES: {
    student: 'STU',
    teacher: 'TCH',
    parent: 'PAR',
    admin: 'ADM'
  }
};
