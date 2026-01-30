// Terms of Service Page

import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './TermsOfService.css';

const TermsOfService: React.FC = () => {
  const sections = [
    {
      title: 'Acceptance of Terms',
      content: [
        'By accessing and using LeetCode, you accept and agree to be bound by these Terms of Service.',
        'If you do not agree to these terms, you must not use our services.',
        'We reserve the right to modify these terms at any time, and your continued use constitutes acceptance of the modified terms.',
      ],
    },
    {
      title: 'Use of Service',
      content: [
        'You must be at least 18 years old to use our services.',
        'You agree to provide accurate, current, and complete information when creating an account.',
        'You are responsible for maintaining the confidentiality of your account credentials.',
        'You agree not to use the service for any unlawful purpose or in any way that could damage, disable, or impair the service.',
      ],
    },
    {
      title: 'User Accounts',
      content: [
        'You are responsible for all activities that occur under your account.',
        'You must notify us immediately of any unauthorized use of your account.',
        'We reserve the right to suspend or terminate accounts that violate these terms.',
        'You may not create multiple accounts or share your account with others.',
      ],
    },
    {
      title: 'Job Listings and Applications',
      content: [
        'Job providers are responsible for the accuracy of their job postings.',
        'Job seekers are responsible for the accuracy of their applications and profile information.',
        'We do not guarantee job placement or that applications will be reviewed.',
        'We are not responsible for the hiring decisions made by employers.',
      ],
    },
    {
      title: 'Prohibited Activities',
      content: [
        'Posting false, misleading, or fraudulent information',
        'Harassing, threatening, or abusing other users',
        'Violating any applicable laws or regulations',
        'Attempting to gain unauthorized access to our systems',
        'Using automated systems to scrape or collect data from our platform',
        'Impersonating another person or entity',
      ],
    },
    {
      title: 'Intellectual Property',
      content: [
        'All content on LeetCode, including text, graphics, logos, and software, is the property of LeetCode or its licensors.',
        'You may not reproduce, distribute, or create derivative works without our written permission.',
        'You retain ownership of content you post, but grant us a license to use, display, and distribute it on our platform.',
      ],
    },
    {
      title: 'Limitation of Liability',
      content: [
        'LeetCode is provided "as is" without warranties of any kind.',
        'We are not liable for any indirect, incidental, or consequential damages.',
        'We do not guarantee the availability, accuracy, or completeness of job listings or candidate profiles.',
        'Our total liability is limited to the amount you paid for our services, if any.',
      ],
    },
    {
      title: 'Termination',
      content: [
        'We may terminate or suspend your account at any time for violation of these terms.',
        'You may terminate your account at any time by contacting us.',
        'Upon termination, your right to use the service will immediately cease.',
        'Provisions that by their nature should survive termination will remain in effect.',
      ],
    },
    {
      title: 'Governing Law',
      content: [
        'These terms are governed by the laws of India.',
        'Any disputes will be resolved in the courts of Mumbai, Maharashtra.',
        'If any provision is found to be unenforceable, the remaining provisions will remain in effect.',
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>Terms of Service - LeetCode</title>
        <meta name="description" content="LeetCode Terms of Service - Rules and guidelines for using our platform" />
      </Helmet>
      
      <Header />
      
      <div className="terms-container">
        <div className="terms-hero">
          <div className="terms-hero-content">
            <h1 className="terms-title">Terms of Service</h1>
            <p className="terms-subtitle">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="terms-content">
          <div className="terms-intro">
            <p className="terms-intro-text">
              Please read these Terms of Service carefully before using LeetCode. These terms govern your access to and 
              use of our job portal services. By using our platform, you agree to be bound by these terms.
            </p>
          </div>

          {sections.map((section, index) => (
            <section key={index} className="terms-section">
              <h2 className="terms-section-title">{section.title}</h2>
              <ul className="terms-section-list">
                {section.content.map((item, itemIndex) => (
                  <li key={itemIndex} className="terms-section-item">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section className="terms-section">
            <h2 className="terms-section-title">Contact Us</h2>
            <p className="terms-section-text">
              If you have any questions about these Terms of Service, please contact us at:
            </p>
            <div className="terms-contact-info">
              <p><strong>Email:</strong> legal@leetcode.com</p>
              <p><strong>Address:</strong> 123 Business Street, Mumbai, Maharashtra 400001</p>
            </div>
          </section>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default TermsOfService;


