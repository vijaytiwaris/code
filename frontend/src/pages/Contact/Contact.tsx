// Contact Page

import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';
import './Contact.css';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const Contact: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success('Message sent successfully! We will get back to you soon.');
      reset();
    } catch (error) {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      title: 'Email',
      value: 'support@leetcode.com',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: 'Phone',
      value: '+91 1800-123-4567',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
        </svg>
      ),
    },
    {
      title: 'Address',
      value: '123 Business Street, Mumbai, Maharashtra 400001',
      icon: (
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <Helmet>
        <title>Contact Us - LeetCode</title>
        <meta name="description" content="Get in touch with LeetCode - We're here to help" />
      </Helmet>
      
      <Header />
      
      <div className="contact-container">
        <div className="contact-hero">
          <div className="contact-hero-content">
            <h1 className="contact-title">Contact Us</h1>
            <p className="contact-subtitle">
              We'd love to hear from you. Get in touch with us!
            </p>
          </div>
        </div>

        <div className="contact-content">
          <div className="contact-grid">
            <div className="contact-info-section">
              <h2 className="contact-section-title">Get in Touch</h2>
              <p className="contact-section-description">
                Have a question or need help? Fill out the form and we'll get back to you as soon as possible.
              </p>
              
              <div className="contact-info-list">
                {contactInfo.map((info, index) => (
                  <div key={index} className="contact-info-item">
                    <div className="contact-info-icon">
                      {info.icon}
                    </div>
                    <div className="contact-info-content">
                      <h3 className="contact-info-title">{info.title}</h3>
                      <p className="contact-info-value">{info.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="contact-form-section">
              <form className="contact-form" onSubmit={handleSubmit(onSubmit)}>
                <div className="contact-form-group">
                  <label htmlFor="name" className="contact-label">
                    Name <span className="contact-required">*</span>
                  </label>
                  <input
                    {...register('name', { required: 'Name is required' })}
                    type="text"
                    id="name"
                    className={`contact-input ${errors.name ? 'contact-input-error' : ''}`}
                    placeholder="Your name"
                  />
                  {errors.name && (
                    <p className="contact-error">{errors.name.message}</p>
                  )}
                </div>

                <div className="contact-form-group">
                  <label htmlFor="email" className="contact-label">
                    Email <span className="contact-required">*</span>
                  </label>
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address',
                      },
                    })}
                    type="email"
                    id="email"
                    className={`contact-input ${errors.email ? 'contact-input-error' : ''}`}
                    placeholder="your.email@example.com"
                  />
                  {errors.email && (
                    <p className="contact-error">{errors.email.message}</p>
                  )}
                </div>

                <div className="contact-form-group">
                  <label htmlFor="subject" className="contact-label">
                    Subject <span className="contact-required">*</span>
                  </label>
                  <input
                    {...register('subject', { required: 'Subject is required' })}
                    type="text"
                    id="subject"
                    className={`contact-input ${errors.subject ? 'contact-input-error' : ''}`}
                    placeholder="What is this regarding?"
                  />
                  {errors.subject && (
                    <p className="contact-error">{errors.subject.message}</p>
                  )}
                </div>

                <div className="contact-form-group">
                  <label htmlFor="message" className="contact-label">
                    Message <span className="contact-required">*</span>
                  </label>
                  <textarea
                    {...register('message', { required: 'Message is required' })}
                    id="message"
                    rows={6}
                    className={`contact-textarea ${errors.message ? 'contact-input-error' : ''}`}
                    placeholder="Tell us how we can help..."
                  />
                  {errors.message && (
                    <p className="contact-error">{errors.message.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="contact-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default Contact;


