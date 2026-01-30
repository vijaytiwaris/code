/**
 * System Monitoring Page
 * 
 * System health metrics, code execution queue status, error logs, performance metrics
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import AdminLayout from '@/components/AdminLayout';
import toast from 'react-hot-toast';
import './AdminSystemMonitoring.css';

interface SystemMetric {
  id: string;
  metricName: string;
  metricValue: number;
  metricUnit: string | null;
  metricCategory: string;
  recordedAt: Date;
  status: 'healthy' | 'warning' | 'critical';
}

const SystemMonitoring: React.FC = () => {
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);

  useEffect(() => {
    loadMetrics();
    if (autoRefresh) {
      const interval = setInterval(loadMetrics, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const loadMetrics = async () => {
    try {
      // In a real app, fetch from API
      // For now, placeholder
      setLoading(false);
    } catch (error) {
      toast.error('Failed to load system metrics');
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'status-healthy';
      case 'warning':
        return 'status-warning';
      case 'critical':
        return 'status-critical';
      default:
        return '';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return '✅';
      case 'warning':
        return '⚠️';
      case 'critical':
        return '🔴';
      default:
        return '❓';
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>System Monitoring - Admin Panel - LeetCode</title>
        <meta name="description" content="Monitor system health and performance" />
      </Helmet>

      <div className="admin-system-monitoring">
        <div className="admin-system-monitoring-header">
          <h1>System Monitoring</h1>
          <div className="admin-monitoring-controls">
            <label className="admin-auto-refresh-toggle">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
              />
              Auto Refresh (30s)
            </label>
            <button className="admin-refresh-btn" onClick={loadMetrics}>
              🔄 Refresh
            </button>
          </div>
        </div>

        <div className="admin-system-health">
          <h2>System Health</h2>
          <div className="admin-health-metrics">
            <div className="admin-health-metric">
              <div className="admin-health-metric-header">
                <span className="admin-health-metric-name">Server Status</span>
                <span className={`admin-health-status ${getStatusColor('healthy')}`}>
                  {getStatusIcon('healthy')} Healthy
                </span>
              </div>
              <div className="admin-health-metric-value">Operational</div>
            </div>

            <div className="admin-health-metric">
              <div className="admin-health-metric-header">
                <span className="admin-health-metric-name">Database</span>
                <span className={`admin-health-status ${getStatusColor('healthy')}`}>
                  {getStatusIcon('healthy')} Healthy
                </span>
              </div>
              <div className="admin-health-metric-value">Connected</div>
            </div>

            <div className="admin-health-metric">
              <div className="admin-health-metric-header">
                <span className="admin-health-metric-name">Code Execution Queue</span>
                <span className={`admin-health-status ${getStatusColor('warning')}`}>
                  {getStatusIcon('warning')} Warning
                </span>
              </div>
              <div className="admin-health-metric-value">15 pending</div>
            </div>

            <div className="admin-health-metric">
              <div className="admin-health-metric-header">
                <span className="admin-health-metric-name">API Performance</span>
                <span className={`admin-health-status ${getStatusColor('healthy')}`}>
                  {getStatusIcon('healthy')} Healthy
                </span>
              </div>
              <div className="admin-health-metric-value">Avg: 120ms</div>
            </div>
          </div>
        </div>

        <div className="admin-monitoring-sections">
          <div className="admin-monitoring-section">
            <h2>Code Execution Queue</h2>
            <div className="admin-queue-status">
              <div className="admin-queue-metric">
                <span className="admin-queue-label">Pending:</span>
                <span className="admin-queue-value">15</span>
              </div>
              <div className="admin-queue-metric">
                <span className="admin-queue-label">Processing:</span>
                <span className="admin-queue-value">3</span>
              </div>
              <div className="admin-queue-metric">
                <span className="admin-queue-label">Completed (24h):</span>
                <span className="admin-queue-value">1,234</span>
              </div>
              <div className="admin-queue-metric">
                <span className="admin-queue-label">Failed (24h):</span>
                <span className="admin-queue-value error">12</span>
              </div>
              <div className="admin-queue-metric">
                <span className="admin-queue-label">Avg Wait Time:</span>
                <span className="admin-queue-value">2.5s</span>
              </div>
              <div className="admin-queue-metric">
                <span className="admin-queue-label">Avg Execution Time:</span>
                <span className="admin-queue-value">1.2s</span>
              </div>
            </div>
          </div>

          <div className="admin-monitoring-section">
            <h2>Performance Metrics</h2>
            <div className="admin-performance-metrics">
              <div className="admin-performance-metric">
                <div className="admin-performance-label">CPU Usage</div>
                <div className="admin-performance-bar">
                  <div className="admin-performance-fill" style={{ width: '45%' }}></div>
                </div>
                <div className="admin-performance-value">45%</div>
              </div>
              <div className="admin-performance-metric">
                <div className="admin-performance-label">Memory Usage</div>
                <div className="admin-performance-bar">
                  <div className="admin-performance-fill" style={{ width: '62%' }}></div>
                </div>
                <div className="admin-performance-value">62%</div>
              </div>
              <div className="admin-performance-metric">
                <div className="admin-performance-label">Disk Usage</div>
                <div className="admin-performance-bar">
                  <div className="admin-performance-fill" style={{ width: '38%' }}></div>
                </div>
                <div className="admin-performance-value">38%</div>
              </div>
            </div>
          </div>

          <div className="admin-monitoring-section">
            <h2>Recent Errors</h2>
            <div className="admin-error-logs">
              {loading ? (
                <div className="admin-error-loading">Loading error logs...</div>
              ) : (
                <div className="admin-error-empty">
                  <p>No recent errors. Error logs API integration needed.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default SystemMonitoring;



