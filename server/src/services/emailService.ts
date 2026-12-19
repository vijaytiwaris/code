// Email service

import nodemailer from 'nodemailer';
import { emailConfig } from '@/config/email';
import logger from '@/utils/logger';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.port === 465,
      auth: emailConfig.auth,
    });
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(to: string, data: { firstName: string; lastName: string }): Promise<void> {
    try {
      const mailOptions = {
        from: {
          name: emailConfig.from.name,
          address: emailConfig.from.email,
        },
        to,
        subject: 'Welcome to Our Platform!',
        html: `
          <h1>Welcome ${data.firstName}!</h1>
          <p>Thank you for joining our platform. We're excited to have you on board.</p>
          <p>Best regards,<br>The Team</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Welcome email sent to ${to}`);
    } catch (error) {
      logger.error('Welcome email error:', error);
      throw error;
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(to: string, data: { resetToken: string; firstName: string }): Promise<void> {
    try {
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${data.resetToken}`;
      
      const mailOptions = {
        from: {
          name: emailConfig.from.name,
          address: emailConfig.from.email,
        },
        to,
        subject: 'Password Reset Request',
        html: `
          <h1>Password Reset Request</h1>
          <p>Hi ${data.firstName},</p>
          <p>You requested to reset your password. Click the link below to reset it:</p>
          <a href="${resetUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Password reset email sent to ${to}`);
    } catch (error) {
      logger.error('Password reset email error:', error);
      throw error;
    }
  }

  /**
   * Send email verification email
   */
  async sendEmailVerificationEmail(to: string, data: { verificationToken: string; firstName: string }): Promise<void> {
    try {
      const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${data.verificationToken}`;
      
      const mailOptions = {
        from: {
          name: emailConfig.from.name,
          address: emailConfig.from.email,
        },
        to,
        subject: 'Verify Your Email Address',
        html: `
          <h1>Verify Your Email</h1>
          <p>Hi ${data.firstName},</p>
          <p>Please verify your email address by clicking the link below:</p>
          <a href="${verificationUrl}" style="background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a>
          <p>This link will expire in 24 hours.</p>
        `,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Email verification sent to ${to}`);
    } catch (error) {
      logger.error('Email verification error:', error);
      throw error;
    }
  }

  /**
   * Send notification email
   */
  async sendNotificationEmail(to: string, subject: string, template: string, data: any): Promise<void> {
    try {
      const mailOptions = {
        from: {
          name: emailConfig.from.name,
          address: emailConfig.from.email,
        },
        to,
        subject,
        html: template,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Notification email sent to ${to}`);
    } catch (error) {
      logger.error('Notification email error:', error);
      throw error;
    }
  }

  /**
   * Send email (generic method)
   */
  async sendEmail(options: { to: string; subject: string; html: string; text?: string }): Promise<void> {
    try {
      const mailOptions = {
        from: {
          name: emailConfig.from.name,
          address: emailConfig.from.email,
        },
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent to ${options.to}`);
    } catch (error) {
      logger.error('Send email error:', error);
      throw error;
    }
  }

  /**
   * Send custom email
   */
  async sendCustomEmail(to: string, subject: string, html: string, text?: string): Promise<void> {
    try {
      const mailOptions = {
        from: {
          name: emailConfig.from.name,
          address: emailConfig.from.email,
        },
        to,
        subject,
        html,
        text,
      };

      await this.transporter.sendMail(mailOptions);
      logger.info(`Custom email sent to ${to}`);
    } catch (error) {
      logger.error('Custom email error:', error);
      throw error;
    }
  }

  /**
   * Send bulk emails
   */
  async sendBulkEmails(emails: Array<{ to: string; subject: string; html: string }>): Promise<void> {
    try {
      const promises = emails.map(email => this.sendCustomEmail(email.to, email.subject, email.html));
      await Promise.all(promises);
      logger.info(`Bulk emails sent to ${emails.length} recipients`);
    } catch (error) {
      logger.error('Bulk email error:', error);
      throw error;
    }
  }

  /** True when SMTP credentials are configured; otherwise mail is skipped, not failed. */
  isConfigured(): boolean {
    return Boolean(emailConfig.auth?.user && emailConfig.auth?.pass);
  }

  /**
   * Send an exam invitation. Text is escaped because company/exam names are user input.
   */
  async sendExamInviteEmail(
    to: string,
    data: { companyName: string; examName: string; startDate: Date; endDate: Date; durationMinutes: number }
  ): Promise<void> {
    const esc = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const url = `${process.env.FRONTEND_URL || ''}/exams`;
    await this.transporter.sendMail({
      from: { name: emailConfig.from.name, address: emailConfig.from.email },
      to,
      subject: `${data.companyName} invited you to an online exam`,
      html: `
        <h2>You have been invited to an exam</h2>
        <p><strong>${esc(data.companyName)}</strong> invited you to <strong>${esc(data.examName)}</strong>.</p>
        <ul>
          <li>Opens: ${data.startDate.toUTCString()}</li>
          <li>Closes: ${data.endDate.toUTCString()}</li>
          <li>Time once you start: ${data.durationMinutes} minutes</li>
        </ul>
        <p>Log in with this email address and open <a href="${url}">Exams &amp; Jobs</a>.</p>
      `,
    });
    logger.info(`Exam invite email sent to ${to}`);
  }

  /**
   * Test email configuration
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      logger.info('Email configuration is valid');
      return true;
    } catch (error) {
      logger.error('Email configuration test failed:', error);
      return false;
    }
  }
}

export const emailService = new EmailService();

