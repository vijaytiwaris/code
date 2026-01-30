/**
 * Topic List Page
 * 
 * Display all topics with progress and statistics
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { topicPracticeService } from '@/services/topicPracticeService';
import { Topic } from '@/types/topicPractice';
import Layout from '@/components/layout/Layout';
import toast from 'react-hot-toast';
import './TopicList.css';

const TopicList: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      setLoading(true);
      const response = await topicPracticeService.getTopics();
      if (response.success && response.data) {
        setTopics(response.data);
      } else {
        toast.error(response.message || 'Failed to load topics');
      }
    } catch (error: any) {
      toast.error('Failed to load topics');
      console.error('Load topics error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTopics = topics.filter(topic =>
    topic.categoryName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <Helmet>
        <title>Topics - LeetCode</title>
        <meta name="description" content="Practice problems by topic" />
      </Helmet>

      <div className="topic-list-page">
        <div className="topic-list-header">
          <h1>Practice by Topic</h1>
          <p>Master coding concepts by practicing problems organized by topic</p>
        </div>

        <div className="topic-list-search">
          <input
            type="text"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="topic-search-input"
          />
        </div>

        {loading ? (
          <div className="topic-list-loading">Loading topics...</div>
        ) : filteredTopics.length === 0 ? (
          <div className="topic-list-empty">No topics found</div>
        ) : (
          <div className="topic-list-grid">
            {filteredTopics.map((topic) => (
              <Link
                key={topic.id}
                to={`${ROUTES.TOPICS}/${topic.id}`}
                className="topic-card"
              >
                {topic.iconUrl && (
                  <div className="topic-card-icon">
                    <img src={topic.iconUrl} alt={topic.categoryName} />
                  </div>
                )}
                <h3 className="topic-card-name">{topic.categoryName}</h3>
                {topic.description && (
                  <p className="topic-card-description">{topic.description}</p>
                )}
                <div className="topic-card-footer">
                  <span className="topic-card-problems">View Problems →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TopicList;



