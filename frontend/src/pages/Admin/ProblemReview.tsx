/**
 * Problem Review Page
 * 
 * Problem review queue, approve/reject problems, edit problem content,
 * and AI Content Pipeline management (Section 5 & 10 of docs/ai-content-pipeline.md)
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import AdminLayout from '@/components/AdminLayout';
import Button from '@/components/common/Button';
import { problemService } from '@/services/problemService';
import { contentPipelineService, ContentHealthData } from '@/services/contentPipelineService';
import { Problem } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import toast from 'react-hot-toast';
import './AdminProblemReview.css';

const ProblemReview: React.FC = () => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'needs_review' | 'draft' | 'published' | 'archived'>('all');
  const [showStatusModal, setShowStatusModal] = useState<boolean>(false);
  const [newStatus, setNewStatus] = useState<'draft' | 'published' | 'archived' | 'needs_review'>('published');
  const [healthData, setHealthData] = useState<ContentHealthData | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  useEffect(() => {
    loadProblems();
    loadPipelineHealth();
  }, [statusFilter]);

  const loadPipelineHealth = async () => {
    try {
      const res = await contentPipelineService.getHealth();
      if (res.success && res.data) {
        setHealthData(res.data);
      }
    } catch (err) {
      console.warn('Failed to fetch pipeline health:', err);
    }
  };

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
      const response = await problemService.updateProblem(selectedProblem.id, { status: newStatus as any });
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

  const handleReviewAction = async (action: 'approve' | 'reject' | 'regenerate') => {
    if (!selectedProblem) return;
    try {
      const res = await contentPipelineService.reviewProblem(
        selectedProblem.id,
        action,
        `Admin review action: ${action}`
      );
      if (res.success) {
        toast.success(`Problem marked as ${action}d successfully`);
        loadProblems();
        loadPipelineHealth();
        setSelectedProblem(null);
      } else {
        toast.error(res.message || 'Review action failed');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to record review action');
    }
  };

  const handleTriggerPlanner = async () => {
    try {
      setIsGenerating(true);
      toast.loading('Running Planner gap analysis...', { id: 'planner-toast' });
      const res = await contentPipelineService.triggerPlan(true);
      if (res.success) {
        toast.success(res.message || 'Planner cycle executed', { id: 'planner-toast' });
        loadProblems();
        loadPipelineHealth();
      } else {
        toast.error(res.message || 'Planner failed', { id: 'planner-toast' });
      }
    } catch (err: any) {
      toast.error('Planner trigger error', { id: 'planner-toast' });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateProblem = async () => {
    try {
      setIsGenerating(true);
      toast.loading('Generating & validating new AI problem...', { id: 'gen-toast' });
      const res = await contentPipelineService.generateProblem({
        difficultyLevel: 'Medium',
        template: 'classic',
      });
      if (res.success) {
        toast.success('Generated and validated successfully!', { id: 'gen-toast' });
        loadProblems();
        loadPipelineHealth();
      } else {
        toast.error(res.message || 'Generation failed', { id: 'gen-toast' });
      }
    } catch (err: any) {
      toast.error('Generation error', { id: 'gen-toast' });
    } finally {
      setIsGenerating(false);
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
      case 'needs_review':
        return 'status-needs-review';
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
        {/* Pipeline Health & Observability Banner (Section 11) */}
        {healthData && (
          <div className="admin-pipeline-health-banner">
            <div className="pipeline-health-info">
              <span className={`pipeline-health-pill ${healthData.status}`}>
                Pipeline {healthData.status}
              </span>
              <span className="pipeline-health-metric">
                Published: <strong>{healthData.totalPublished}</strong>
              </span>
              <span className="pipeline-health-metric">
                Needs Review: <strong>{healthData.totalNeedsReview}</strong>
              </span>
              <span className="pipeline-health-metric">
                Today: <strong>{healthData.dailyGeneratedCount}/{healthData.dailyCap}</strong>
              </span>
              <span className="pipeline-health-metric">
                Budget: <strong>{healthData.budgetUtilizationPct}%</strong> (${healthData.estimatedMonthlyCostUsd.toFixed(2)} / ${healthData.monthlyBudgetCapUsd})
              </span>
            </div>
            <div className="admin-review-header-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleTriggerPlanner}
                disabled={isGenerating}
              >
                ⚡ Run Planner
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleGenerateProblem}
                disabled={isGenerating}
              >
                🤖 Generate Problem
              </Button>
            </div>
          </div>
        )}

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
              className={`admin-review-filter-btn ${statusFilter === 'needs_review' ? 'active' : ''}`}
              onClick={() => setStatusFilter('needs_review')}
            >
              Needs Review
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
                      {problem.generatedBy === 'ai' && (
                        <span className="ai-generated-badge" title="Generated by AI Content Pipeline">
                          🤖 AI
                        </span>
                      )}
                    </div>
                    <span className={`admin-review-status ${getStatusColor(problem.status)}`}>
                      {problem.status}
                    </span>
                  </div>
                  <div className="admin-review-meta">
                    <span>Difficulty: {problem.difficultyLevel}</span>
                    <span>Created: {new Date(problem.createdAt).toLocaleDateString()}</span>
                    {problem.isPremium && <span className="premium-badge">Premium</span>}
                    {problem.validationReport?.passed && (
                      <span style={{ color: '#16a34a', marginLeft: '8px', fontSize: '12px' }}>
                        ✓ Validated
                      </span>
                    )}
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
                  <label>Source:</label>
                  <span>{selectedProblem.generatedBy === 'ai' ? '🤖 AI Content Pipeline' : '👤 Human Author'}</span>
                </div>
                <div className="admin-review-detail-item">
                  <label>Difficulty:</label>
                  <span>{selectedProblem.difficultyLevel}</span>
                </div>

                {/* Validation Report Details (Section 4.3 & 5.1) */}
                {selectedProblem.validationReport && (
                  <div className="admin-review-detail-item">
                    <label>Validation Report:</label>
                    <div className="validation-report-container">
                      <div className="validation-report-header">
                        <span>Overall: {selectedProblem.validationReport.passed ? '✅ Passed' : '⚠️ Failed'}</span>
                        <span>{selectedProblem.validationReport.runtime_ms}ms</span>
                      </div>
                      {Array.isArray(selectedProblem.validationReport.checks) && (
                        selectedProblem.validationReport.checks.map((chk: any, idx: number) => (
                          <div key={idx} className="validation-check-item">
                            <span className="validation-check-name">{chk.check}</span>
                            <span className={`validation-check-status ${chk.passed ? 'pass' : 'fail'}`}>
                              {chk.passed ? '✓ Pass' : '✗ Fail'}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                <div className="admin-review-actions">
                  <Button
                    variant="primary"
                    onClick={() => handleReviewAction('approve')}
                    disabled={selectedProblem.status === 'published'}
                  >
                    ✅ Approve & Publish
                  </Button>
                  <Button
                    variant="outline"
                    className="danger"
                    onClick={() => handleReviewAction('reject')}
                    disabled={selectedProblem.status === 'archived'}
                  >
                    ❌ Reject / Archive
                  </Button>
                  <Button
                    variant="outline"
                    className="regenerate-btn"
                    onClick={() => handleReviewAction('regenerate')}
                  >
                    🔄 Regenerate Problem
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setNewStatus(selectedProblem.status);
                      setShowStatusModal(true);
                    }}
                  >
                    Change Status Manually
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
                  onChange={(e) => setNewStatus(e.target.value as any)}
                  className="admin-status-select"
                >
                  <option value="needs_review">Needs Review</option>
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
