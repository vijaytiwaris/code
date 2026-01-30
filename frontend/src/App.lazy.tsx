/**
 * App Component with Lazy Loading
 * 
 * Route-based code splitting for better performance
 */

import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { ROUTES } from '@/constants/routes';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import RoleProtectedRoute from '@/components/common/RoleProtectedRoute';
import LoadingSpinner from '@/components/common/LoadingSpinner';

// Lazy load pages for code splitting
const Home = lazy(() => import('@/pages/Home'));
const Login = lazy(() => import('@/pages/Login'));
const UsersLogin = lazy(() => import('@/pages/UsersLogin'));
const AdminLogin = lazy(() => import('@/pages/AdminLogin'));
const Register = lazy(() => import('@/pages/Register'));
const VerifyEmail = lazy(() => import('@/pages/VerifyEmail'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const UsersDashboard = lazy(() => import('@/pages/UsersDashboard'));
const Profile = lazy(() => import('@/pages/Profile'));
const EditProfile = lazy(() => import('@/pages/Profile/EditProfile'));
const Settings = lazy(() => import('@/pages/Profile/Settings'));
const Resources = lazy(() => import('@/pages/Resources'));
const AboutUs = lazy(() => import('@/pages/AboutUs'));
const Contact = lazy(() => import('@/pages/Contact'));
const PrivacyPolicy = lazy(() => import('@/pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('@/pages/TermsOfService'));
const NotFound = lazy(() => import('@/pages/NotFound'));

// Lazy load problem pages
const ProblemList = lazy(() => import('@/pages/Problems/ProblemList'));
const ProblemDetail = lazy(() => import('@/pages/Problems/ProblemDetail'));

// Lazy load search pages
const SearchResults = lazy(() => import('@/pages/Search/SearchResults'));
const Discovery = lazy(() => import('@/pages/Discovery/Discovery'));
const UserDiscovery = lazy(() => import('@/pages/Discovery/UserDiscovery'));

// Lazy load submission pages
const SubmissionList = lazy(() => import('@/pages/Submissions/SubmissionList'));
const SubmissionDetail = lazy(() => import('@/pages/Submissions/SubmissionDetail'));

// Lazy load contest pages
const ContestList = lazy(() => import('@/pages/Contests/ContestList'));
const ContestDetail = lazy(() => import('@/pages/Contests/ContestDetail'));
const ContestLeaderboard = lazy(() => import('@/pages/Contests/ContestLeaderboard'));

// Lazy load other pages
const LeaderboardList = lazy(() => import('@/pages/Leaderboard/LeaderboardList'));
const RatingHistory = lazy(() => import('@/pages/Profile/RatingHistory'));
const DiscussionDetail = lazy(() => import('@/pages/Discussions/DiscussionDetail'));
const LearningPathList = lazy(() => import('@/pages/LearningPaths/LearningPathList'));
const LearningPathDetail = lazy(() => import('@/pages/LearningPaths/LearningPathDetail'));
const InterviewList = lazy(() => import('@/pages/Interviews/InterviewList'));
const InterviewSession = lazy(() => import('@/pages/Interviews/InterviewSession'));
const InterviewFeedback = lazy(() => import('@/pages/Interviews/InterviewFeedback'));
const GamificationProfile = lazy(() => import('@/pages/Gamification/Profile'));
const Friends = lazy(() => import('@/pages/Social/Friends'));
const Teams = lazy(() => import('@/pages/Social/Teams'));
const NotificationCenter = lazy(() => import('@/pages/Notifications/NotificationCenter'));
const SavedSearches = lazy(() => import('@/pages/Settings/SavedSearches'));
const AdminDashboard = lazy(() => import('@/pages/Admin/Dashboard'));
const UserManagement = lazy(() => import('@/pages/Admin/UserManagement'));
const ContentModeration = lazy(() => import('@/pages/Admin/ContentModeration'));
const ProblemReview = lazy(() => import('@/pages/Admin/ProblemReview'));
const AddProblem = lazy(() => import('@/pages/Admin/AddProblem'));
const CategoryManagement = lazy(() => import('@/pages/Admin/CategoryManagement'));
const SystemMonitoring = lazy(() => import('@/pages/Admin/SystemMonitoring'));
const Pricing = lazy(() => import('@/pages/Pricing/Pricing'));
const Payment = lazy(() => import('@/pages/Payment/Payment'));
const PaymentSuccess = lazy(() => import('@/pages/Payment/Success'));
const TopicList = lazy(() => import('@/pages/Topics/TopicList'));
const TopicDetail = lazy(() => import('@/pages/Topics/TopicDetail'));
const RecommendedProblems = lazy(() => import('@/pages/Recommendations/RecommendedProblems'));
const StudyPlan = lazy(() => import('@/pages/StudyPlan/StudyPlan'));
const CompanyList = lazy(() => import('@/pages/Companies/CompanyList'));
const CompanyDetail = lazy(() => import('@/pages/Companies/CompanyDetail'));

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Loading fallback component
const PageLoader: React.FC = () => (
  <div style={{ 
    display: 'flex', 
    justifyContent: 'center', 
    alignItems: 'center', 
    minHeight: '100vh' 
  }}>
    <LoadingSpinner size="large" />
  </div>
);

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <Router>
          <div className="App">
            <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public routes */}
                <Route path={ROUTES.HOME} element={<Home />} />
                <Route path={ROUTES.LOGIN} element={<Navigate to={ROUTES.HOME} replace />} />
                <Route path={ROUTES.USERS_LOGIN} element={<UsersLogin />} />
                <Route path={ROUTES.ADMIN_LOGIN} element={<AdminLogin />} />
                <Route path={ROUTES.REGISTER} element={<Register />} />
                <Route path={ROUTES.USERS_REGISTER} element={<Register />} />
                <Route path={ROUTES.ADMIN_REGISTER} element={<Register />} />
                <Route path={ROUTES.VERIFY_EMAIL} element={<VerifyEmail />} />
                <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
                <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
                
                {/* Public information pages */}
                <Route path={ROUTES.RESOURCES} element={<Resources />} />
                <Route path={ROUTES.ABOUT_US} element={<AboutUs />} />
                <Route path={ROUTES.CONTACT} element={<Contact />} />
                <Route path={ROUTES.PRIVACY_POLICY} element={<PrivacyPolicy />} />
                <Route path={ROUTES.TERMS_OF_SERVICE} element={<TermsOfService />} />
                <Route path={ROUTES.PRICING} element={<Pricing />} />
                
                {/* Topics routes */}
                <Route path={ROUTES.TOPICS} element={<TopicList />} />
                <Route path={`${ROUTES.TOPIC_DETAIL}/:categoryId`} element={<TopicDetail />} />
                
                {/* Companies routes */}
                <Route path={ROUTES.COMPANIES} element={<CompanyList />} />
                <Route path={`${ROUTES.COMPANY_DETAIL}/:id`} element={<CompanyDetail />} />
                
                {/* Interview Resources routes */}
                <Route path={ROUTES.INTERVIEW_RESOURCES} element={<Resources />} />
                
                {/* Payment routes */}
                <Route
                  path={ROUTES.PAYMENT}
                  element={
                    <ProtectedRoute>
                      <Payment />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.PAYMENT_SUCCESS}
                  element={
                    <ProtectedRoute>
                      <PaymentSuccess />
                    </ProtectedRoute>
                  }
                />
                
                {/* Recommendations routes */}
                <Route
                  path={ROUTES.RECOMMENDATIONS}
                  element={
                    <ProtectedRoute>
                      <RecommendedProblems />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.STUDY_PLAN}
                  element={
                    <ProtectedRoute>
                      <StudyPlan />
                    </ProtectedRoute>
                  }
                />
                
                {/* Search & Discovery routes */}
                <Route path={ROUTES.SEARCH} element={<SearchResults />} />
                <Route path={ROUTES.DISCOVERY} element={<Discovery />} />
                <Route
                  path={ROUTES.DISCOVERY_USERS}
                  element={
                    <ProtectedRoute>
                      <UserDiscovery />
                    </ProtectedRoute>
                  }
                />
                
                {/* Problems routes */}
                <Route path={ROUTES.PROBLEMS} element={<ProblemList />} />
                <Route path={`${ROUTES.PROBLEM_DETAIL}/:id`} element={<ProblemDetail />} />
                <Route path={`${ROUTES.PROBLEM_BY_SLUG}/:slug`} element={<ProblemDetail />} />
                
                {/* Contests routes */}
                <Route path={ROUTES.CONTESTS} element={<ContestList />} />
                <Route path={`${ROUTES.CONTEST_DETAIL}/:id`} element={<ContestDetail />} />
                <Route path={`${ROUTES.CONTEST_LEADERBOARD}/:id/leaderboard`} element={<ContestLeaderboard />} />
                
                {/* Leaderboard routes */}
                <Route path={ROUTES.LEADERBOARD} element={<LeaderboardList />} />
                <Route path={`${ROUTES.LEADERBOARD_TYPE}/:type`} element={<LeaderboardList />} />
                
                {/* Rating history routes */}
                <Route path={`${ROUTES.RATING_HISTORY}/:userId/rating`} element={<RatingHistory />} />
                
                {/* Discussion routes */}
                <Route path={`${ROUTES.DISCUSSION_DETAIL}/:id`} element={<DiscussionDetail />} />
                
                {/* Learning Paths routes */}
                <Route path={ROUTES.LEARNING_PATHS} element={<LearningPathList />} />
                <Route path={`${ROUTES.LEARNING_PATH_DETAIL}/:id`} element={<LearningPathDetail />} />
                
                {/* Mock Interviews routes */}
                <Route path={ROUTES.INTERVIEWS} element={<InterviewList />} />
                <Route
                  path={`${ROUTES.INTERVIEW_SESSION}/:id/session`}
                  element={
                    <ProtectedRoute>
                      <InterviewSession />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={`${ROUTES.INTERVIEW_FEEDBACK}/:id/feedback`}
                  element={
                    <ProtectedRoute>
                      <InterviewFeedback />
                    </ProtectedRoute>
                  }
                />
                
                {/* Gamification routes */}
                <Route
                  path={ROUTES.GAMIFICATION}
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <GamificationProfile />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                
                {/* Social routes */}
                <Route
                  path={ROUTES.FRIENDS}
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Friends />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.TEAMS}
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Teams />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                
                {/* Notifications & System Features routes */}
                <Route
                  path={ROUTES.NOTIFICATIONS}
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <NotificationCenter />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.SAVED_SEARCHES}
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <SavedSearches />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                
                {/* Admin Panel routes */}
                <Route
                  path={ROUTES.ADMIN_USERS}
                  element={
                    <ProtectedRoute>
                      <UserManagement />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_MODERATION}
                  element={
                    <ProtectedRoute>
                      <ContentModeration />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_PROBLEMS}
                  element={
                    <ProtectedRoute>
                      <ProblemReview />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_MONITORING}
                  element={
                    <ProtectedRoute>
                      <SystemMonitoring />
                    </ProtectedRoute>
                  }
                />
                
                {/* Submissions routes (protected) */}
                <Route
                  path={ROUTES.SUBMISSIONS}
                  element={
                    <ProtectedRoute>
                      <SubmissionList />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={`${ROUTES.SUBMISSION_DETAIL}/:id`}
                  element={
                    <ProtectedRoute>
                      <SubmissionDetail />
                    </ProtectedRoute>
                  }
                />
                
                {/* Protected routes */}
                <Route
                  path={ROUTES.DASHBOARD}
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.USERS_DASHBOARD}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="student">
                        <UsersDashboard />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_DASHBOARD}
                  element={
                    <ProtectedRoute>
                      <RoleProtectedRoute requiredAccountType="admin">
                        <AdminDashboard />
                      </RoleProtectedRoute>
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.PROFILE}
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.PROFILE_EDIT}
                  element={
                    <ProtectedRoute>
                      <EditProfile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.SETTINGS}
                  element={
                    <ProtectedRoute>
                      <Settings />
                    </ProtectedRoute>
                  }
                />
                
                {/* 404 route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            
            {/* Global toast notifications */}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
              }}
            />
          </div>
        </Router>
      </HelmetProvider>
    </QueryClientProvider>
  );
};

export default App;

