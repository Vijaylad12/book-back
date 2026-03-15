const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

const getTransporter = () => {
  if (transporter) return transporter;

  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    // No SMTP configured — log emails to console instead
    console.log('[Email] SMTP not configured — emails will be logged to console');
    return null;
  }

  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: false,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });

  return transporter;
};

const sendEmail = async (to, subject, html) => {
  const transport = getTransporter();

  const mailOptions = {
    from: `"Book Library" <${env.smtp.from}>`,
    to,
    subject,
    html,
  };

  if (!transport) {
    console.log('\n═══════════════════════════════════════');
    console.log('📧 EMAIL (Dev Mode)');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${html}`);
    console.log('═══════════════════════════════════════\n');
    return { messageId: 'dev-mode' };
  }

  return await transport.sendMail(mailOptions);
};

const sendOTPEmail = async (email, otp) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #6C63FF;">📚 Book Library - Verify Your Account</h2>
      <p>Your OTP verification code is:</p>
      <div style="background: #f5f5f5; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #6C63FF;">${otp}</span>
      </div>
      <p style="color: #888;">This code expires in 10 minutes. Do not share it with anyone.</p>
    </div>
  `;
  return sendEmail(email, 'Verify Your Account - Book Library', html);
};

const sendRentalEmail = async (email, bookTitle, status) => {
  const statusMessages = {
    confirmed: { emoji: '✅', title: 'Rental Confirmed', body: `Your rental for "${bookTitle}" has been confirmed.` },
    dispatched: { emoji: '📦', title: 'Book Dispatched', body: `"${bookTitle}" has been dispatched and is on its way to you!` },
    return_initiated: { emoji: '🔄', title: 'Return Initiated', body: `Your return request for "${bookTitle}" has been received.` },
    completed: { emoji: '🎉', title: 'Return Completed', body: `"${bookTitle}" has been received. Thank you for returning the book!` },
  };

  const msg = statusMessages[status] || { emoji: '📖', title: 'Rental Update', body: `Update on your rental of "${bookTitle}".` };

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #6C63FF;">${msg.emoji} ${msg.title}</h2>
      <p>${msg.body}</p>
      <p style="color: #888; margin-top: 20px;">— Book Library Team</p>
    </div>
  `;
  return sendEmail(email, `${msg.title} - Book Library`, html);
};

const sendAuthorStatusEmail = async (email, name, status) => {
  const isApproved = status === 'approved';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
      <h2 style="color: ${isApproved ? '#4CAF50' : '#F44336'};">${isApproved ? '🎉' : '😔'} Author Application ${isApproved ? 'Approved!' : 'Rejected'}</h2>
      <p>Dear <strong>${name}</strong>,</p>
      ${isApproved
      ? `<p>Congratulations! Your author application has been <strong style="color: #4CAF50;">approved</strong>.</p>
           <p>You now have author permissions and can publish books on Book Library! 📚</p>
           <div style="background: #f0fdf4; padding: 16px; border-radius: 8px; border-left: 4px solid #4CAF50; margin: 20px 0;">
             <strong>What you can do now:</strong>
             <ul style="margin: 8px 0;">
               <li>Upload and publish your books</li>
               <li>Track your book performance and analytics</li>
               <li>Manage your author profile</li>
             </ul>
           </div>`
      : `<p>We regret to inform you that your author application has been <strong style="color: #F44336;">rejected</strong>.</p>
           <p>If you believe this is a mistake or would like to reapply, please contact our support team.</p>`
    }
      <p style="color: #888; margin-top: 20px;">— Book Library Team</p>
    </div>
  `;

  return sendEmail(email, `Author Application ${isApproved ? 'Approved' : 'Rejected'} - Book Library`, html);
};

const sendBookStatusEmail = async (email, authorName, bookTitle, status) => {
  const isApproved = status === 'approved';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 20px;">
      <h2 style="color: ${isApproved ? '#4CAF50' : '#F44336'};">${isApproved ? '📚' : '📕'} Book Submission ${isApproved ? 'Approved!' : 'Rejected'}</h2>
      <p>Dear <strong>${authorName}</strong>,</p>
      ${isApproved
      ? `<p>Great news! Your book <strong>"${bookTitle}"</strong> has been <strong style="color: #4CAF50;">approved</strong> and is now live on Book Library!</p>
           <p>Readers can now discover, read, and rent your book. 🎉</p>`
      : `<p>We regret to inform you that your book <strong>"${bookTitle}"</strong> has been <strong style="color: #F44336;">rejected</strong>.</p>
           <p>Please review the submission guidelines and try again, or contact support for more details.</p>`
    }
      <p style="color: #888; margin-top: 20px;">— Book Library Team</p>
    </div>
  `;

  return sendEmail(email, `Book "${bookTitle}" ${isApproved ? 'Approved' : 'Rejected'} - Book Library`, html);
};

module.exports = { sendEmail, sendOTPEmail, sendRentalEmail, sendAuthorStatusEmail, sendBookStatusEmail };
