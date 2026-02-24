const timeService = require('../services/timeService');

const addTimeHeaders = (req, res, next) => {
  res.setHeader('X-Server-Time', timeService.now().toISOString());
  res.setHeader('X-Server-Date', timeService.today());
  next();
};

const validateDateParams = (req, res, next) => {
  const dateParams = ['date', 'startDate', 'endDate'];
  
  for (const param of dateParams) {
    if (req.query[param]) {
      const parsed = timeService.parseDate(req.query[param]);
      if (!parsed) {
        return res.status(400).json({
          success: false,
          message: `Invalid date format for ${param}`
        });
      }
      req.query[param] = parsed;
    }
  }
  
  next();
};

module.exports = { addTimeHeaders, validateDateParams };
