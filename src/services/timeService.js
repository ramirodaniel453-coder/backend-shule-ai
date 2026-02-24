const timeSync = require('../config/timeSync');
const moment = require('moment-timezone');

class TimeService {
  constructor() {
    this.timeSync = timeSync;
    this.timezone = process.env.TIMEZONE || 'Africa/Nairobi';
  }

  now() {
    return this.timeSync.getCurrentTime();
  }

  today() {
    return this.timeSync.getCurrentDate();
  }

  format(date, format = 'full') {
    return this.timeSync.formatDate(date, format);
  }

  getCurrentTerm() {
    return this.timeSync.getAcademicTerm();
  }

  getAcademicYear() {
    return this.timeSync.getAcademicYear();
  }

  getTimezoneInfo() {
    return {
      timezone: this.timezone,
      offset: moment.tz(this.timezone).utcOffset() / 60,
      name: moment.tz.zone(this.timezone)?.name
    };
  }

  parseDate(dateStr) {
    if (!dateStr) return null;

    // Try various formats
    const formats = [
      'YYYY-MM-DD',
      'DD/MM/YYYY',
      'MM/DD/YYYY',
      'DD-MM-YYYY',
      'YYYY/MM/DD'
    ];

    for (const format of formats) {
      const parsed = moment(dateStr, format, true);
      if (parsed.isValid()) {
        return parsed.toDate();
      }
    }

    // Try timestamp
    const timestamp = parseInt(dateStr);
    if (!isNaN(timestamp) && timestamp > 1000000000000) {
      return new Date(timestamp);
    }

    return null;
  }

  isWithinRange(date, start, end) {
    const checkDate = new Date(date);
    const startDate = new Date(start);
    const endDate = new Date(end);
    return checkDate >= startDate && checkDate <= endDate;
  }

  getDateRange(period) {
    const now = this.now();
    const m = moment(now).tz(this.timezone);

    switch(period) {
      case 'today':
        return {
          start: m.startOf('day').toDate(),
          end: m.endOf('day').toDate()
        };
      case 'thisWeek':
        return {
          start: m.startOf('week').toDate(),
          end: m.endOf('week').toDate()
        };
      case 'thisMonth':
        return {
          start: m.startOf('month').toDate(),
          end: m.endOf('month').toDate()
        };
      case 'thisTerm':
        const term = this.getCurrentTerm();
        return {
          start: new Date(term.year, term.term === 'Term 1' ? 0 : term.term === 'Term 2' ? 4 : 8, 1),
          end: new Date(term.year, term.term === 'Term 1' ? 3 : term.term === 'Term 2' ? 7 : 11, 30)
        };
      default:
        return null;
    }
  }
}

module.exports = new TimeService();