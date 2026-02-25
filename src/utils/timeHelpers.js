const moment = require('moment-timezone');

const timeHelpers = {
  // Format date
  formatDate(date, format = 'DD/MM/YYYY') {
    return moment(date).format(format);
  },

  // Format time
  formatTime(date, format = 'HH:mm') {
    return moment(date).format(format);
  },

  // Get start of day
  startOfDay(date) {
    return moment(date).startOf('day').toDate();
  },

  // Get end of day
  endOfDay(date) {
    return moment(date).endOf('day').toDate();
  },

  // Add days
  addDays(date, days) {
    return moment(date).add(days, 'days').toDate();
  },

  // Difference in days
  daysBetween(start, end) {
    return moment(end).diff(moment(start), 'days');
  },

  // Check if date is today
  isToday(date) {
    return moment(date).isSame(moment(), 'day');
  },

  // Get age from birthdate
  getAge(birthDate) {
    return moment().diff(moment(birthDate), 'years');
  },

  // Convert to timezone
  toTimezone(date, timezone) {
    return moment(date).tz(timezone).toDate();
  }
};

module.exports = timeHelpers;
