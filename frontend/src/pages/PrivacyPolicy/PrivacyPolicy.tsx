// Privacy Policy Page

import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './PrivacyPolicy.css';

const PrivacyPolicy: React.FC = () => {
  const sections = [
    {
      title: 'Information We Collect',
      content: [
        'We collect information that you provide directly to us, including your name, email address, phone number, resume, and other profile information.',
        'We automatically collect certain information when you use our services, such as your IP address, browser type, device information, and usage patterns.',
        'We may collect information from third-party sources, such as social media platforms, if you choose to connect your account.',
      ],
    },
    {
      title: 'How We Use Your Information',
      content: [
        'To provide, maintain, and improve our services',
        'To process your job applications and connect you with employers',
        'To send you job alerts, notifications, and updates',
        'To personalize your experience and show you relevant job opportunities',
        'To communicate with you about our services and respond to your inquiries',
        'To detect, prevent, and address technical issues and security threats',
      ],
    },
    {
      title: 'Information Sharing',
      content: [
        'We may share your information with employers when you apply for jobs or when they search for candidates.',
        'We may share information with service providers who help us operate our platform.',
        'We may disclose information if required by law or to protect our rights and safety.',
        'We do not sell your personal information to third parties.',
      ],
    },
    {
      title: 'Data Security',
      content: [
        'We implement appropriate technical and organizational measures to protect your personal information.',
        'We use encryption, secure servers, and other security measures to safeguard your data.',
        'However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.',
      ],
    },
    {
      title: 'Your Rights',
      content: [
        'You have the right to access, update, or delete your personal information.',
        'You can opt-out of marketing communications at any time.',
        'You can request a copy of your data or request data deletion.',
        'You can manage your privacy settings in your account dashboard.',
      ],
    },
    {
      title: 'Cookies and Tracking',
      content: [
        'We use cookies and similar tracking technologies to enhance your experience.',
        'You can control cookies through your browser settings.',
        'Some features may not work properly if you disable cookies.',
      ],
    },
    {
      title: 'Children\'s Privacy',
      content: [
        'Our services are not intended for individuals under the age of 18.',
        'We do not knowingly collect personal information from children.',
        'If you believe we have collected information from a child, please contact us immediately.',
      ],
    },
    {
      title: 'Changes to This Policy',
      content: [
        'We may update this Privacy Policy from time to time.',
        'We will notify you of any material changes by posting the new policy on this page.',
        'Your continued use of our services after changes constitutes acceptance of the updated policy.',
      ],
    },
  ];

  return (
    <>
      <Helmet>
        <title>Privacy Policy - LeetCode</title>
        <meta name="description" content="LeetCode Privacy Policy - How we collect, use, and protect your information" />
      </Helmet>
      
      <Header />
      
      <div className="privacy-container">
        <div className="privacy-hero">
          <div className="privacy-hero-content">
            <h1 className="privacy-title">Privacy Policy</h1>
            <p className="privacy-subtitle">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </div>

        <div className="privacy-content">
          <div className="privacy-intro">
            <p className="privacy-intro-text">
              At LeetCode, we are committed to protecting your privacy and ensuring the security of your personal information. 
              This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our 
              job portal services.
            </p>
          </div>

          {sections.map((section, index) => (
            <section key={index} className="privacy-section">
              <h2 className="privacy-section-title">{section.title}</h2>
              <ul className="privacy-section-list">
                {section.content.map((item, itemIndex) => (
                  <li key={itemIndex} className="privacy-section-item">
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <section className="privacy-section">
            <h2 className="privacy-section-title">Contact Us</h2>
            <p className="privacy-section-text">
              If you have any questions or concerns about this Privacy Policy or our data practices, 
              please contact us at:
            </p>
            <div className="privacy-contact-info">
              <p><strong>Email:</strong> privacy@leetcode.com</p>
              <p><strong>Address:</strong> 123 Business Street, Mumbai, Maharashtra 400001</p>
            </div>
          </section>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default PrivacyPolicy;


