// Role-based access control
const roles = {
  adminOnly: (req, res, next) => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }
    next();
  },

  teacherOnly: (req, res, next) => {
    if (!['admin', 'teacher'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Teacher only.'
      });
    }
    next();
  },

  parentOnly: (req, res, next) => {
    if (!['admin', 'parent'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Parent only.'
      });
    }
    next();
  },

  studentOnly: (req, res, next) => {
    if (!['admin', 'student'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Student only.'
      });
    }
    next();
  },

  anyOf: (...allowedRoles) => {
    return (req, res, next) => {
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Requires one of: ${allowedRoles.join(', ')}`
        });
      }
      next();
    };
  }
};

module.exports = roles;
