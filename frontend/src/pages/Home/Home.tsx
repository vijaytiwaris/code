// Home page component - LeetCode Style Landing Page

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  const handleRoleSelection = (role: 'student' | 'admin') => {
    if (role === 'student') {
      navigate(ROUTES.USERS_LOGIN);
    } else {
      navigate(ROUTES.ADMIN_LOGIN);
    }
  };

  return (
    <>
      <Helmet>
        <title>LeetCode - A New Way to Learn & Practice Coding</title>
        <meta name="description" content="Level up your coding skills with our platform. Practice problems, participate in contests, and get interview ready!" />
      </Helmet>
      
      <Header />
      
      <div className="home-container">
        {/* Animated Background Elements */}
        <div className="home-background">
          <div className="home-blob home-blob-1"></div>
          <div className="home-blob home-blob-2"></div>
          <div className="home-blob home-blob-3"></div>
        </div>

        {/* Hero Section */}
        <div className="home-hero">
          <div className="home-hero-content">
            {/* Logo/Title */}
            <h1 className="home-title">
              <span className="home-title-gradient">
                LeetCode
              </span>
            </h1>
            <p className="home-subtitle">
              A New Way to Learn & Practice Coding
            </p>
            <p className="home-description">
              Master Data Structures, Algorithms, and prepare for technical interviews with our curated problems and contests.
            </p>

            {/* Role Selection Cards */}
            <div className="home-role-section">
              <p className="home-role-prompt">
                Start Your Journey
              </p>
              <div className="home-role-grid">
                {/* User Card */}
                <div 
                  onClick={() => handleRoleSelection('student')}
                  className="home-role-card-wrapper"
                >
                  {/* Gradient Border Wrapper */}
                  <div className="home-role-card-border home-role-card-border-seeker"></div>
                  <div className="home-role-card">
                    <div className="home-role-card-content">
                      <div className="home-role-icon-container">
                        <svg className="home-role-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                        </svg>
                      </div>
                      <h3 className="home-role-title">Practice & Learn</h3>
                      <p className="home-role-description">
                        Solve coding problems, learn from solutions, and track your progress across different topics.
                      </p>
                      <ul className="home-role-features">
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">1500+ Coding Problems</span>
                        </li>
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Multiple Programming Languages</span>
                        </li>
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Interview Preparation</span>
                        </li>
                      </ul>
                      <Button 
                        variant="primary" 
                        size="lg" 
                        fullWidth
                        className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg hover:shadow-xl active:scale-95 transition-all duration-200 font-semibold"
                      >
                        Start Practicing →
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Admin Card */}
                <div 
                  onClick={() => handleRoleSelection('admin')}
                  className="home-role-card-wrapper"
                >
                  {/* Gradient Border Wrapper */}
                  <div className="home-role-card-border home-role-card-border-provider"></div>
                  <div className="home-role-card">
                    <div className="home-role-card-content">
                      <div className="home-role-icon-container">
                        <svg className="home-role-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                      <h3 className="home-role-title home-role-title-provider">Admin Portal</h3>
                      <p className="home-role-description">
                        Manage problems, monitor submissions, and oversee the platform with powerful admin tools.
                      </p>
                      <ul className="home-role-features">
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">Problem Management</span>
                        </li>
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">User Analytics</span>
                        </li>
                        <li className="home-role-feature-item">
                          <div className="home-role-feature-icon">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <span className="home-role-feature-text">System Monitoring</span>
                        </li>
                      </ul>
                      <Button 
                        variant="primary" 
                        size="lg" 
                        fullWidth
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl active:scale-95 transition-all duration-200 font-semibold"
                      >
                        Admin Login →
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Section */}
            <div className="home-features">
              <div className="home-features-header">
                <h2 className="home-features-title">
                  Why Choose <span className="home-features-title-gradient">LeetCode</span>?
                </h2>
                <p className="home-features-subtitle">
                  Everything you need to master coding and ace your technical interviews
                </p>
              </div>
              <div className="home-features-grid">
                {/* Feature 1: Problems */}
                <div className="home-feature-card-wrapper">
                  {/* Gradient Border on Hover */}
                  <div className="home-feature-card-border home-feature-card-border-1"></div>
                  <div className="home-feature-card">
                    <div className="home-feature-content">
                      <div className="home-feature-icon-wrapper">
                        <div className="home-feature-icon-glow home-feature-icon-glow-1"></div>
                        <div className="home-feature-icon-container">
                          <svg className="home-feature-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                          </svg>
                        </div>
                      </div>
                      <h3 className="home-feature-title home-feature-title-1">
                        Curated Problems
                      </h3>
                      <p className="home-feature-description">
                        Hand-picked problems from Easy to Hard, organized by topics and company tags
                      </p>
                    </div>
                  </div>
                </div>

                {/* Feature 2: Contests */}
                <div className="home-feature-card-wrapper">
                  {/* Gradient Border on Hover */}
                  <div className="home-feature-card-border home-feature-card-border-2"></div>
                  <div className="home-feature-card">
                    <div className="home-feature-content">
                      <div className="home-feature-icon-wrapper">
                        <div className="home-feature-icon-glow home-feature-icon-glow-2"></div>
                        <div className="home-feature-icon-container home-feature-icon-container-2">
                          <svg className="home-feature-icon home-feature-icon-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                      </div>
                      <h3 className="home-feature-title home-feature-title-2">
                        Weekly Contests
                      </h3>
                      <p className="home-feature-description">
                        Compete with developers worldwide and climb the global leaderboard
                      </p>
                    </div>
                  </div>
                </div>

                {/* Feature 3: Community */}
                <div className="home-feature-card-wrapper">
                  {/* Gradient Border on Hover */}
                  <div className="home-feature-card-border home-feature-card-border-3"></div>
                  <div className="home-feature-card">
                    <div className="home-feature-content">
                      <div className="home-feature-icon-wrapper">
                        <div className="home-feature-icon-glow home-feature-icon-glow-3"></div>
                        <div className="home-feature-icon-container home-feature-icon-container-3">
                          <svg className="home-feature-icon home-feature-icon-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                          </svg>
                        </div>
                      </div>
                      <h3 className="home-feature-title home-feature-title-3">
                        Active Community
                      </h3>
                      <p className="home-feature-description">
                        Learn from discussions, share solutions, and grow with fellow developers
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="home-stats">
              <div className="home-stats-grid">
                <div className="home-stat-card">
                  <div className="home-stat-value">1500+</div>
                  <div className="home-stat-label">Problems</div>
                </div>
                <div className="home-stat-card">
                  <div className="home-stat-value">50K+</div>
                  <div className="home-stat-label">Users</div>
                </div>
                <div className="home-stat-card">
                  <div className="home-stat-value">100+</div>
                  <div className="home-stat-label">Contests</div>
                </div>
                <div className="home-stat-card">
                  <div className="home-stat-value">10M+</div>
                  <div className="home-stat-label">Submissions</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default Home;
