/**
 * Contest List Page
 * 
 * Displays contests with tabs (Upcoming, Live, Past)
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { contestService } from '@/services/contestService';
import { Contest, ContestFilters, ContestType } from '@/types/contests';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';

import toast from 'react-hot-toast';
import './ContestList.css';

type ContestTab = 'upcoming' | 'live' | 'past';

const ContestList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [contests, setContests] = useState<Contest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ContestTab>(
    (searchParams.get('tab') as ContestTab) || 'upcoming'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<ContestType | ''>('');

  useEffect(() => {
    const fetchContests = async () => {
      setIsLoading(true);
      setError(null);

      try {
        let filters: ContestFilters = {
          page: 1,
          limit: 50,
        };

        // Set status based on active tab
        if (activeTab === 'upcoming') {
          filters.status = 'upcoming';
        } else if (activeTab === 'live') {
          filters.status = 'live';
        } else if (activeTab === 'past') {
          filters.status = 'ended';
        }

        if (typeFilter) {
          filters.type = typeFilter;
        }

        const response = await contestService.getAllContests(filters);

        if (response.success && response.data) {
          let filteredContests = response.data;

          // Apply search filter
          if (searchQuery.trim()) {
            filteredContests = filteredContests.filter((contest) =>
              contest.contestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
              contest.contestDescription?.toLowerCase().includes(searchQuery.toLowerCase())
            );
          }

          setContests(filteredContests);
        } else {
          setError(response.message || 'Failed to fetch contests');
          toast.error(response.message || 'Failed to fetch contests');
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch contests';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchContests();
  }, [activeTab, typeFilter]);

  const handleTabChange = (tab: ContestTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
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
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getContestTypeLabel = (type: ContestType) => {
    switch (type) {
      case 'weekly':
        return 'Weekly';
      case 'biweekly':
        return 'Biweekly';
      case 'special':
        return 'Special';
      case 'practice':
        return 'Practice';
      default:
        return type;
    }
  };

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>Contests - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading contests..." />

      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Contests - LeetCode</title>
        <meta name="description" content="Participate in coding contests and compete with others" />
      </Helmet>

      <Header />

      <div className="contest-list-container">
        <div className="contest-list-content">
          {/* Header */}
          <div className="contest-list-header">
            <h1 className="contest-list-title">Contests</h1>
            <p className="contest-list-subtitle">
              Test your skills in competitive programming contests
            </p>
          </div>

          {/* Tabs */}
          <div className="contest-tabs">
            <button
              className={`contest-tab ${activeTab === 'upcoming' ? 'active' : ''}`}
              onClick={() => handleTabChange('upcoming')}
            >
              Upcoming
            </button>
            <button
              className={`contest-tab ${activeTab === 'live' ? 'active' : ''}`}
              onClick={() => handleTabChange('live')}
            >
              Live
            </button>
            <button
              className={`contest-tab ${activeTab === 'past' ? 'active' : ''}`}
              onClick={() => handleTabChange('past')}
            >
              Past
            </button>
          </div>

          {/* Filters and Search */}
          <div className="contest-list-toolbar">
            <div className="contest-search">
              <input
                type="text"
                placeholder="Search contests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="contest-search-input"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ContestType | '')}
              className="contest-type-filter"
            >
              <option value="">All Types</option>
              <option value="weekly">Weekly</option>
              <option value="biweekly">Biweekly</option>
              <option value="special">Special</option>
              <option value="practice">Practice</option>
            </select>
          </div>

          {/* Contests List */}
          {error ? (
            <div className="error-message">{error}</div>
          ) : contests.length === 0 ? (
            <div className="no-contests">
              <p>No contests found in this category.</p>
            </div>
          ) : (
            <div className="contest-cards-grid">
              {contests.map((contest) => (
                <Link
                  key={contest.id}
                  to={`${ROUTES.CONTEST_DETAIL}/${contest.id}`}
                  className="contest-card"
                >
                  <div className="contest-card-header">
                    <h3 className="contest-card-title">{contest.contestName}</h3>
                    <span className={`contest-type-badge ${contest.contestType}`}>
                      {getContestTypeLabel(contest.contestType)}
                    </span>
                  </div>

                  <div className="contest-card-body">
                    <div className="contest-card-info">
                      <div className="info-item">
                        <span className="info-label">Start:</span>
                        <span className="info-value">{formatDate(contest.startDate)}</span>
                      </div>
                      <div className="info-item">
                        <span className="info-label">Duration:</span>
                        <span className="info-value">{formatDuration(contest.durationMinutes)}</span>
                      </div>
                      {contest.contestDescription && (
                        <p className="contest-card-description">
                          {contest.contestDescription.substring(0, 150)}
                          {contest.contestDescription.length > 150 ? '...' : ''}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="contest-card-footer">
                    {contest.registrationRequired && (
                      <span className="registration-badge">
                        Registration Required
                      </span>
                    )}
                    {contest.maxParticipants && (
                      <span className="participants-badge">
                        Max {contest.maxParticipants} participants
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>


    </>
  );
};

export default ContestList;



