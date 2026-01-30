/**
 * Admin Dashboard Page
 * 
 * Platform statistics, charts, and recent activity
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { adminService } from '@/services/adminService';
import { AdminDashboardStats } from '@/types/admin';
import AdminLayout from '@/components/AdminLayout';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboardStats();
      if (response.success && response.data) {
        setStats(response.data);
      } else {
        toast.error(response.message || 'Failed to load dashboard data');
      }
    } catch (error: any) {
      toast.error('Failed to load dashboard data');
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <Helmet>
          <title>Admin Dashboard - LeetCode</title>
        </Helmet>
        <div className="admin-dashboard-loading">Loading...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Helmet>
        <title>Admin Dashboard - LeetCode</title>
        <meta name="description" content="Admin panel dashboard with platform statistics" />
      </Helmet>

      <div className="admin-dashboard">
        <div className="admin-dashboard-header">
          <h1>Platform Overview</h1>
          <button className="admin-dashboard-refresh" onClick={loadDashboardData}>
            🔄 Refresh
          </button>
        </div>

        {stats && (
          <div className="admin-dashboard-stats">
            <div className="admin-stat-card">
              <div className="admin-stat-icon">👥</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">{stats.totalUsers.toLocaleString()}</div>
                <div className="admin-stat-label">Total Users</div>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">✅</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">{stats.activeUsers.toLocaleString()}</div>
                <div className="admin-stat-label">Active Users</div>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">📝</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">{stats.totalProblems.toLocaleString()}</div>
                <div className="admin-stat-label">Total Problems</div>
              </div>
            </div>

            <div className="admin-stat-card warning">
              <div className="admin-stat-icon">⚠️</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">{stats.pendingReports.toLocaleString()}</div>
                <div className="admin-stat-label">Pending Reports</div>
              </div>
            </div>

            <div className="admin-stat-card warning">
              <div className="admin-stat-icon">📋</div>
              <div className="admin-stat-content">
                <div className="admin-stat-value">{stats.pendingReviews.toLocaleString()}</div>
                <div className="admin-stat-label">Pending Reviews</div>
              </div>
            </div>
          </div>
        )}

        <div className="admin-dashboard-sections">
          <div className="admin-dashboard-section">
            <h2>Quick Actions</h2>
            <div className="admin-quick-actions">
              <button className="admin-quick-action-btn">Review Reports</button>
              <button className="admin-quick-action-btn">Review Problems</button>
              <button className="admin-quick-action-btn">View Users</button>
              <button className="admin-quick-action-btn">System Config</button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;



