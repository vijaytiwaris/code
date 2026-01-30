/**
 * Contest Detail Page
 * 
 * Displays detailed contest information with timer, problems, leaderboard, and registration
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { contestService } from '@/services/contestService';
import { problemService } from '@/services/problemService';
import { Contest, ContestProblem, ContestParticipant, ContestAnnouncement, ContestType } from '@/types/contests';
import { Problem } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import ContestTimer from '@/components/ContestTimer';
import toast from 'react-hot-toast';
import './ContestDetail.css';

const ContestDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const [contest, setContest] = useState<Contest | null>(null);
  const [contestProblems, setContestProblems] = useState<ContestProblem[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [participant, setParticipant] = useState<ContestParticipant | null>(null);
  const [announcements, setAnnouncements] = useState<ContestAnnouncement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'problems' | 'leaderboard' | 'announcements'>('overview');

  useEffect(() => {
    const fetchContest = async () => {
      if (!id) {
        setError('Contest ID is required');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const [contestResponse, problemsResponse, announcementsResponse] = await Promise.all([
          contestService.getContestById(id),
          contestService.getContestProblems(id),
          contestService.getContestAnnouncements(id),
        ]);

        if (contestResponse.success && contestResponse.data) {
          setContest(contestResponse.data);
        } else {
          setError(contestResponse.message || 'Failed to fetch contest');
          toast.error(contestResponse.message || 'Failed to fetch contest');
        }

        if (problemsResponse.success && problemsResponse.data) {
          setContestProblems(problemsResponse.data);
          // Fetch problem details
          const problemDetails = await Promise.all(
            problemsResponse.data.map((cp) => problemService.getProblemById(cp.problemId))
          );
          const validProblems = problemDetails
            .filter((p) => p.success && p.data)
            .map((p) => p.data!);
          setProblems(validProblems);
        }

        if (announcementsResponse.success && announcementsResponse.data) {
          setAnnouncements(announcementsResponse.data);
        }

        // Check if user is registered
        if (isAuthenticated && user?.id) {
          try {
            const participantsResponse = await contestService.getContestParticipants(id);
            if (participantsResponse.success && participantsResponse.data) {
              const userParticipant = participantsResponse.data.find(
                (p) => p.userId === user.id
              );
              if (userParticipant) {
                setParticipant(userParticipant);
              }
            }
          } catch (err) {
            console.error('Failed to fetch participant status:', err);
          }
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch contest';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContest();
  }, [id, isAuthenticated, user?.id]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to register for contests');
      navigate(ROUTES.USERS_LOGIN);
      return;
    }

    if (!id) return;

    setIsRegistering(true);
    try {
      const response = await contestService.registerForContest(id);
      if (response.success && response.data) {
        setParticipant(response.data);
        toast.success('Successfully registered for contest!');
      } else {
        toast.error(response.message || 'Failed to register for contest');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to register for contest');
    } finally {
      setIsRegistering(false);
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ${mins} minute${mins !== 1 ? 's' : ''}`;
    }
    return `${mins} minute${mins !== 1 ? 's' : ''}`;
  };

  const getContestTypeLabel = (type: ContestType) => {
    switch (type) {
      case 'weekly':
        return 'Weekly Contest';
      case 'biweekly':
        return 'Biweekly Contest';
      case 'special':
        return 'Special Contest';
      case 'practice':
        return 'Practice Contest';
      default:
        return type;
    }
  };

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Loading Contest - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading contest..." />
        <Footer />
      </>
    );
  }

  if (error || !contest) {
    return (
      <>
        <Helmet>
          <title>Contest Not Found - LeetCode</title>
        </Helmet>
        <Header />
        <div className="contest-detail-container">
          <div className="error-container">
            <h2>Contest Not Found</h2>
            <p>{error || 'The contest you are looking for does not exist.'}</p>
            <Link to={ROUTES.CONTESTS}>
              <Button variant="primary">Back to Contests</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{contest.contestName} - LeetCode</title>
        <meta name="description" content={contest.contestDescription || contest.contestName} />
      </Helmet>
      
      <Header />
      
      <div className="contest-detail-container">
        <div className="contest-detail-content">
          {/* Contest Header */}
          <div className="contest-detail-header">
            <div className="contest-header-top">
              <h1 className="contest-detail-title">{contest.contestName}</h1>
              <span className={`contest-type-badge ${contest.contestType}`}>
                {getContestTypeLabel(contest.contestType)}
              </span>
            </div>
            <div className="contest-header-meta">
              <span className="contest-status-badge">{contest.contestStatus}</span>
              <span>Start: {formatDate(contest.startDate)}</span>
              <span>Duration: {formatDuration(contest.durationMinutes)}</span>
            </div>
          </div>

          {/* Timer */}
          {(contest.contestStatus === 'upcoming' || contest.contestStatus === 'live') && (
            <ContestTimer contest={contest} />
          )}

          {/* Registration Button */}
          {!participant && contest.registrationRequired && contest.contestStatus === 'upcoming' && (
            <div className="contest-registration-section">
              {isAuthenticated ? (
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleRegister}
                  loading={isRegistering}
                  disabled={isRegistering}
                >
                  Register for Contest
                </Button>
              ) : (
                <div className="registration-prompt">
                  <p>Please login to register for this contest</p>
                  <Link to={ROUTES.USERS_LOGIN}>
                    <Button variant="primary">Login</Button>
                  </Link>
                </div>
              )}
            </div>
          )}

          {participant && (
            <div className="participant-status">
              <span className="registered-badge">✓ Registered</span>
              <span>Status: {participant.registrationStatus}</span>
            </div>
          )}

          {/* Tabs */}
          <div className="contest-tabs">
            <button
              className={`contest-tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`contest-tab ${activeTab === 'problems' ? 'active' : ''}`}
              onClick={() => setActiveTab('problems')}
            >
              Problems ({contestProblems.length})
            </button>
            <button
              className={`contest-tab ${activeTab === 'leaderboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('leaderboard')}
            >
              Leaderboard
            </button>
            <button
              className={`contest-tab ${activeTab === 'announcements' ? 'active' : ''}`}
              onClick={() => setActiveTab('announcements')}
            >
              Announcements
            </button>
          </div>

          {/* Tab Content */}
          <div className="contest-tab-content">
            {activeTab === 'overview' && (
              <div className="contest-overview">
                {contest.contestDescription && (
                  <section className="contest-section">
                    <h2>Description</h2>
                    <p>{contest.contestDescription}</p>
                  </section>
                )}

                <section className="contest-section">
                  <h2>Contest Information</h2>
                  <div className="info-grid">
                    <div className="info-item">
                      <span className="info-label">Start Date:</span>
                      <span className="info-value">{formatDate(contest.startDate)}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">End Date:</span>
                      <span className="info-value">{formatDate(contest.endDate)}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Duration:</span>
                      <span className="info-value">{formatDuration(contest.durationMinutes)}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Leaderboard Type:</span>
                      <span className="info-value">{contest.leaderboardType}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">Penalty per Wrong Submission:</span>
                      <span className="info-value">{contest.penaltyPerWrongSubmission} minutes</span>
                    </div>
                  </div>
                </section>

                {contest.contestRules && (
                  <section className="contest-section">
                    <h2>Rules</h2>
                    <div className="rules-content">{contest.contestRules}</div>
                  </section>
                )}

                {contest.prizesInfo && (
                  <section className="contest-section">
                    <h2>Prizes</h2>
                    <div className="prizes-content">{contest.prizesInfo}</div>
                  </section>
                )}
              </div>
            )}

            {activeTab === 'problems' && (
              <div className="contest-problems">
                {contestProblems.length === 0 ? (
                  <div className="no-problems">
                    <p>No problems added to this contest yet.</p>
                  </div>
                ) : (
                  <div className="problems-list">
                    {contestProblems.map((contestProblem, index) => {
                      const problem = problems.find((p) => p.id === contestProblem.problemId);
                      return (
                        <Link
                          key={contestProblem.id}
                          to={`${ROUTES.PROBLEM_DETAIL}/${contestProblem.problemId}`}
                          className="contest-problem-item"
                        >
                          <div className="problem-order">{index + 1}</div>
                          <div className="problem-info">
                            <h3>{problem?.problemTitle || `Problem ${index + 1}`}</h3>
                            {problem && (
                              <div className="problem-meta">
                                <span className={`difficulty-badge ${problem.difficultyLevel.toLowerCase()}`}>
                                  {problem.difficultyLevel}
                                </span>
                                <span>{contestProblem.problemPoints} points</span>
                              </div>
                            )}
                          </div>
                          {contestProblem.unlockTime && new Date(contestProblem.unlockTime) > new Date() && (
                            <span className="locked-badge">🔒 Locked</span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'leaderboard' && (
              <div className="contest-leaderboard-section">
                <Link to={`${ROUTES.CONTEST_LEADERBOARD}/${id}/leaderboard`}>
                  <Button variant="primary">View Full Leaderboard</Button>
                </Link>
              </div>
            )}

            {activeTab === 'announcements' && (
              <div className="contest-announcements">
                {announcements.length === 0 ? (
                  <div className="no-announcements">
                    <p>No announcements yet.</p>
                  </div>
                ) : (
                  <div className="announcements-list">
                    {announcements.map((announcement) => (
                      <div
                        key={announcement.id}
                        className={`announcement-item ${announcement.isPinned ? 'pinned' : ''} ${announcement.isImportant ? 'important' : ''}`}
                      >
                        <div className="announcement-header">
                          <h3>{announcement.announcementTitle}</h3>
                          {announcement.isPinned && <span className="pinned-badge">📌 Pinned</span>}
                          {announcement.isImportant && <span className="important-badge">⚠️ Important</span>}
                        </div>
                        <div className="announcement-content">
                          {announcement.announcementContent}
                        </div>
                        <div className="announcement-meta">
                          <span>{formatDate(announcement.createdAt)}</span>
                          <span className="announcement-type">{announcement.announcementType}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default ContestDetail;

