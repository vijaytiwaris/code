/**
 * Content Moderation Page
 * 
 * Reported content queue, review and take action, content removal, user warnings
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { adminService } from '@/services/adminService';
import { ContentReport, ReportFilters, ReportStatus } from '@/types/admin';
import AdminLayout from '@/components/AdminLayout';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './AdminContentModeration.css';

const ContentModeration: React.FC = () => {
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<ContentReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [filters, setFilters] = useState<ReportFilters>({
    reportStatus: 'pending',
  });
  const [showReviewModal, setShowReviewModal] = useState<boolean>(false);
  const [reviewStatus, setReviewStatus] = useState<ReportStatus>('resolved');
  const [reviewNotes, setReviewNotes] = useState<string>('');

  useEffect(() => {
    loadReports();
  }, [filters]);

  const loadReports = async () => {
    try {
      setLoading(true);
      const response = await adminService.getReports(filters);
      if (response.success && response.data) {
        setReports(response.data);
      } else {
        toast.error(response.message || 'Failed to load reports');
      }
    } catch (error: any) {
      toast.error('Failed to load reports');
      console.error('Load reports error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (reportId: string) => {
    try {
      const response = await adminService.assignReport(reportId);
      if (response.success) {
        toast.success('Report assigned successfully');
        loadReports();
      } else {
        toast.error(response.message || 'Failed to assign report');
      }
    } catch (error: any) {
      toast.error('Failed to assign report');
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedReport) return;

    try {
      const response = await adminService.updateReportStatus(
        selectedReport.id,
        reviewStatus,
        reviewNotes
      );
      if (response.success) {
        toast.success('Report status updated successfully');
        setShowReviewModal(false);
        setReviewNotes('');
        loadReports();
        setSelectedReport(null);
      } else {
        toast.error(response.message || 'Failed to update report status');
      }
    } catch (error: any) {
      toast.error('Failed to update report status');
    }
  };

  const getStatusColor = (status: ReportStatus) => {
    switch (status) {
      case 'pending':
        return 'status-pending';
      case 'reviewing':
        return 'status-reviewing';
      case 'resolved':
        return 'status-resolved';
      case 'dismissed':
        return 'status-dismissed';
      case 'false_positive':
        return 'status-false-positive';
      default:
        return '';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'priority-urgent';
      case 'high':
        return 'priority-high';
      case 'medium':
        return 'priority-medium';
      case 'low':
        return 'priority-low';
      default:
        return '';
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Content Moderation - Admin Panel - LeetCode</title>
        <meta name="description" content="Review and moderate reported content" />
      </Helmet>

      <div className="admin-content-moderation">
        <div className="admin-content-moderation-header">
          <h1>Content Moderation</h1>
          <div className="admin-report-filters">
            <select
              value={filters.reportStatus || 'all'}
              onChange={(e) => setFilters({ ...filters, reportStatus: e.target.value === 'all' ? undefined : e.target.value as ReportStatus })}
              className="admin-report-filter"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="reviewing">Reviewing</option>
              <option value="resolved">Resolved</option>
              <option value="dismissed">Dismissed</option>
            </select>
            <select
              value={filters.priority || 'all'}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value === 'all' ? undefined : e.target.value as any })}
              className="admin-report-filter"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div className="admin-content-moderation-content">
          <div className="admin-reports-list">
            {loading ? (
              <div className="admin-reports-loading">Loading reports...</div>
            ) : reports.length === 0 ? (
              <div className="admin-reports-empty">No reports found</div>
            ) : (
              reports.map((report) => (
                <div
                  key={report.id}
                  className={`admin-report-item ${selectedReport?.id === report.id ? 'selected' : ''}`}
                  onClick={() => setSelectedReport(report)}
                >
                  <div className="admin-report-header">
                    <div className="admin-report-meta">
                      <span className={`admin-report-status ${getStatusColor(report.reportStatus)}`}>
                        {report.reportStatus}
                      </span>
                      <span className={`admin-report-priority ${getPriorityColor(report.priority)}`}>
                        {report.priority}
                      </span>
                      <span className="admin-report-type">{report.resourceType}</span>
                    </div>
                    <span className="admin-report-date">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="admin-report-reason">
                    <strong>Reason:</strong> {report.reportReason}
                  </div>
                  {report.reportDescription && (
                    <div className="admin-report-description">
                      {report.reportDescription.substring(0, 100)}...
                    </div>
                  )}
                  {!report.assignedTo && (
                    <button
                      className="admin-report-assign-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAssign(report.id);
                      }}
                    >
                      Assign to Me
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          {selectedReport && (
            <div className="admin-report-details">
              <h2>Report Details</h2>
              <div className="admin-report-details-content">
                <div className="admin-report-detail-item">
                  <label>Status:</label>
                  <span className={`admin-report-status ${getStatusColor(selectedReport.reportStatus)}`}>
                    {selectedReport.reportStatus}
                  </span>
                </div>
                <div className="admin-report-detail-item">
                  <label>Priority:</label>
                  <span className={`admin-report-priority ${getPriorityColor(selectedReport.priority)}`}>
                    {selectedReport.priority}
                  </span>
                </div>
                <div className="admin-report-detail-item">
                  <label>Resource Type:</label>
                  <span>{selectedReport.resourceType}</span>
                </div>
                <div className="admin-report-detail-item">
                  <label>Resource ID:</label>
                  <span>{selectedReport.resourceId}</span>
                </div>
                <div className="admin-report-detail-item">
                  <label>Reason:</label>
                  <span>{selectedReport.reportReason}</span>
                </div>
                {selectedReport.reportDescription && (
                  <div className="admin-report-detail-item">
                    <label>Description:</label>
                    <p>{selectedReport.reportDescription}</p>
                  </div>
                )}
                {selectedReport.reviewNotes && (
                  <div className="admin-report-detail-item">
                    <label>Review Notes:</label>
                    <p>{selectedReport.reviewNotes}</p>
                  </div>
                )}
                {selectedReport.resolutionAction && (
                  <div className="admin-report-detail-item">
                    <label>Resolution:</label>
                    <span>{selectedReport.resolutionAction}</span>
                  </div>
                )}
                <div className="admin-report-actions">
                  <Button
                    variant="primary"
                    onClick={() => setShowReviewModal(true)}
                  >
                    Review Report
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Review Modal */}
        {showReviewModal && selectedReport && (
          <div className="admin-modal-overlay" onClick={() => setShowReviewModal(false)}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
              <h2>Review Report</h2>
              <div className="admin-modal-form">
                <label>Status:</label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value as ReportStatus)}
                  className="admin-modal-select"
                >
                  <option value="resolved">Resolved</option>
                  <option value="dismissed">Dismissed</option>
                  <option value="false_positive">False Positive</option>
                </select>
              </div>
              <div className="admin-modal-form">
                <label>Review Notes:</label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Enter review notes..."
                  rows={4}
                />
              </div>
              <div className="admin-modal-actions">
                <Button variant="outline" onClick={() => setShowReviewModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={handleUpdateStatus}>
                  Update Status
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ContentModeration;



