const validators = {
  // Email validation
  isEmail: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  // Phone validation (Kenyan format)
  isKenyanPhone: (phone) => {
    const re = /^(0|254|\+254)[71]\d{8}$/;
    return re.test(phone);
  },

  // Admission number validation
  isAdmissionNumber: (num) => {
    const re = /^ADM\/\d{4}\/\d{4}$/;
    return re.test(num);
  },

  // Score validation
  isValidScore: (score) => {
    return !isNaN(score) && score >= 0 && score <= 100;
  },

  // Class validation
  isValidClass: (className) => {
    const validClasses = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
    return validClasses.includes(className);
  },

  // Date validation
  isValidDate: (date) => {
    return !isNaN(new Date(date).getTime());
  },

  // Required fields
  hasRequiredFields: (obj, fields) => {
    return fields.every(field => obj[field] && obj[field].toString().trim() !== '');
  },

  // Password strength
  isStrongPassword: (password) => {
    return password.length >= 6;
  },

  // MongoDB ID
  isMongoId: (id) => {
    return /^[0-9a-fA-F]{24}$/.test(id);
  }
};

module.exports = validators;
