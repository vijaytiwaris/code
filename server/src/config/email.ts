// Email configuration

export const emailConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  from: {
    email: process.env.FROM_EMAIL || 'noreply@yourapp.com',
    name: process.env.FROM_NAME || 'Your App Name',
  },
} as const;

