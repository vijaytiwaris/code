/**
 * Problem Review Page
 * 
 * Problem review queue, approve/reject problems, edit problem content
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/AdminLayout';
import Button from '@/components/common/Button';
import { problemService } from '@/services/problemService';
import { Problem } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import toast from 'react-hot-toast';
import './AdminProblemReview.css';

const ProblemReview: React.FC = () => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published' | 'archived'>('all');
  const [showStatusModal, setShowStatusModal] = useState<boolean>(false);
  const [newStatus, setNewStatus] = useState<'draft' | 'published' | 'archived'>('published');

  useEffect(() => {
    loadProblems();
  }, [statusFilter]);

  const loadProblems = async () => {
    try {
      setLoading(true);
      const filters: any = {};
      if (statusFilter !== 'all') {
        filters.status = statusFilter;
      }
      const response = await problemService.getAllProblems(filters);
      if (response.success && response.data) {
        setProblems(response.data);
      } else {
        toast.error(response.message || 'Failed to load problems');
      }
    } catch (error: any) {
      toast.error('Failed to load problems');
      console.error('Load problems error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async () => {
    if (!selectedProblem) return;

    try {
      const response = await problemService.updateProblem(selectedProblem.id, { status: newStatus });
      if (response.success && response.data) {
        toast.success(`Problem status updated to ${newStatus}`);
        setShowStatusModal(false);
        loadProblems();
        setSelectedProblem(null);
      } else {
        toast.error(response.message || 'Failed to update problem status');
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to update problem status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'status-draft';
      case 'published':
        return 'status-published';
      case 'archived':
        return 'status-archived';
      default:
        return '';
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Problem Review - Admin Panel - LeetCode</title>
        <meta name="description" content="Review and approve community-submitted problems" />
      </Helmet>

      <div className="admin-problem-review">
        <div className="admin-problem-review-header">
          <h1>Problem Review Queue</h1>
          <div className="admin-review-header-actions">
            <Link to={ROUTES.ADMIN_PROBLEMS_ADD}>
              <Button variant="primary">+ Add New Problem</Button>
            </Link>
          </div>
          <div className="admin-review-filters">
            <button
              className={`admin-review-filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All
            </button>
            <button
              className={`admin-review-filter-btn ${statusFilter === 'draft' ? 'active' : ''}`}
              onClick={() => setStatusFilter('draft')}
            >
              Draft
            </button>
            <button
              className={`admin-review-filter-btn ${statusFilter === 'published' ? 'active' : ''}`}
              onClick={() => setStatusFilter('published')}
            >
              Published
            </button>
            <button
              className={`admin-review-filter-btn ${statusFilter === 'archived' ? 'active' : ''}`}
              onClick={() => setStatusFilter('archived')}
            >
              Archived
            </button>
          </div>
        </div>

        <div className="admin-problem-review-content">
          <div className="admin-reviews-list">
            {loading ? (
              <div className="admin-reviews-loading">Loading problems...</div>
            ) : problems.length === 0 ? (
              <div className="admin-reviews-empty">
                <p>No problems found. {statusFilter !== 'all' && `Try changing the status filter.`}</p>
              </div>
            ) : (
              problems.map((problem) => (
                <div
                  key={problem.id}
                  className={`admin-review-item ${selectedProblem?.id === problem.id ? 'selected' : ''}`}
                  onClick={() => setSelectedProblem(problem)}
                >
                  <div className="admin-review-header">
                    <div className="admin-review-title">
                      <Link
                        to={`${ROUTES.PROBLEM_DETAIL}/${problem.id}`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {problem.problemTitle}
                      </Link>
                    </div>
                    <span className={`admin-review-status ${getStatusColor(problem.status)}`}>
                      {problem.status}
                    </span>
                  </div>
                  <div className="admin-review-meta">
                    <span>Difficulty: {problem.difficultyLevel}</span>
                    <span>Created: {new Date(problem.createdAt).toLocaleDateString()}</span>
                    {problem.isPremium && <span className="premium-badge">Premium</span>}
                  </div>
                </div>
              ))
            )}
          </div>

          {selectedProblem && (
            <div className="admin-review-details">
              <h2>Problem Details</h2>
              <div className="admin-review-details-content">
                <div className="admin-review-detail-item">
                  <label>Title:</label>
                  <Link to={`${ROUTES.PROBLEM_DETAIL}/${selectedProblem.id}`}>
                    {selectedProblem.problemTitle}
                  </Link>
                </div>
                <div className="admin-review-detail-item">
                  <label>Status:</label>
                  <span className={`admin-review-status ${getStatusColor(selectedProblem.status)}`}>
                    {selectedProblem.status}
                  </span>
                </div>
                <div className="admin-review-detail-item">
                  <label>Difficulty:</label>
                  <span>{selectedProblem.difficultyLevel}</span>
                </div>
                <div className="admin-review-detail-item">
                  <label>Created:</label>
                  <span>{new Date(selectedProblem.createdAt).toLocaleString()}</span>
                </div>
                <div className="admin-review-detail-item">
                  <label>Updated:</label>
                  <span>{new Date(selectedProblem.updatedAt).toLocaleString()}</span>
                </div>
                {selectedProblem.isPremium && (
                  <div className="admin-review-detail-item">
                    <label>Premium:</label>
                    <span>Yes</span>
                  </div>
                )}
                <div className="admin-review-actions">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setNewStatus('published');
                      setShowStatusModal(true);
                    }}
                    disabled={selectedProblem.status === 'published'}
                  >
                    Publish
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setNewStatus('draft');
                      setShowStatusModal(true);
                    }}
                    disabled={selectedProblem.status === 'draft'}
                  >
                    Set to Draft
                  </Button>
                  <Button
                    variant="outline"
                    className="danger"
                    onClick={() => {
                      setNewStatus('archived');
                      setShowStatusModal(true);
                    }}
                    disabled={selectedProblem.status === 'archived'}
                  >
                    Archive
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Status Change Modal */}
        {showStatusModal && selectedProblem && (
          <div className="admin-modal-overlay" onClick={() => setShowStatusModal(false)}>
            <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
              <h2>Change Problem Status</h2>
              <p>Problem: <strong>{selectedProblem.problemTitle}</strong></p>
              <p>Current Status: <strong>{selectedProblem.status}</strong></p>
              <div className="admin-modal-form">
                <label>New Status:</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as 'draft' | 'published' | 'archived')}
                  className="admin-status-select"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div className="admin-modal-actions">
                <Button variant="outline" onClick={() => setShowStatusModal(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  onClick={handleStatusChange}
                >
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

export default ProblemReview;



