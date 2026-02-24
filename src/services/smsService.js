let client = null;

try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    const twilio = require('twilio');
    client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
} catch (error) {
  console.warn('SMS service not configured');
}

const sendSMS = async ({ to, message }) => {
  if (!client) {
    console.log('SMS would be sent:', { to, message });
    return { success: true, simulated: true };
  }

  try {
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to
    });
    return { success: true, sid: result.sid };
  } catch (error) {
    console.error('SMS error:', error);
    throw error;
  }
};

module.exports = { sendSMS };
