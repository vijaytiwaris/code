// Application routes

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  USERS_LOGIN: '/users/login',
  ADMIN_LOGIN: '/admin/login',
  REGISTER: '/register',
  USERS_REGISTER: '/users/register',
  ADMIN_REGISTER: '/admin/register',
  VERIFY_EMAIL: '/verify-email',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  DASHBOARD: '/dashboard',
  USERS_DASHBOARD: '/users/dashboard',
  ADMIN_DASHBOARD: '/admin/dashboard',
  PROFILE: '/profile',
  PROFILE_EDIT: '/profile/edit',
  SETTINGS: '/profile/settings',
  RESOURCES: '/resources',
  ABOUT_US: '/about-us',
  CONTACT: '/contact',
  PRIVACY_POLICY: '/privacy-policy',
  TERMS_OF_SERVICE: '/terms-of-service',
  PROBLEMS: '/problems',
  PROBLEM_DETAIL: '/problems', // Use with :id
  PROBLEM_BY_SLUG: '/problems/slug', // Use with :slug
  SUBMISSIONS: '/submissions',
  SUBMISSION_DETAIL: '/submissions', // Use with :id
  CONTESTS: '/contests',
  CONTEST_DETAIL: '/contests', // Use with :id
  CONTEST_LEADERBOARD: '/contests', // Use with :id/leaderboard
  LEADERBOARD: '/leaderboard',
  LEADERBOARD_TYPE: '/leaderboard', // Use with :type
  RATING_HISTORY: '/profile', // Use with :userId/rating
  DISCUSSION_DETAIL: '/discussions', // Use with :id
  LEARNING_PATHS: '/learning-paths',
  LEARNING_PATH_DETAIL: '/learning-paths', // Use with :id
  INTERVIEWS: '/interviews',
  INTERVIEW_DETAIL: '/interviews', // Use with :id
  INTERVIEW_SESSION: '/interviews', // Use with :id/session
  INTERVIEW_FEEDBACK: '/interviews', // Use with :id/feedback
  GAMIFICATION: '/gamification',
  FRIENDS: '/friends',
  TEAMS: '/teams',
  NOTIFICATIONS: '/notifications',
  SAVED_SEARCHES: '/settings/saved-searches',
  ADMIN_USERS: '/admin/users',
  ADMIN_MODERATION: '/admin/moderation',
  ADMIN_PROBLEMS: '/admin/problems',
  ADMIN_PROBLEMS_ADD: '/admin/problems/add',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_MONITORING: '/admin/monitoring',
  PRICING: '/pricing',
  PAYMENT: '/payment',
  PAYMENT_SUCCESS: '/payment/success',
  TOPICS: '/topics',
  TOPIC_DETAIL: '/topics', // Use with :categoryId
  RECOMMENDATIONS: '/recommendations',
  STUDY_PLAN: '/study-plan',
  BUG_HUNT: '/bug-hunt',
  PRACTICE_ANALYTICS: '/practice-analytics',
  COMPANIES: '/companies',
  COMPANY_DETAIL: '/companies', // Use with :id
  INTERVIEW_RESOURCES: '/interview-resources',
  SEARCH: '/search',
  DISCOVERY: '/discovery',
  DISCOVERY_USERS: '/discovery/users',
  COMPANY_DASHBOARD: '/company',
  COMPANY_EXAM_NEW: '/company/exams/new',
  COMPANY_EXAM_DETAIL: '/company/exams', // Use with :id
  MY_EXAMS: '/exams',
  EXAM_PLAY: '/exams', // Use with :id
  NOT_FOUND: '/404',
} as const;

export const PROTECTED_ROUTES = [
  ROUTES.DASHBOARD,
  ROUTES.PROFILE,
  ROUTES.SETTINGS,
] as const;

export const PUBLIC_ROUTES = [
  ROUTES.HOME,
  ROUTES.USERS_LOGIN,
  ROUTES.ADMIN_LOGIN,
  ROUTES.REGISTER,
  ROUTES.USERS_REGISTER,
  ROUTES.ADMIN_REGISTER,
  ROUTES.VERIFY_EMAIL,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
] as const;

