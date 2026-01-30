// Resources Page

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './Resources.css';

const Resources: React.FC = () => {
  const resources = [
    {
      category: 'Job Seekers',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      items: [
        { title: 'Resume Writing Tips', description: 'Learn how to create a compelling resume that stands out' },
        { title: 'Interview Preparation', description: 'Master the art of acing job interviews' },
        { title: 'Career Development', description: 'Plan your career path and achieve your goals' },
        { title: 'Salary Negotiation', description: 'Get the best compensation for your skills' },
      ],
    },
    {
      category: 'Employers',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      items: [
        { title: 'Hiring Best Practices', description: 'Learn effective strategies for finding top talent' },
        { title: 'Job Posting Guide', description: 'Create job listings that attract quality candidates' },
        { title: 'Candidate Screening', description: 'Streamline your hiring process' },
        { title: 'Employer Branding', description: 'Build a strong employer brand' },
      ],
    },
    {
      category: 'Career Advice',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
      items: [
        { title: 'Industry Insights', description: 'Stay updated with latest industry trends' },
        { title: 'Skill Development', description: 'Enhance your skills and stay competitive' },
        { title: 'Work-Life Balance', description: 'Maintain a healthy work-life balance' },
        { title: 'Networking Tips', description: 'Build meaningful professional connections' },
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>Resources - LeetCode</title>
        <meta name="description" content="Helpful resources for job seekers and employers" />
      </Helmet>
      
      <Header />
      
      <div className="resources-container">
        <div className="resources-hero">
          <div className="resources-hero-content">
            <h1 className="resources-title">Resources</h1>
            <p className="resources-subtitle">
              Everything you need to succeed in your career journey
            </p>
          </div>
        </div>

        <div className="resources-content">
          {resources.map((category, index) => (
            <div key={index} className="resources-category">
              <div className="resources-category-header">
                <div className="resources-category-icon">
                  {category.icon}
                </div>
                <h2 className="resources-category-title">{category.category}</h2>
              </div>
              
              <div className="resources-grid">
                {category.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="resources-card">
                    <h3 className="resources-card-title">{item.title}</h3>
                    <p className="resources-card-description">{item.description}</p>
                    <button className="resources-card-button">Learn More</button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default Resources;


