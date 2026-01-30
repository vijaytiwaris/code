// Application messages and labels

export const MESSAGES = {
  SUCCESS: {
    LOGIN: 'Login successful',
    REGISTER: 'Registration successful',
    LOGOUT: 'Logout successful',
    PROFILE_UPDATED: 'Profile updated successfully',
    PASSWORD_CHANGED: 'Password changed successfully',
    EMAIL_SENT: 'Email sent successfully',
  },
  ERROR: {
    GENERIC: 'Something went wrong. Please try again.',
    NETWORK: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    FORBIDDEN: 'Access denied.',
    NOT_FOUND: 'Resource not found.',
    VALIDATION: 'Please check your input and try again.',
    LOGIN_FAILED: 'Invalid email or password.',
    REGISTER_FAILED: 'Registration failed. Please try again.',
    EMAIL_ALREADY_EXISTS: 'Email already exists.',
    WEAK_PASSWORD: 'Password is too weak.',
    INVALID_EMAIL: 'Please enter a valid email address.',
  },
  VALIDATION: {
    REQUIRED: 'This field is required',
    EMAIL_INVALID: 'Please enter a valid email address',
    PASSWORD_MIN_LENGTH: 'Password must be at least 8 characters',
    PASSWORD_MISMATCH: 'Passwords do not match',
    TERMS_ACCEPT: 'You must accept the terms and conditions',
  },
  LOADING: {
    LOGIN: 'Logging in...',
    REGISTER: 'Creating account...',
    LOADING: 'Loading...',
    SAVING: 'Saving...',
    UPLOADING: 'Uploading...',
  },
} as const;

export const LABELS = {
  EMAIL: 'Email',
  PASSWORD: 'Password',
  CONFIRM_PASSWORD: 'Confirm Password',
  FIRST_NAME: 'First Name',
  LAST_NAME: 'Last Name',
  REMEMBER_ME: 'Remember me',
  FORGOT_PASSWORD: 'Forgot password?',
  LOGIN: 'Login',
  REGISTER: 'Register',
  LOGOUT: 'Logout',
  SUBMIT: 'Submit',
  CANCEL: 'Cancel',
  SAVE: 'Save',
  EDIT: 'Edit',
  DELETE: 'Delete',
  CONFIRM: 'Confirm',
  BACK: 'Back',
  NEXT: 'Next',
  PREVIOUS: 'Previous',
} as const;

