const Alert = require('../models/Alert');
const { sendEmail } = require('./emailService');
const { sendSMS } = require('./smsService');

const createAlert = async ({
  userId,
  type,
  severity,
  title,
  message,
  data = {}
}) => {
  try {
    const alert = await Alert.create({
      userId,
      type,
      severity,
      title,
      message,
      data
    });

    // Get user preferences
    const User = require('../models/User');
    const user = await User.findById(userId);

    // Send email if enabled
    if (user?.preferences?.notifications?.email && user.email) {
      await sendEmail({
        to: user.email,
        subject: title,
        data: { message }
      }).catch(e => console.error('Email failed:', e));
    }

    // Send SMS if enabled
    if (user?.preferences?.notifications?.sms && user.phone) {
      await sendSMS({
        to: user.phone,
        message: `${title}: ${message}`
      }).catch(e => console.error('SMS failed:', e));
    }

    // WebSocket notification
    if (global.io) {
      global.io.to(`user-${userId}`).emit('alert', alert);
    }

    return alert;
  } catch (error) {
    console.error('Alert creation error:', error);
    return null;
  }
};

module.exports = { createAlert };
