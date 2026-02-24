const nodemailer = require('nodemailer');

let transporter = null;

try {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: process.env.EMAIL_PORT === '465',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
} catch (error) {
  console.warn('Email service not configured');
}

const templates = {
  welcome: (data) => ({
    subject: 'Welcome to ShuleAI!',
    html: `
      <h1>Welcome to ShuleAI, ${data.name}!</h1>
      <p>Your account has been created successfully.</p>
      <p>You can now log in to access your dashboard.</p>
      <p>Best regards,<br>ShuleAI Team</p>
    `
  }),
  
  'payment-confirmation': (data) => ({
    subject: 'Payment Confirmed',
    html: `
      <h1>Payment Successful!</h1>
      <p>Dear ${data.name},</p>
      <p>Your payment of KES ${data.amount} has been confirmed.</p>
      <p>Reference: ${data.reference}</p>
      <p>Thank you for choosing ShuleAI!</p>
    `
  })
};

const sendEmail = async ({ to, subject, template, data }) => {
  if (!transporter) {
    console.log('Email would be sent:', { to, subject, data });
    return { success: true, simulated: true };
  }

  try {
    let emailContent = template && templates[template] ? templates[template](data) : { subject, html: data.message };

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject: emailContent.subject,
      html: emailContent.html
    };

    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
};

module.exports = { sendEmail };
