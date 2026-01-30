/**
 * Settings Page
 * 
 * User preferences, notifications, privacy, and account settings
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { profileService, UpdatePreferencesData } from '@/services/profileService';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import toast from 'react-hot-toast';
import './Settings.css';

const Settings: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'preferences' | 'notifications' | 'privacy' | 'account'>('preferences');
  const [preferences, setPreferences] = useState<UpdatePreferencesData>({
    theme: 'light',
    languagePreference: 'en',
    editorSettings: {
      fontSize: 14,
      theme: 'default',
      tabSize: 4,
      wordWrap: true,
      lineNumbers: true,
      autoComplete: true,
      autoSave: true,
      autoSaveInterval: 30,
    },
    timezone: 'UTC',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: '24h',
  });

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const response = await profileService.getPreferences();
      if (response.success && response.data) {
        const prefs = response.data;
        setPreferences({
          theme: prefs.theme,
          languagePreference: prefs.languagePreference,
          editorSettings: prefs.editorSettings,
          timezone: prefs.timezone,
          dateFormat: prefs.dateFormat,
          timeFormat: prefs.timeFormat,
          notificationPreferences: prefs.notificationPreferences,
        });
      }
    } catch (error: any) {
      console.error('Failed to load preferences:', error);
    }
  };

  const handlePreferenceChange = (key: string, value: any) => {
    if (key.startsWith('editorSettings.')) {
      const editorKey = key.replace('editorSettings.', '');
      setPreferences((prev) => ({
        ...prev,
        editorSettings: {
          ...prev.editorSettings,
          [editorKey]: value,
        },
      }));
    } else {
      setPreferences((prev) => ({ ...prev, [key]: value }));
    }
  };

  const handleSavePreferences = async () => {
    try {
      setLoading(true);
      const response = await profileService.updatePreferences(preferences);
      if (response.success) {
        toast.success('Preferences saved successfully');
      } else {
        toast.error(response.message || 'Failed to save preferences');
      }
    } catch (error: any) {
      toast.error('Failed to save preferences');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Settings - LeetCode</title>
        <meta name="description" content="Manage your account settings and preferences" />
      </Helmet>

      <Header />

      <div className="settings-container">
        <div className="settings-card">
          <h1>Settings</h1>

          {/* Tabs */}
          <div className="settings-tabs">
            <button
              className={`tab-button ${activeTab === 'preferences' ? 'active' : ''}`}
              onClick={() => setActiveTab('preferences')}
            >
              Preferences
            </button>
            <button
              className={`tab-button ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              Notifications
            </button>
            <button
              className={`tab-button ${activeTab === 'privacy' ? 'active' : ''}`}
              onClick={() => setActiveTab('privacy')}
            >
              Privacy
            </button>
            <button
              className={`tab-button ${activeTab === 'account' ? 'active' : ''}`}
              onClick={() => setActiveTab('account')}
            >
              Account
            </button>
          </div>

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="settings-tab-content">
              <h2>Preferences</h2>

              <div className="settings-section">
                <h3>Theme</h3>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="theme"
                      value="light"
                      checked={preferences.theme === 'light'}
                      onChange={(e) => handlePreferenceChange('theme', e.target.value)}
                    />
                    Light
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="theme"
                      value="dark"
                      checked={preferences.theme === 'dark'}
                      onChange={(e) => handlePreferenceChange('theme', e.target.value)}
                    />
                    Dark
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="theme"
                      value="auto"
                      checked={preferences.theme === 'auto'}
                      onChange={(e) => handlePreferenceChange('theme', e.target.value)}
                    />
                    Auto
                  </label>
                </div>
              </div>

              <div className="settings-section">
                <h3>Language</h3>
                <select
                  value={preferences.languagePreference}
                  onChange={(e) => handlePreferenceChange('languagePreference', e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                </select>
              </div>

              <div className="settings-section">
                <h3>Editor Settings</h3>
                <div className="form-group">
                  <label>Font Size (10-24)</label>
                  <input
                    type="number"
                    min="10"
                    max="24"
                    value={preferences.editorSettings?.fontSize || 14}
                    onChange={(e) => handlePreferenceChange('editorSettings.fontSize', parseInt(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label>Tab Size (2-8)</label>
                  <input
                    type="number"
                    min="2"
                    max="8"
                    value={preferences.editorSettings?.tabSize || 4}
                    onChange={(e) => handlePreferenceChange('editorSettings.tabSize', parseInt(e.target.value))}
                  />
                </div>
                <div className="checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={preferences.editorSettings?.wordWrap ?? true}
                      onChange={(e) => handlePreferenceChange('editorSettings.wordWrap', e.target.checked)}
                    />
                    Word Wrap
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={preferences.editorSettings?.lineNumbers ?? true}
                      onChange={(e) => handlePreferenceChange('editorSettings.lineNumbers', e.target.checked)}
                    />
                    Line Numbers
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={preferences.editorSettings?.autoComplete ?? true}
                      onChange={(e) => handlePreferenceChange('editorSettings.autoComplete', e.target.checked)}
                    />
                    Auto Complete
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={preferences.editorSettings?.autoSave ?? true}
                      onChange={(e) => handlePreferenceChange('editorSettings.autoSave', e.target.checked)}
                    />
                    Auto Save
                  </label>
                </div>
                {preferences.editorSettings?.autoSave && (
                  <div className="form-group">
                    <label>Auto Save Interval (10-300 seconds)</label>
                    <input
                      type="number"
                      min="10"
                      max="300"
                      value={preferences.editorSettings?.autoSaveInterval || 30}
                      onChange={(e) => handlePreferenceChange('editorSettings.autoSaveInterval', parseInt(e.target.value))}
                    />
                  </div>
                )}
              </div>

              <div className="settings-section">
                <h3>Date & Time</h3>
                <div className="form-group">
                  <label>Timezone</label>
                  <input
                    type="text"
                    value={preferences.timezone || 'UTC'}
                    onChange={(e) => handlePreferenceChange('timezone', e.target.value)}
                    placeholder="UTC"
                  />
                </div>
                <div className="form-group">
                  <label>Date Format</label>
                  <input
                    type="text"
                    value={preferences.dateFormat || 'YYYY-MM-DD'}
                    onChange={(e) => handlePreferenceChange('dateFormat', e.target.value)}
                    placeholder="YYYY-MM-DD"
                  />
                </div>
                <div className="radio-group">
                  <label>
                    <input
                      type="radio"
                      name="timeFormat"
                      value="24h"
                      checked={preferences.timeFormat === '24h'}
                      onChange={(e) => handlePreferenceChange('timeFormat', e.target.value)}
                    />
                    24 Hour
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="timeFormat"
                      value="12h"
                      checked={preferences.timeFormat === '12h'}
                      onChange={(e) => handlePreferenceChange('timeFormat', e.target.value)}
                    />
                    12 Hour
                  </label>
                </div>
              </div>

              <button className="btn-primary" onClick={handleSavePreferences} disabled={loading}>
                {loading ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div className="settings-tab-content">
              <h2>Notification Preferences</h2>
              <p className="coming-soon">Notification preferences coming soon...</p>
            </div>
          )}

          {/* Privacy Tab */}
          {activeTab === 'privacy' && (
            <div className="settings-tab-content">
              <h2>Privacy Settings</h2>
              <p className="coming-soon">Privacy settings coming soon...</p>
            </div>
          )}

          {/* Account Tab */}
          {activeTab === 'account' && (
            <div className="settings-tab-content">
              <h2>Account Settings</h2>
              <p className="coming-soon">Account settings coming soon...</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Settings;



