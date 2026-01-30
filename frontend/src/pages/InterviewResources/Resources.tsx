/**
 * Interview Resources Page
 * 
 * Display technical tips, system design, behavioral tips, code review, and practice materials
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { interviewResourceService } from '@/services/interviewResourceService';
import { InterviewTip, PracticeMaterial } from '@/types/interviewResources';
import Layout from '@/components/layout/Layout';
import toast from 'react-hot-toast';
import './Resources.css';

const Resources: React.FC = () => {
  const [technicalTips, setTechnicalTips] = useState<InterviewTip[]>([]);
  const [systemDesign, setSystemDesign] = useState<PracticeMaterial[]>([]);
  const [behavioralTips, setBehavioralTips] = useState<InterviewTip[]>([]);
  const [practiceMaterials, setPracticeMaterials] = useState<PracticeMaterial[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeSection, setActiveSection] = useState<'technical' | 'system-design' | 'behavioral' | 'practice'>('technical');

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    try {
      setLoading(true);
      const [technicalRes, systemRes, behavioralRes, practiceRes] = await Promise.all([
        interviewResourceService.getTechnicalTips(),
        interviewResourceService.getSystemDesignBasics(),
        interviewResourceService.getBehavioralTips(),
        interviewResourceService.getPracticeMaterials(),
      ]);

      if (technicalRes.success && technicalRes.data) {
        setTechnicalTips(technicalRes.data);
      }
      if (systemRes.success && systemRes.data) {
        setSystemDesign(systemRes.data);
      }
      if (behavioralRes.success && behavioralRes.data) {
        setBehavioralTips(behavioralRes.data);
      }
      if (practiceRes.success && practiceRes.data) {
        setPracticeMaterials(practiceRes.data);
      }
    } catch (error: any) {
      toast.error('Failed to load interview resources');
      console.error('Load resources error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="resources-loading">Loading interview resources...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <Helmet>
        <title>Interview Resources - LeetCode</title>
        <meta name="description" content="Interview preparation resources and tips" />
      </Helmet>

      <div className="resources-page">
        <div className="resources-header">
          <h1>Interview Resources</h1>
          <p>Comprehensive guides and tips to help you ace your interviews</p>
        </div>

        <div className="resources-tabs">
          <button
            className={`tab-btn ${activeSection === 'technical' ? 'active' : ''}`}
            onClick={() => setActiveSection('technical')}
          >
            Technical Tips
          </button>
          <button
            className={`tab-btn ${activeSection === 'system-design' ? 'active' : ''}`}
            onClick={() => setActiveSection('system-design')}
          >
            System Design
          </button>
          <button
            className={`tab-btn ${activeSection === 'behavioral' ? 'active' : ''}`}
            onClick={() => setActiveSection('behavioral')}
          >
            Behavioral
          </button>
          <button
            className={`tab-btn ${activeSection === 'practice' ? 'active' : ''}`}
            onClick={() => setActiveSection('practice')}
          >
            Practice Materials
          </button>
        </div>

        <div className="resources-content">
          {activeSection === 'technical' && (
            <div className="resources-section">
              <h2>Technical Interview Tips</h2>
              {technicalTips.length === 0 ? (
                <div className="empty-section">No technical tips available.</div>
              ) : (
                <div className="tips-grid">
                  {technicalTips.map((tip) => (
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
              )}
            </div>
          )}

          {activeSection === 'system-design' && (
            <div className="resources-section">
              <h2>System Design Basics</h2>
              {systemDesign.length === 0 ? (
                <div className="empty-section">No system design materials available.</div>
              ) : (
                <div className="materials-grid">
                  {systemDesign.map((material) => (
                    <div key={material.id} className="material-card">
                      <div className="material-header">
                        <h3>{material.title}</h3>
                        <span className="material-type">{material.materialType}</span>
                      </div>
                      <p className="material-description">{material.description}</p>
                      {material.url && (
                        <a href={material.url} target="_blank" rel="noopener noreferrer" className="material-link">
                          View Resource →
                        </a>
                      )}
                      <div className="material-meta">
                        <span className="material-difficulty">{material.difficulty}</span>
                        {material.duration && (
                          <span className="material-duration">{material.duration} min</span>
                        )}
                      </div>
                      {material.tags.length > 0 && (
                        <div className="material-tags">
                          {material.tags.map((tag, index) => (
                            <span key={index} className="material-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'behavioral' && (
            <div className="resources-section">
              <h2>Behavioral Interview Tips</h2>
              {behavioralTips.length === 0 ? (
                <div className="empty-section">No behavioral tips available.</div>
              ) : (
                <div className="tips-grid">
                  {behavioralTips.map((tip) => (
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
              )}
            </div>
          )}

          {activeSection === 'practice' && (
            <div className="resources-section">
              <h2>Practice Materials</h2>
              {practiceMaterials.length === 0 ? (
                <div className="empty-section">No practice materials available.</div>
              ) : (
                <div className="materials-grid">
                  {practiceMaterials.map((material) => (
                    <div key={material.id} className="material-card">
                      <div className="material-header">
                        <h3>{material.title}</h3>
                        <span className="material-type">{material.materialType}</span>
                      </div>
                      <p className="material-description">{material.description}</p>
                      {material.url && (
                        <a href={material.url} target="_blank" rel="noopener noreferrer" className="material-link">
                          View Resource →
                        </a>
                      )}
                      <div className="material-meta">
                        <span className="material-difficulty">{material.difficulty}</span>
                        {material.duration && (
                          <span className="material-duration">{material.duration} min</span>
                        )}
                      </div>
                      {material.tags.length > 0 && (
                        <div className="material-tags">
                          {material.tags.map((tag, index) => (
                            <span key={index} className="material-tag">{tag}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Resources;



