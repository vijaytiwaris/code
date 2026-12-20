// API related constants

/**
 * Dynamic API Base URL resolution:
 * 1. In browser environments:
 *    - If hostname is localhost or 127.0.0.1 (local development), point to local backend (http://localhost:4016 or REACT_APP_API_URL).
 *    - On live domains (e.g. code.presentlytech.in, crm.presently.in, or any custom domain):
 *      NEVER use a localhost URL under any circumstances (prevents Chrome loopback/PNA CORS blocks).
 *      Only use REACT_APP_API_URL if it is an explicit remote URL and does not contain localhost or 127.0.0.1.
 *      Otherwise, return '' (empty string / relative path).
 *      All requests will go to https://<current-domain>/api/..., which the Nginx
 *      reverse proxy inside the frontend container forwards to the backend container without CORS issues.
 * 2. In non-browser / build environments:
 *    - If REACT_APP_API_URL contains localhost, return '' to prevent baking loopback into production bundles.
 *    - Otherwise return REACT_APP_API_URL || ''.
 */
const getBaseUrl = (): string => {
  if (typeof window !== 'undefined' && window.location) {
    const hostname = window.location.hostname;
    // Local development in browser
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return process.env.REACT_APP_API_URL || 'http://localhost:4016';
    }

    // Live domain (production / staging)
    const envUrl = process.env.REACT_APP_API_URL;
    if (envUrl && !envUrl.includes('localhost') && !envUrl.includes('127.0.0.1')) {
      return envUrl.replace(/\/$/, '');
    }

    // On any remote domain, default to same-origin relative URLs (/api/...)
    return '';
  }

  // Non-browser / SSR fallback
  const fallback = process.env.REACT_APP_API_URL || '';
  if (fallback.includes('localhost') || fallback.includes('127.0.0.1')) {
    return '';
  }
  return fallback.replace(/\/$/, '');
};

export const API_CONFIG = {
  BASE_URL: getBaseUrl(),
  TIMEOUT: parseInt(process.env.REACT_APP_API_TIMEOUT || '10000'),
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// API Endpoints matching Phase 1 React Integration Guide
export const API_ENDPOINTS = {
  USERS: {
    CREATE_ACCOUNT: '/api/users/create-account',
    LOGIN: '/api/users/login',
    PROFILE: '/api/users/profile',
    UPDATE_PROFILE: '/api/users/profile',
    PROFILE_IMAGE: '/api/users/profile/image',
  },
  AUTH: {
    VERIFY_EMAIL: '/api/auth/verify-email',
    RESEND_VERIFICATION: '/api/auth/resend-verification',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    CHANGE_PASSWORD: '/api/auth/change-password',
    REFRESH_TOKEN: '/api/auth/refresh-token',
    LOGOUT: '/api/auth/logout',
    SESSIONS: '/api/auth/sessions',
    REVOKE_SESSION: '/api/auth/sessions', // Use with :sessionId
  },
  ADMIN: {
    DASHBOARD_STATS: '/api/admin/dashboard/stats',
    ADMINS: '/api/admin/admins',
    ADMIN_BY_ID: '/api/admin/admins', // Use with :id
    CREATE_ADMIN: '/api/admin/admins',
    UPDATE_ADMIN_ROLE: '/api/admin/admins', // Use with :id/role
    CONFIG: '/api/admin/config',
    CONFIG_BY_KEY: '/api/admin/config', // Use with :key
    REPORTS: '/api/admin/reports',
    REPORT_BY_ID: '/api/admin/reports', // Use with :id
    UPDATE_REPORT_STATUS: '/api/admin/reports', // Use with :id/status
    ASSIGN_REPORT: '/api/admin/reports', // Use with :id/assign
    USER_WARNINGS: '/api/admin/users', // Use with :userId/warnings
    CREATE_WARNING: '/api/admin/users', // Use with :userId/warn
    SUSPEND_USER: '/api/admin/users', // Use with :userId/suspend
    BAN_USER: '/api/admin/users', // Use with :userId/ban
  },
  AI: {
    ASK_MENTOR: '/api/ai/ask-mentor',
    REVIEW_CODE: '/api/ai/review-code',
    GENERATE_HINTS: '/api/ai/generate-hints',
    EXPLAIN_CODE: '/api/ai/explain-code',
    ANALYZE_COMPLEXITY: '/api/ai/analyze-complexity',
    EXPLAIN_APPROACH: '/api/ai/explain-approach',
    MEASURE_COMPLEXITY: '/api/ai/measure-complexity',
  },
  BUG_HUNT: {
    CHALLENGES: '/api/bug-hunt/challenges',
    CATEGORIES: '/api/bug-hunt/categories',
    SKILLS: '/api/bug-hunt/skills',
    BY_ID: (id: string) => `/api/bug-hunt/challenges/${id}`,
    SUBMIT_ATTEMPT: (id: string) => `/api/bug-hunt/challenges/${id}/attempts`,
    USER_ATTEMPTS: '/api/bug-hunt/attempts',
  },
  PRACTICE_ANALYTICS: '/api/users/me/practice-analytics',
  CONTENT_PIPELINE: {
    HEALTH: '/api/content-pipeline/health',
    INVENTORY: '/api/content-pipeline/inventory',
    RUNS: '/api/content-pipeline/runs',
    RUN_BY_ID: (id: string) => `/api/content-pipeline/runs/${id}`,
    REVIEW_QUEUE: '/api/content-pipeline/review-queue',
    GENERATE: '/api/content-pipeline/generate',
    PLAN: '/api/content-pipeline/plan',
    REVIEW: (id: string) => `/api/content-pipeline/review/${id}`,
  },
  HEALTH: {
    CHECK: '/health',
    READY: '/health/ready',
  },
  PROBLEMS: {
    LIST: '/api/problems',
    BY_ID: '/api/problems', // Use with :id
    BY_SLUG: '/api/problems/slug', // Use with :slug
    TEST_CASES: '/api/problems', // Use with :id/test-cases
    HINTS: '/api/problems', // Use with :id/hints
    RELATED: '/api/problems', // Use with :id/related
    CATEGORIES: '/api/problems/categories',
    BATCH: '/api/problems/batch',
  },
  SUBMISSIONS: {
    LIST: '/api/submissions',
    BY_ID: '/api/submissions', // Use with :id
    BY_USER: '/api/submissions/user', // Use with :userId
    BY_PROBLEM: '/api/submissions/problem', // Use with :problemId
    TEST_RESULTS: '/api/submissions', // Use with :id/test-results
    EXECUTE: '/api/submissions/execute',
  },
  CONTESTS: {
    LIST: '/api/contests',
    BY_ID: '/api/contests', // Use with :id
    PROBLEMS: '/api/contests', // Use with :id/problems
    LEADERBOARD: '/api/contests', // Use with :id/leaderboard
    PARTICIPANTS: '/api/contests', // Use with :id/participants
    REGISTER: '/api/contests', // Use with :id/register
    ANNOUNCEMENTS: '/api/contests', // Use with :id/announcements
  },
  RATINGS: {
    USER: '/api/ratings/user', // Use with :userId
    HISTORY: '/api/ratings/user', // Use with :userId/history
  },
  LEADERBOARD: {
    GLOBAL: '/api/leaderboard/global',
    WEEKLY: '/api/leaderboard/weekly',
    MONTHLY: '/api/leaderboard/monthly',
    TOPIC: '/api/leaderboard/topic', // Use with :categoryId
    LANGUAGE: '/api/leaderboard/language', // Use with :language
    COUNTRY: '/api/leaderboard/country', // Use with :country
    USER_RANK: '/api/leaderboard/user', // Use with :userId/rank
  },
  DISCUSSIONS: {
    LIST: '/api/discussions',
    BY_ID: '/api/discussions', // Use with :id
    BY_PROBLEM: '/api/discussions/problem', // Use with :problemId
    COMMENTS: '/api/discussions', // Use with :id/comments
    UPVOTE: '/api/discussions', // Use with :id/upvote
    DOWNVOTE: '/api/discussions', // Use with :id/downvote
  },
  COMMENTS: {
    BY_ID: '/api/comments', // Use with :id
  },
  LEARNING_PATHS: {
    LIST: '/api/learning-paths',
    BY_ID: '/api/learning-paths', // Use with :id
    PROBLEMS: '/api/learning-paths', // Use with :id/problems
    ENROLL: '/api/learning-paths', // Use with :id/enroll
    PROGRESS: '/api/learning-paths', // Use with :id/progress
    NEXT_PROBLEM: '/api/learning-paths', // Use with :id/next-problem
  },
  DASHBOARD: {
    STATS: '/api/dashboard/stats',
    ACTIVITY: '/api/dashboard/activity',
    USER_STATS: '/api/dashboard/user-stats',
    DAILY_PROGRESS: '/api/dashboard/daily-progress',
  },
  PROFILE: {
    GET: '/api/profile',
    UPDATE: '/api/profile',
    PREFERENCES: '/api/profile/preferences',
    SUBSCRIPTION: '/api/profile/subscription',
    AVATAR: '/api/profile/avatar',
  },
  INTERVIEWS: {
    LIST: '/api/interviews',
    BY_ID: '/api/interviews', // Use with :id
    SESSION: '/api/interviews/session', // Use with :id
    START: '/api/interviews', // Use with :id/start
    SUBMIT: '/api/interviews', // Use with :id/submit
    COMPLETE: '/api/interviews', // Use with :id/complete
    FEEDBACK: '/api/interviews', // Use with :id/feedback
  },
  GAMIFICATION: {
    GET: '/api/gamification',
    BADGES: '/api/gamification/badges',
    GOALS: '/api/gamification/goals',
    GOAL_CREATE: '/api/gamification/goals',
    GOAL_UPDATE: '/api/gamification/goals', // Use with :id
    GOAL_DELETE: '/api/gamification/goals', // Use with :id
  },
  SOCIAL: {
    FRIENDS: '/api/friends',
    FRIEND_REQUESTS: '/api/friends/requests',
    FRIEND_REQUEST: '/api/friends', // Use with :friendId/request
    FRIEND_ACCEPT: '/api/friends', // Use with :requestId/accept
    FRIEND_REMOVE: '/api/friends', // Use with :friendId
    TEAMS: '/api/teams',
    TEAM_CREATE: '/api/teams',
    TEAM_DETAIL: '/api/teams', // Use with :id
    TEAM_JOIN: '/api/teams', // Use with :id/join
    TEAM_JOIN_BY_CODE: '/api/teams/join-by-code',
    TEAM_LEAVE: '/api/teams', // Use with :id/leave
    TEAM_MEMBERS: '/api/teams', // Use with :id/members
  },
  NOTIFICATIONS: {
    LIST: '/api/notifications',
    UNREAD_COUNT: '/api/notifications/unread-count',
    MARK_READ: '/api/notifications', // Use with :id/read
    MARK_ALL_READ: '/api/notifications/read-all',
    DELETE: '/api/notifications', // Use with :id
  },
  VIDEO_SOLUTIONS: {
    BY_PROBLEM: '/api/video-solutions/problem', // Use with :problemId
    BY_ID: '/api/video-solutions', // Use with :id
    CREATE: '/api/video-solutions',
    UPDATE: '/api/video-solutions', // Use with :id
    DELETE: '/api/video-solutions', // Use with :id
    INCREMENT_VIEWS: '/api/video-solutions', // Use with :id/view
  },
  SAVED_SEARCHES: {
    LIST: '/api/saved-searches',
    CREATE: '/api/saved-searches',
    DELETE: '/api/saved-searches', // Use with :id
  },
  TOPICS: {
    LIST: '/api/topics',
    BY_ID: (id: string) => `/api/topics/${id}`,
    PROBLEMS: (id: string) => `/api/topics/${id}/problems`,
    STATS: (id: string) => `/api/topics/${id}/stats`,
    PROGRESS: (id: string) => `/api/topics/${id}/progress`,
  },
  RECOMMENDATIONS: {
    PROBLEMS: '/api/recommendations/problems',
    NEXT: '/api/recommendations/next',
    SIMILAR: (problemId: string) => `/api/recommendations/similar/${problemId}`,
    STUDY_PLAN: '/api/recommendations/study-plan',
    DAILY_PLAN: '/api/recommendations/daily-plan',
  },
  COMPANIES: {
    LIST: '/api/companies',
    BY_ID: (id: string) => `/api/companies/${id}`,
    PROBLEMS: (id: string) => `/api/companies/${id}/problems`,
    STATS: (id: string) => `/api/companies/${id}/stats`,
    PROGRESS: (id: string) => `/api/companies/${id}/progress`,
  },
  INTERVIEW_RESOURCES: {
    COMPANY_GUIDES: (companyId: string) => `/api/interview-resources/companies/${companyId}/guides`,
    TECHNICAL_TIPS: '/api/interview-resources/technical-tips',
    SYSTEM_DESIGN: '/api/interview-resources/system-design',
    BEHAVIORAL: '/api/interview-resources/behavioral',
    PRACTICE_MATERIALS: '/api/interview-resources/practice-materials',
  },
  VISUALIZATION: {
    EXECUTION_TRACE: '/api/visualization/execution-trace',
    DATA_STRUCTURE: '/api/visualization/data-structure',
    FLOW_DIAGRAM: '/api/visualization/flow-diagram',
    VARIABLE_STATES: '/api/visualization/variable-states',
    MEMORY_ALLOCATION: '/api/visualization/memory-allocation',
  },
  SEARCH: {
    PROBLEMS: '/api/search/problems',
    USERS: '/api/search/users',
  },
  DISCOVERY: {
    TRENDING: '/api/discovery/trending',
    MOST_SOLVED: '/api/discovery/most-solved',
    RECENT: '/api/discovery/recent',
    EDITORS_PICKS: '/api/discovery/editors-picks',
    SIMILAR: (problemId: string) => `/api/discovery/similar/${problemId}`,
    RECOMMENDED: '/api/discovery/recommended',
    TOP_PERFORMERS: '/api/discovery/top-performers',
    MOST_ACTIVE: '/api/discovery/most-active',
    CONTRIBUTORS: '/api/discovery/contributors',
    FOLLOW_SUGGESTIONS: '/api/discovery/follow-suggestions',
  },
} as const;

export const REQUEST_HEADERS = {
  CONTENT_TYPE: 'Content-Type',
  AUTHORIZATION: 'Authorization',
  ACCEPT: 'Accept',
} as const;

export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  URL_ENCODED: 'application/x-www-form-urlencoded',
} as const;

