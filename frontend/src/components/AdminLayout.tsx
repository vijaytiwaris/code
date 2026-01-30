/**
 * Admin Layout Component
 * 
 * Layout wrapper for admin panel pages with sidebar navigation
 */

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { logout } from '@/store/slices/authSlice';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import './AdminLayout.css';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = () => {
    dispatch(logout());
    navigate(ROUTES.HOME);
  };

  const menuItems = [
    { path: ROUTES.ADMIN_DASHBOARD, label: 'Dashboard', icon: '📊' },
    { path: ROUTES.ADMIN_USERS, label: 'User Management', icon: '👥' },
    { path: ROUTES.ADMIN_MODERATION, label: 'Content Moderation', icon: '🛡️' },
    { path: ROUTES.ADMIN_PROBLEMS, label: 'Problem Review', icon: '📝' },
    { path: ROUTES.ADMIN_CATEGORIES, label: 'Category Management', icon: '📁' },
    { path: ROUTES.ADMIN_MONITORING, label: 'System Monitoring', icon: '📊' },
  ];

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="admin-sidebar-header">
          <h2>Admin Panel</h2>
          <button
            className="admin-sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? '◀' : '▶'}
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`admin-sidebar-item ${isActive(item.path) ? 'active' : ''}`}
            >
              <span className="admin-sidebar-icon">{item.icon}</span>
              {sidebarOpen && <span className="admin-sidebar-label">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          {sidebarOpen && (
            <>
              <div className="admin-sidebar-user">
                <span>{user?.firstName} {user?.lastName}</span>
                <span className="admin-sidebar-user-email">{user?.email}</span>
              </div>
              <Button variant="outline" size="sm" onClick={handleLogout} className="admin-sidebar-logout">
                Logout
              </Button>
            </>
          )}
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="admin-header-content">
            <h1 className="admin-header-title">
              {menuItems.find(item => isActive(item.path))?.label || 'Admin Panel'}
            </h1>
            <div className="admin-header-actions">
              <Link to={ROUTES.DASHBOARD} className="admin-header-link">
                User Dashboard
              </Link>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;

