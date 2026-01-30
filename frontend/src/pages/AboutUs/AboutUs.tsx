// About Us Page

import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './AboutUs.css';

const AboutUs: React.FC = () => {
  const values = [
    {
      title: 'Innovation',
      description: 'We continuously innovate to provide the best job matching experience',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
    },
    {
      title: 'Trust',
      description: 'Building trust through transparency and reliability',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      title: 'Excellence',
      description: 'Committed to excellence in everything we do',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
    },
  ];

  const stats = [
    { number: '10K+', label: 'Active Job Seekers' },
    { number: '5K+', label: 'Companies' },
    { number: '50K+', label: 'Job Listings' },
    { number: '95%', label: 'Success Rate' },
  ];

  return (
    <>
      <Helmet>
        <title>About Us - LeetCode</title>
        <meta name="description" content="Learn about LeetCode - India's leading job portal" />
      </Helmet>
      
      <Header />
      
      <div className="about-container">
        <div className="about-hero">
          <div className="about-hero-content">
            <h1 className="about-title">About LeetCode</h1>
            <p className="about-subtitle">
              Connecting talent with opportunity since 2024
            </p>
          </div>
        </div>

        <div className="about-content">
          <section className="about-section">
            <div className="about-section-content">
              <h2 className="about-section-title">Our Mission</h2>
              <p className="about-section-text">
                At LeetCode, our mission is to bridge the gap between users and employers, 
                making the job search and hiring process seamless, efficient, and rewarding for everyone. 
                We believe that everyone deserves the opportunity to find their dream job and that 
                companies should have access to the best talent available.
              </p>
            </div>
          </section>

          <section className="about-section about-section-alt">
            <div className="about-section-content">
              <h2 className="about-section-title">Our Story</h2>
              <p className="about-section-text">
                Founded in 2024, LeetCode was born out of a vision to revolutionize the job portal 
                industry in India. We recognized the challenges faced by both job seekers and employers 
                in the traditional hiring process and set out to create a platform that addresses 
                these pain points through innovative technology and user-centric design.
              </p>
              <p className="about-section-text">
                Today, we are proud to be one of India's fastest-growing job portals, connecting 
                thousands of job seekers with opportunities at leading companies across various industries.
              </p>
            </div>
          </section>

          <section className="about-stats">
            <div className="about-stats-grid">
              {stats.map((stat, index) => (
                <div key={index} className="about-stat-card">
                  <h3 className="about-stat-number">{stat.number}</h3>
                  <p className="about-stat-label">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-content">
              <h2 className="about-section-title">Our Values</h2>
              <div className="about-values-grid">
                {values.map((value, index) => (
                  <div key={index} className="about-value-card">
                    <div className="about-value-icon">
                      {value.icon}
                    </div>
                    <h3 className="about-value-title">{value.title}</h3>
                    <p className="about-value-description">{value.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default AboutUs;


