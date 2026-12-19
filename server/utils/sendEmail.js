import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;

const getTransporter = () => {
  if (!env.email.host || !env.email.user || !env.email.pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.email.host,
      port: env.email.port,
      secure: env.email.port === 465,
      auth: {
        user: env.email.user,
        pass: env.email.pass,
      },
    });
  }
  return transporter;
};

/**
 * Sends appointment confirmation email via Nodemailer.
 * Safely skips without throwing if SMTP credentials are not configured.
 */
export const sendBookingConfirmationEmail = async ({
  to,
  patientName,
  bookingId,
  treatmentTitle,
  doctorName,
  appointmentDate,
  appointmentTime,
}) => {
  const mailer = getTransporter();
  if (!mailer) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  try {
    await mailer.sendMail({
      from: env.email.from,
      to,
      subject: `Appointment Confirmed (${bookingId}) – Smilix Dental Hospital`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #0F172A;">
          <h2 style="color: #0D9488;">Smilix Dental Multispeciality Hospital</h2>
          <p>Hello <strong>${patientName}</strong>,</p>
          <p>Your appointment request has been received. Here are your booking details:</p>
          <div style="background: #F0FDFA; border: 1px solid #99F6E4; border-radius: 12px; padding: 16px;">
            <p style="margin: 6px 0;"><strong>Booking ID:</strong> ${bookingId}</p>
            <p style="margin: 6px 0;"><strong>Treatment:</strong> ${treatmentTitle}</p>
            <p style="margin: 6px 0;"><strong>Doctor:</strong> ${doctorName || 'Any Available Specialist'}</p>
            <p style="margin: 6px 0;"><strong>Date:</strong> ${appointmentDate}</p>
            <p style="margin: 6px 0;"><strong>Time:</strong> ${appointmentTime}</p>
          </div>
          <p style="margin-top: 16px; font-size: 13px; color: #475569;">
            Location: OMR Main Road, Navalur, Chennai - 600130<br />
            For rescheduling or emergencies, call +91 98400 72654.
          </p>
        </div>
      `,
    });
    return { sent: true };
  } catch (error) {
    console.warn('Email dispatch skipped due to error:', error.message);
    return { sent: false, reason: error.message };
  }
};
