/**
 * F9: Practice & Process Analytics Dashboard
 * Displays hint dependency, Explain Mode scores, Bug Hunt category accuracy,
 * empirical Big-O accuracy, and weekly practice plan.
 */

import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Header from '@/components/layout/Header';
import Loading from '@/components/common/Loading';
import { aiService } from '@/services/aiService';
import { ROUTES } from '@/constants/routes';
import './PracticeAnalyticsPage.css';

interface PracticeAnalyticsData {
  hints: { totalRequested: number; averageLevel: string };
  explainMode: { totalAttempts: number; passedCount: number; averageScore: string };
  bugHunt: {
    totalAttempts: number;
    solvedCount: number;
    breakdownByCategory: Array<{
      selected_category: string;
      total_attempts: string;
      solved_count: string;
      avg_score: string;
    }>;
  };
  complexity: { totalMeasurements: number; matchedCount: number; accuracyRate: string };
  problemsSolved: number;
}

export const PracticeAnalyticsPage: React.FC = () => {
  const [data, setData] = useState<PracticeAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        const res = await aiService.getPracticeAnalytics();
        if (res.success && res.data) {
          setData(res.data);
        } else {
          setError(res.message || 'Failed to load practice analytics');
        }
      } catch (err: any) {
        setError(err?.message || 'Unable to fetch analytics');
      } finally {
        setIsLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loading size="lg" text="Loading Process Analytics..." />
      </div>
    );
  }

  const avgHintLvl = parseFloat(data?.hints.averageLevel || '0');
  const explainPassRate =
    data && data.explainMode.totalAttempts > 0
      ? Math.round((data.explainMode.passedCount / data.explainMode.totalAttempts) * 100)
      : 0;
  const bugHuntAccuracy =
    data && data.bugHunt.totalAttempts > 0
      ? Math.round((data.bugHunt.solvedCount / data.bugHunt.totalAttempts) * 100)
      : 0;

  return (
    <div className="practice-analytics-wrapper">
      <Helmet>
        <title>AI-Era Process Analytics & Practice Plan</title>
      </Helmet>
      <Header />

      <main className="practice-analytics-main">
        <section className="analytics-hero">
          <div>
            <h1>📊 Process & AI-Era Practice Analytics (F9)</h1>
            <p>
              Measure not just how many problems you solved, but how independently you reasoned, debugged,
              and verified complexity.
            </p>
          </div>
          <div className="analytics-hero-actions">
            <Link to={ROUTES.PROBLEMS} className="analytics-cta primary">
              Practice Problems
            </Link>
            <Link to={ROUTES.BUG_HUNT} className="analytics-cta secondary">
              🎯 Bug Hunt Arena
            </Link>
          </div>
        </section>

        {error && <div className="analytics-error-banner">{error}</div>}

        {data && (
          <>
            {/* Key Metric Cards */}
            <section className="analytics-kpi-grid">
              <div className="kpi-card">
                <div className="kpi-label">Problems Solved</div>
                <div className="kpi-value">{data.problemsSolved}</div>
                <div className="kpi-sub">Accepted submissions</div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">Hint Dependency</div>
                <div className="kpi-value">{data.hints.averageLevel} / 4.0</div>
                <div className="kpi-sub">
                  {data.hints.totalRequested} hints requested (lower = stronger independence)
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">Explain Before Code</div>
                <div className="kpi-value">{data.explainMode.averageScore} / 4.0</div>
                <div className="kpi-sub">
                  {explainPassRate}% pass rate ({data.explainMode.passedCount}/{data.explainMode.totalAttempts})
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">Bug Hunt Accuracy</div>
                <div className="kpi-value">{bugHuntAccuracy}%</div>
                <div className="kpi-sub">
                  {data.bugHunt.solvedCount}/{data.bugHunt.totalAttempts} challenges debugged
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">Big-O Verification Accuracy</div>
                <div className="kpi-value">{data.complexity.accuracyRate}</div>
                <div className="kpi-sub">
                  {data.complexity.matchedCount}/{data.complexity.totalMeasurements} stated vs measured matches
                </div>
              </div>
            </section>

            <div className="analytics-split-grid">
              {/* Bug Hunt Category Breakdown */}
              <section className="analytics-panel">
                <h2>🐛 Bug Hunt Accuracy by Category</h2>
                {data.bugHunt.breakdownByCategory.length === 0 ? (
                  <p className="empty-panel-text">
                    No Bug Hunt attempts yet. Visit <Link to={ROUTES.BUG_HUNT}>Bug Hunt Mode</Link> to practice auditing
                    AI-generated code!
                  </p>
                ) : (
                  <table className="analytics-table">
                    <thead>
                      <tr>
                        <th>Bug Category</th>
                        <th>Attempts</th>
                        <th>Solved</th>
                        <th>Avg Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.bugHunt.breakdownByCategory.map((row, idx) => (
                        <tr key={idx}>
                          <td className="cat-name">{row.selected_category || 'uncategorized'}</td>
                          <td>{row.total_attempts}</td>
                          <td>{row.solved_count}</td>
                          <td>{parseFloat(row.avg_score || '0').toFixed(0)} / 100</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </section>

              {/* Weekly Practice Plan */}
              <section className="analytics-panel">
                <h2>📅 Weekly Practice Plan Targets</h2>
                <div className="practice-plan-list">
                  <div className={`plan-item ${data.problemsSolved >= 3 ? 'done' : ''}`}>
                    <div>
                      <strong>Solve 3 Engineering Problems</strong>
                      <p>Focus on Learn or Interview mode without skipping Explain Gate</p>
                    </div>
                    <span className="plan-progress">{Math.min(data.problemsSolved, 3)} / 3</span>
                  </div>

                  <div className={`plan-item ${data.bugHunt.solvedCount >= 1 ? 'done' : ''}`}>
                    <div>
                      <strong>Complete 1 Bug Hunt Challenge</strong>
                      <p>Write adversarial inputs and spot subtle boundary bugs</p>
                    </div>
                    <span className="plan-progress">{Math.min(data.bugHunt.solvedCount, 1)} / 1</span>
                  </div>

                  <div className={`plan-item ${data.explainMode.passedCount >= 1 ? 'done' : ''}`}>
                    <div>
                      <strong>Pass 1 Explain-Before-Code Gate</strong>
                      <p>Articulate data structure invariants and complexity upfront</p>
                    </div>
                    <span className="plan-progress">{Math.min(data.explainMode.passedCount, 1)} / 1</span>
                  </div>
                </div>

                <div className="skill-diagnostic-note">
                  <strong>Diagnostic Insight:</strong>{' '}
                  {avgHintLvl > 2.5
                    ? 'Hint dependency is elevated (>2.5). Try solving the next Easy/Medium problem using only Level 1 Concept Anchor.'
                    : data.bugHunt.totalAttempts === 0
                    ? 'Build debugging muscle: try your first Bug Hunt challenge today.'
                    : 'Healthy progression — keep pairing empirical Big-O verification with Explain Mode!'}
                </div>
              </section>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default PracticeAnalyticsPage;
