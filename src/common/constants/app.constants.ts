export const APP_CONSTANTS = {
  // Security
  BCRYPT_ROUNDS: 12,
  DEFAULT_STUDENT_PASSWORD: 'Student@123',
  PASSWORD_MIN_LENGTH: 8,

  // Pagination
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,

  // Student
  DEFAULT_STUDENT_AGE: 18,

  // Rate Limiting
  THROTTLE_TTL: 60, // seconds
  THROTTLE_LIMIT: 10, // requests per TTL

  // JWT
  JWT_ACCESS_TOKEN_EXPIRATION: '15m',
  JWT_REFRESH_TOKEN_EXPIRATION: '7d',

  // Email
  STUDENT_EMAIL_DOMAIN: 'school.edu',
} as const;

export const ERROR_MESSAGES = {
  // Auth
  INVALID_CREDENTIALS: 'Invalid credentials',
  USER_ALREADY_EXISTS: 'User with this email already exists',
  UNAUTHORIZED: 'Unauthorized access',

  // Students
  STUDENT_NOT_FOUND: 'Student not found',
  STUDENT_ALREADY_EXISTS: 'Student with similar name already exists',

  // Classes
  CLASS_NOT_FOUND: 'Class not found',
  CLASS_ALREADY_EXISTS: 'Class with this name and section already exists',
  STUDENT_ALREADY_ENROLLED: 'Student is already enrolled in this class',

  // General
  INTERNAL_SERVER_ERROR: 'Internal server error',
  VALIDATION_ERROR: 'Validation error',
} as const;

export const SUCCESS_MESSAGES = {
  STUDENT_ENROLLED: 'Student enrolled successfully',
  STUDENT_CREATED: 'Student created successfully',
  CLASS_CREATED: 'Class created successfully',
  USER_REGISTERED: 'User registered successfully',
  LOGIN_SUCCESS: 'Login successful',
  LOGOUT_SUCCESS: 'Logout successful',
  PASSWORD_RESET_EMAIL_SENT: 'Password reset email sent',
} as const;
