module.exports = {
  jwt: {
    secret: process.env.JWT_SECRET,
    expire: process.env.JWT_EXPIRE || '30d',
  },
  
  password: {
    minLength: 6,
    requireNumber: true,
    requireSpecial: false,
  },
  
  session: {
    secret: process.env.SESSION_SECRET,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
  
  roles: {
    ADMIN: 'admin',
    TEACHER: 'teacher',
    PARENT: 'parent',
    STUDENT: 'student',
  },
  
  permissions: {
    ADMIN: [
      'manage_all',
      'manage_teachers',
      'manage_students',
      'manage_classes',
      'view_financial',
      'manage_duty',
      'approve_teachers'
    ],
    TEACHER: [
      'manage_marks',
      'manage_attendance',
      'add_comments',
      'view_class_students',
      'upload_csv',
      'view_own_duty',
      'check_in_duty'
    ],
    PARENT: [
      'view_child_academics',
      'view_child_attendance',
      'view_fees',
      'make_payment',
      'report_absence',
      'view_duty'
    ],
    STUDENT: [
      'view_own_grades',
      'view_own_attendance',
      'access_materials',
      'chat_ai',
      'chat_peers',
      'view_duty'
    ],
  },
};
