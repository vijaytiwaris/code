/**
 * Company Detail Page
 * 
 * Display company information, problems, progress, and interview resources
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { companyService } from '@/services/companyService';
import { interviewResourceService } from '@/services/interviewResourceService';
import { Company } from '@/types/problems';
import { CompanyStats, CompanyProgress } from '@/types/companies';
import { InterviewGuide, InterviewTip } from '@/types/interviewResources';
import { Problem } from '@/types/problems';
import Layout from '@/components/layout/Layout';
import ProblemCard from '@/components/ProblemCard';
import toast from 'react-hot-toast';
import './CompanyDetail.css';

const CompanyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [stats, setStats] = useState<CompanyStats | null>(null);
  const [progress, setProgress] = useState<CompanyProgress | null>(null);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [guides, setGuides] = useState<InterviewGuide[]>([]);
  const [tips, setTips] = useState<InterviewTip[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'problems' | 'progress' | 'guides' | 'tips'>('problems');

  useEffect(() => {
    if (id) {
      loadCompanyData();
    }
  }, [id]);

  const loadCompanyData = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const [companyRes, problemsRes, statsRes, progressRes, guidesRes, tipsRes] = await Promise.all([
        companyService.getCompanyById(id),
        companyService.getCompanyProblems(id),
        companyService.getCompanyStats(id).catch(() => null),
        companyService.getCompanyProgress(id).catch(() => null),
        interviewResourceService.getCompanyGuides(id).catch(() => ({ success: true, data: [] })),
        interviewResourceService.getTechnicalTips().catch(() => ({ success: true, data: [] })),
      ]);

      if (companyRes.success && companyRes.data) {
        setCompany(companyRes.data);
      }
      if (problemsRes.success && problemsRes.data) {
        setProblems(problemsRes.data);
      }
      if (statsRes?.success && statsRes.data) {
        setStats(statsRes.data);
      }
      if (progressRes?.success && progressRes.data) {
        setProgress(progressRes.data);
      }
      if (guidesRes.success && guidesRes.data) {
        setGuides(guidesRes.data);
      }
      if (tipsRes.success && tipsRes.data) {
        setTips(tipsRes.data);
      }
    } catch (error: any) {
      toast.error('Failed to load company data');
      console.error('Load company data error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="company-detail-loading">Loading company details...</div>
      </Layout>
    );
  }

  if (!company) {
    return (
      <Layout>
        <div className="company-detail-error">Company not found</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Helmet>
        <title>{company.companyName} - Companies - LeetCode</title>
        <meta name="description" content={`Practice ${company.companyName} interview problems`} />
      </Helmet>

      <div className="company-detail-page">
        <div className="company-detail-header">
          {company.companyLogoUrl && (
            <div className="company-header-logo">
              <img src={company.companyLogoUrl} alt={company.companyName} />
            </div>
          )}
          <div className="company-header-info">
            <h1>{company.companyName}</h1>
            {company.companyType && (
              <span className={`company-tag company-tag-${company.companyType.toLowerCase().replace('-', '')}`}>
                {company.companyType}
              </span>
            )}
            {company.companyDescription && (
              <p className="company-description">{company.companyDescription}</p>
            )}
            {company.websiteUrl && (
              <a href={company.websiteUrl} target="_blank" rel="noopener noreferrer" className="company-website">
                Visit Website →
              </a>
            )}
          </div>
        </div>

        {stats && (
          <div className="company-stats-section">
            <div className="company-progress-bar">
              <div
                className="company-progress-fill"
                style={{ width: `${stats.completionPercentage}%` }}
              />
            </div>
            <div className="company-progress-text">
              {stats.problemsSolved} / {stats.totalProblems} problems solved ({stats.completionPercentage.toFixed(1)}%)
            </div>
            <div className="company-stats-grid">
              <div className="company-stat-card">
                <div className="stat-label">Problems Solved</div>
                <div className="stat-value">{stats.problemsSolved}</div>
              </div>
              <div className="company-stat-card">
                <div className="stat-label">Accuracy</div>
                <div className="stat-value">{stats.accuracy.toFixed(1)}%</div>
              </div>
              <div className="company-stat-card">
                <div className="stat-label">Problems Attempted</div>
                <div className="stat-value">{stats.problemsAttempted}</div>
              </div>
              <div className="company-stat-card">
                <div className="stat-label">Not Started</div>
                <div className="stat-value">{stats.problemsNotStarted}</div>
              </div>
            </div>
          </div>
        )}

        <div className="company-detail-tabs">
          <button
            className={`tab-btn ${activeTab === 'problems' ? 'active' : ''}`}
            onClick={() => setActiveTab('problems')}
          >
            Problems
          </button>
          {progress && (
            <button
              className={`tab-btn ${activeTab === 'progress' ? 'active' : ''}`}
              onClick={() => setActiveTab('progress')}
            >
              Progress
            </button>
          )}
          {guides.length > 0 && (
            <button
              className={`tab-btn ${activeTab === 'guides' ? 'active' : ''}`}
              onClick={() => setActiveTab('guides')}
            >
              Interview Guides
            </button>
          )}
          <button
            className={`tab-btn ${activeTab === 'tips' ? 'active' : ''}`}
            onClick={() => setActiveTab('tips')}
          >
            Interview Tips
          </button>
        </div>

        <div className="company-detail-content">
          {activeTab === 'problems' && (
            <div className="company-problems-section">
              {stats?.mostFrequentProblems && stats.mostFrequentProblems.length > 0 && (
                <div className="frequent-problems-section">
                  <h2>Most Frequently Asked</h2>
                  <div className="frequent-problems-grid">
                    {stats.mostFrequentProblems.map((item) => (
                      <div key={item.problemId} className="frequent-problem-item">
                        <ProblemCard problem={item.problem} />
                        <div className="frequency-badge">Frequency: {item.frequency}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <h2>All Problems</h2>
              <div className="company-problems-grid">
                {problems.map((problem) => (
                  <ProblemCard key={problem.id} problem={problem} />
                ))}
              </div>
            </div>
          )}

          {activeTab === 'progress' && progress && (
            <div className="company-progress-section">
              <h2>Your Progress</h2>
              <div className="progress-stats">
                <div className="progress-stat">
                  <span className="progress-label">Problems Solved</span>
                  <span className="progress-value">{progress.problemsSolved}</span>
                </div>
                <div className="progress-stat">
                  <span className="progress-label">Completion</span>
                  <span className="progress-value">{progress.completionPercentage.toFixed(1)}%</span>
                </div>
                {progress.lastActivityDate && (
                  <div className="progress-stat">
                    <span className="progress-label">Last Activity</span>
                    <span className="progress-value">
                      {new Date(progress.lastActivityDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>

              {progress.recentProblems.length > 0 && (
                <div className="recent-problems-section">
                  <h3>Recently Solved</h3>
                  <div className="recent-problems-grid">
                    {progress.recentProblems.map((problem) => (
                      <ProblemCard key={problem.id} problem={problem} />
                    ))}
                  </div>
                </div>
              )}

              {progress.recommendedProblems.length > 0 && (
                <div className="recommended-problems-section">
                  <h3>Recommended for You</h3>
                  <div className="recommended-problems-grid">
                    {progress.recommendedProblems.map((problem) => (
                      <ProblemCard key={problem.id} problem={problem} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'guides' && (
            <div className="company-guides-section">
              <h2>Interview Guides</h2>
              {guides.length === 0 ? (
                <div className="empty-section">No interview guides available for this company.</div>
              ) : (
                <div className="guides-list">
                  {guides.map((guide) => (
                    <div key={guide.id} className="guide-card">
                      <h3>{guide.title}</h3>
                      <div className="guide-meta">
                        <span className="guide-category">{guide.category}</span>
                        <span className="guide-difficulty">{guide.difficulty}</span>
                      </div>
                      <div className="guide-content">{guide.content}</div>
                      {guide.tags.length > 0 && (
                        <div className="guide-tags">
                          {guide.tags.map((tag, index) => (
                            <span key={index} className="guide-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tips' && (
            <div className="company-tips-section">
              <h2>Interview Tips</h2>
              <div className="tips-list">
                {tips.map((tip) => (
                  <div key={tip.id} className={`tip-card tip-${tip.tipType}`}>
                    <div className="tip-header">
                      <h3>{tip.title}</h3>
                      <span className={`tip-badge tip-badge-${tip.tipType}`}>
                        {tip.tipType === 'do' ? '✓ Do' : tip.tipType === 'dont' ? '✗ Don\'t' : '💡 Tip'}
                      </span>
                    </div>
                    <div className="tip-content">{tip.content}</div>
                    {tip.tags.length > 0 && (
                      <div className="tip-tags">
                        {tip.tags.map((tag, index) => (
                          <span key={index} className="tip-tag">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default CompanyDetail;

