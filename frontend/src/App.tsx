// Main App component

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { ROUTES } from '@/constants/routes';

// Pages
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import UsersLogin from '@/pages/UsersLogin';
import AdminLogin from '@/pages/AdminLogin';
import Register from '@/pages/Register';
import VerifyEmail from '@/pages/VerifyEmail';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Dashboard from '@/pages/Dashboard';
import UsersDashboard from '@/pages/UsersDashboard';
import Profile from '@/pages/Profile';
import EditProfile from '@/pages/Profile/EditProfile';
import Settings from '@/pages/Profile/Settings';
import Resources from '@/pages/Resources';
import AboutUs from '@/pages/AboutUs';
import Contact from '@/pages/Contact';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import TermsOfService from '@/pages/TermsOfService';
import NotFound from '@/pages/NotFound';
import { ProblemList, ProblemDetail } from '@/pages/Problems';
import { SearchResults } from '@/pages/Search';
import { Discovery, UserDiscovery } from '@/pages/Discovery';
import { SubmissionList, SubmissionDetail } from '@/pages/Submissions';
import { ContestList, ContestDetail, ContestLeaderboard } from '@/pages/Contests';
import LeaderboardList from '@/pages/Leaderboard/LeaderboardList';
import RatingHistory from '@/pages/Profile/RatingHistory';
import DiscussionDetail from '@/pages/Discussions/DiscussionDetail';
import { LearningPathList, LearningPathDetail } from '@/pages/LearningPaths';
import { InterviewList, InterviewSession, InterviewFeedback } from '@/pages/Interviews';
import { GamificationProfile } from '@/pages/Gamification';
import { Friends, Teams } from '@/pages/Social';
import { NotificationCenter } from '@/pages/Notifications';
import { SavedSearches } from '@/pages/Settings';
import { AdminDashboard, UserManagement, ContentModeration, ProblemReview, AddProblem, CategoryManagement, SystemMonitoring } from '@/pages/Admin';
import { Pricing } from '@/pages/Pricing';
import { Payment, PaymentSuccess } from '@/pages/Payment';
import { TopicList, TopicDetail } from '@/pages/Topics';
import { RecommendedProblems } from '@/pages/Recommendations';
import { StudyPlan } from '@/pages/StudyPlan';
import { CompanyList, CompanyDetail } from '@/pages/Companies';
import { BugHuntPage } from '@/pages/BugHunt';
import { PracticeAnalyticsPage } from '@/pages/PracticeAnalytics';
import CompanyDashboard, { CompanyExamForm, CompanyExamDetail } from '@/pages/Company';
import MyExams, { ExamPlay } from '@/pages/Exams';
import { Resources as InterviewResources } from '@/pages/InterviewResources';

// Components
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import RoleProtectedRoute from '@/components/common/RoleProtectedRoute';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <Router>
          <div className="App">
              <Routes>
                {/* Public routes */}
                <Route path={ROUTES.HOME} element={<Home />} />
                {/* Redirect old /login route to home */}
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
                <Route path={ROUTES.BUG_HUNT} element={<BugHuntPage />} />
                <Route
                  path={ROUTES.PRACTICE_ANALYTICS}
                  element={
                    <ProtectedRoute>
                      <PracticeAnalyticsPage />
                    </ProtectedRoute>
                  }
                />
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
                <Route path={ROUTES.INTERVIEW_RESOURCES} element={<InterviewResources />} />
                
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
                
                {/* Company portal (account type: business) */}
                <Route
                  path={ROUTES.COMPANY_DASHBOARD}
                  element={
                    <RoleProtectedRoute requiredAccountType="business">
                      <CompanyDashboard />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.COMPANY_EXAM_NEW}
                  element={
                    <RoleProtectedRoute requiredAccountType="business">
                      <CompanyExamForm />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path={`${ROUTES.COMPANY_EXAM_DETAIL}/:id`}
                  element={
                    <RoleProtectedRoute requiredAccountType="business">
                      <CompanyExamDetail />
                    </RoleProtectedRoute>
                  }
                />

                {/* Student exams & opportunities */}
                <Route
                  path={ROUTES.MY_EXAMS}
                  element={
                    <RoleProtectedRoute requiredAccountType="student">
                      <MyExams />
                    </RoleProtectedRoute>
                  }
                />
                <Route
                  path={`${ROUTES.EXAM_PLAY}/:id`}
                  element={
                    <RoleProtectedRoute requiredAccountType="student">
                      <ExamPlay />
                    </RoleProtectedRoute>
                  }
                />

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
                  path={ROUTES.ADMIN_PROBLEMS_ADD}
                  element={
                    <ProtectedRoute>
                      <AddProblem />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path={ROUTES.ADMIN_CATEGORIES}
                  element={
                    <ProtectedRoute>
                      <CategoryManagement />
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

