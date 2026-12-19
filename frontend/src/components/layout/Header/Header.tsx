// Header component - Mobile Responsive with Search Icon

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import NotificationBell from '@/components/NotificationBell';
import ThemeToggle from '@/components/common/ThemeToggle';
import './Header.css';

const Header: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');

  const handleLogout = () => {
    dispatch(logout());
    setIsMobileMenuOpen(false);
  };

  const getAccountType = () => {
    return user?.accountType || (user as any)?.accountInfo?.accountType;
  };

  const getDashboardRoute = () => {
    const accountType = getAccountType();
    if (accountType === 'admin') {
      return ROUTES.ADMIN_DASHBOARD;
    } else if (accountType === 'student') {
      return ROUTES.USERS_DASHBOARD;
    } else if (accountType === 'business') {
      return ROUTES.COMPANY_DASHBOARD;
    }
    return ROUTES.DASHBOARD;
  };

  const handleWelcomeClick = () => {
    if (!user) return;
    navigate(getDashboardRoute());
    setIsMobileMenuOpen(false);
  };

  const handleLinkClick = () => {
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (mobileSearchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(mobileSearchQuery.trim())}`);
      setMobileSearchQuery('');
      setIsMobileMenuOpen(false);
    }
  };

  const handleSearchIconClick = () => {
    navigate('/search');
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-content">
          {/* Logo */}
          <Link to={ROUTES.HOME} className="header-logo">
            <span className="header-logo-text">LeetCode</span>
          </Link>

          {/* Search Bar - Desktop */}
          <form className="header-search header-search-desktop" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search problems..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="header-search-input"
            />
            <button type="submit" className="header-search-btn" aria-label="Search">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-menu-toggle"
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>

          {/* Desktop Navigation */}
          <nav className="header-nav header-nav-desktop">
            {isAuthenticated ? (
              <>
                <span
                  className="header-welcome header-welcome-clickable"
                  onClick={handleWelcomeClick}
                  title="Go to Dashboard"
                >
                  Welcome, {user?.firstName}!
                </span>
                <Link to={getDashboardRoute()} className="header-link">Dashboard</Link>
                {getAccountType() !== 'business' && (
                  <>
                    <Link to={ROUTES.PROBLEMS} className="header-link">Problems</Link>
                    <Link to={ROUTES.BUG_HUNT} className="header-link" style={{ color: '#6366f1', fontWeight: 600 }}>🎯 Bug Hunt</Link>
                    <Link to={ROUTES.PRACTICE_ANALYTICS} className="header-link">📊 Analytics</Link>
                    <Link to={ROUTES.DISCOVERY} className="header-link">Discover</Link>
                    <Link to={ROUTES.CONTESTS} className="header-link">Contests</Link>
                  </>
                )}
                {getAccountType() === 'student' && (
                  <Link to={ROUTES.MY_EXAMS} className="header-link">Exams &amp; Jobs</Link>
                )}
                {getAccountType() !== 'business' && (
                  <>
                    <Link to={ROUTES.SUBMISSIONS} className="header-link">Submissions</Link>
                    <Link to={ROUTES.PROFILE} className="header-link">Profile</Link>
                  </>
                )}
                <ThemeToggle />
                <NotificationBell />
                <Button variant="outline" size="sm" onClick={handleLogout}>Logout</Button>
              </>
            ) : (
              <>
                <Link to={ROUTES.USERS_LOGIN} className="header-link">For Users</Link>
                <Link to={ROUTES.ADMIN_LOGIN} className="header-link">For Companies</Link>
                <ThemeToggle />
                <Link to={ROUTES.REGISTER}>
                  <Button variant="primary" size="sm">Sign Up</Button>
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* Mobile Menu */}
        <div className={`mobile-menu ${isMobileMenuOpen ? 'mobile-menu-open' : ''}`}>
          {/* Mobile Search */}
          <form className="mobile-search" onSubmit={handleMobileSearch}>
            <input
              type="text"
              placeholder="Search problems..."
              value={mobileSearchQuery}
              onChange={(e) => setMobileSearchQuery(e.target.value)}
              className="mobile-search-input"
            />
            <button type="submit" className="mobile-search-btn" aria-label="Search">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>

          {/* Mobile Navigation */}
          <nav className="mobile-nav">
            {isAuthenticated ? (
              <>
                <span
                  className="mobile-welcome"
                  onClick={handleWelcomeClick}
                >
                  👋 Welcome, {user?.firstName}!
                </span>
                <Link to={getDashboardRoute()} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">📊</span> Dashboard
                </Link>
                {getAccountType() !== 'business' && (
                  <>
                <Link to={ROUTES.PROBLEMS} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">💻</span> Problems
                </Link>
                <Link to={ROUTES.BUG_HUNT} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">🎯</span> Bug Hunt
                </Link>
                <Link to={ROUTES.PRACTICE_ANALYTICS} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">📊</span> Process Analytics
                </Link>
                <Link to={ROUTES.DISCOVERY} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">🔍</span> Discover
                </Link>
                <Link to={ROUTES.CONTESTS} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">🏆</span> Contests
                </Link>
                  </>
                )}
                {getAccountType() === 'student' && (
                  <Link to={ROUTES.MY_EXAMS} className="mobile-link" onClick={handleLinkClick}>
                    <span className="mobile-link-icon">💼</span> Exams &amp; Jobs
                  </Link>
                )}
                {getAccountType() !== 'business' && (
                  <>
                <Link to={ROUTES.SUBMISSIONS} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">📝</span> Submissions
                </Link>
                <Link to={ROUTES.PROFILE} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">👤</span> Profile
                </Link>
                  </>
                )}
                <button className="mobile-logout" onClick={handleLogout}>
                  <span className="mobile-link-icon">🚪</span> Logout
                </button>
              </>
            ) : (
              <>
                <Link to={ROUTES.USERS_LOGIN} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">👤</span> For Users
                </Link>
                <Link to={ROUTES.ADMIN_LOGIN} className="mobile-link" onClick={handleLinkClick}>
                  <span className="mobile-link-icon">🔐</span> For Companies
                </Link>
                <Link to={ROUTES.REGISTER} className="mobile-signup" onClick={handleLinkClick}>
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
