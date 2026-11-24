// Home page component - Clean & Simple AI-Era Landing Page

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import './Home.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>LeetCode - AI-Era Coding Practice</title>
        <meta
          name="description"
          content="Practice coding problems, debug real-world code in Bug Hunt, and learn with a Socratic AI Mentor."
        />
      </Helmet>

      <Header />

      <main className="home-simple">
        <div className="home-simple-inner">
          {/* Badge */}
          <div className="home-badge">Python &amp; JavaScript • AI-Era Practice</div>

          {/* Hero */}
          <h1 className="home-heading">
            Code Smarter. <span>Think Deeper.</span>
          </h1>
          <p className="home-lead">
            Practice curated algorithms, hunt real-world bugs, and sharpen your problem-solving
            with a Socratic AI Mentor.
          </p>

          {/* Primary Actions */}
          <div className="home-actions">
            <button
              type="button"
              className="home-btn home-btn-primary"
              onClick={() => navigate(ROUTES.PROBLEMS)}
            >
              Explore Problems →
            </button>
            <button
              type="button"
              className="home-btn home-btn-secondary"
              onClick={() => navigate(ROUTES.BUG_HUNT)}
            >
              Bug Hunt Arena
            </button>
          </div>

          {/* Portal Access */}
          <div className="home-portals">
            <div
              className="home-portal-card"
              onClick={() => navigate(ROUTES.USERS_LOGIN)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(ROUTES.USERS_LOGIN)}
            >
              <div className="home-portal-header">
                <span className="home-portal-tag home-portal-tag-student">Student</span>
                <span className="home-portal-arrow">→</span>
              </div>
              <h2 className="home-portal-title">Practice &amp; Learn</h2>
              <p className="home-portal-desc">
                Solve DSA &amp; system problems, track progress, and unlock gated code reviews.
              </p>
            </div>

            <div
              className="home-portal-card"
              onClick={() => navigate(ROUTES.ADMIN_LOGIN)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(ROUTES.ADMIN_LOGIN)}
            >
              <div className="home-portal-header">
                <span className="home-portal-tag home-portal-tag-admin">Admin</span>
                <span className="home-portal-arrow">→</span>
              </div>
              <h2 className="home-portal-title">Admin Portal</h2>
              <p className="home-portal-desc">
                Manage problems, review AI-generated content, and monitor platform health.
              </p>
            </div>
          </div>

          {/* 3 Compact Highlights */}
          <div className="home-highlights">
            <div className="home-highlight-item">
              <h3>Socratic AI Mentor</h3>
              <p>4-tier guided hints that help you reason without spoiling the answer.</p>
            </div>
            <div className="home-highlight-item">
              <h3>Bug Hunt Arena</h3>
              <p>Find failing edge cases and fix broken Python &amp; JavaScript snippets.</p>
            </div>
            <div className="home-highlight-item">
              <h3>Empirical Big-O</h3>
              <p>Measure real runtime scaling and practice production-grade problems.</p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default Home;
