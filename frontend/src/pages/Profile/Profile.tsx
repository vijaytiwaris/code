// Profile page component
// Following Phase 1 React Integration Guide

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { AppDispatch, RootState } from '@/store';
import { getProfileAsync, updateProfileAsync, uploadProfileImageAsync } from '@/store/slices/userSlice';
import { ratingService } from '@/services/ratingService';
import { UserRating } from '@/types/ratings';
import { ROUTES } from '@/constants/routes';
import Header from '@/components/layout/Header';

import RatingBadge from '@/components/RatingBadge';
import { API_CONFIG } from '@/constants/api';
import toast from 'react-hot-toast';
import './Profile.css';

// Helper function to get full image URL
const getImageUrl = (imagePath: string | undefined | null): string | undefined => {
  if (!imagePath) return undefined;

  // If already a full URL, return as is
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }

  // If relative path starting with /, prepend API base URL
  if (imagePath.startsWith('/')) {
    return `${API_CONFIG.BASE_URL}${imagePath}`;
  }

  // Otherwise, assume it's a relative path and prepend /images/profile/
  return `${API_CONFIG.BASE_URL}/images/profile/${imagePath}`;
};

interface ProfileData {
  firstName: string;
  lastName: string;
  displayName?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  country?: string;
  city?: string;
  address?: string;
  bio?: string;
  websiteUrl?: string;
}

const Profile: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile: user, isLoading: loading } = useSelector((state: RootState) => state.user);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingImage, setUpdatingImage] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [userRating, setUserRating] = useState<UserRating | null>(null);
  const [loadingRating, setLoadingRating] = useState(false);
  const [formData, setFormData] = useState<ProfileData>({
    firstName: '',
    lastName: '',
    displayName: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    country: '',
    city: '',
    address: '',
    bio: '',
    websiteUrl: '',
  });

  useEffect(() => {
    dispatch(getProfileAsync());
  }, [dispatch]);

  useEffect(() => {
    const fetchRating = async () => {
      if (user?.id) {
        setLoadingRating(true);
        try {
          const response = await ratingService.getUserRating(user.id);
          if (response.success && response.data) {
            setUserRating(response.data);
          }
        } catch (err) {
          console.error('Failed to fetch rating:', err);
        } finally {
          setLoadingRating(false);
        }
      }
    };

    fetchRating();
  }, [user?.id]);

  useEffect(() => {
    if (user) {
      console.log('[Profile] User data received:', user);
      console.log('[Profile] User accountInfo:', user.accountInfo);
      console.log('[Profile] User credentials:', user.credentials);

      // Format dateOfBirth for date input (YYYY-MM-DD format)
      let formattedDateOfBirth = '';
      const dateOfBirth = user.accountInfo?.dateOfBirth || user.dateOfBirth;
      if (dateOfBirth) {
        try {
          const date = new Date(dateOfBirth);
          if (!isNaN(date.getTime())) {
            formattedDateOfBirth = date.toISOString().split('T')[0];
          }
        } catch (e) {
          console.error('Error formatting date:', e);
        }
      }

      // Set all profile fields
      const profileData = {
        firstName: user.accountInfo?.firstName || user.firstName || '',
        lastName: user.accountInfo?.lastName || user.lastName || '',
        displayName: user.accountInfo?.displayName || user.displayName || '',
        phone: user.accountInfo?.phone || user.phone || '',
        dateOfBirth: formattedDateOfBirth,
        gender: user.accountInfo?.gender || user.gender || '',
        country: user.accountInfo?.country || user.country || '',
        city: user.accountInfo?.city || user.city || '',
        address: user.accountInfo?.address || user.address || '',
        bio: user.accountInfo?.bio || user.bio || '',
        websiteUrl: user.accountInfo?.websiteUrl || user.website || '',
      };

      console.log('[Profile] Setting formData:', profileData);
      setFormData(profileData);
    } else {
      console.log('[Profile] No user data available');
    }
  }, [user]);

  const handleUpdate = async () => {
    try {
      setSaving(true);
      const result = await dispatch(updateProfileAsync(formData));

      if (updateProfileAsync.fulfilled.match(result)) {
        setEditing(false);
        toast.success('Profile updated successfully!');
        // Refresh profile to get updated data
        dispatch(getProfileAsync());
      } else {
        const errorMessage = result.payload as string || 'Update failed';
        toast.error(errorMessage);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpdate = async () => {
    // File upload only
    if (!selectedFile) {
      toast.error('Please select an image file');
      return;
    }

    console.log('[Profile] Upload button clicked');
    console.log('[Profile] Selected file:', {
      name: selectedFile.name,
      size: selectedFile.size,
      type: selectedFile.type,
    });

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(selectedFile.type)) {
      toast.error('Invalid file type. Only JPEG, PNG, GIF, and WEBP are allowed.');
      console.error('[Profile] Invalid file type:', selectedFile.type);
      return;
    }

    // Validate file size (10MB = 10 * 1024 * 1024 bytes)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > maxSize) {
      toast.error('File size too large. Maximum size is 10MB');
      console.error('[Profile] File too large:', selectedFile.size, 'bytes');
      return;
    }

    console.log('[Profile] Validation passed, starting upload...');

    try {
      setUpdatingImage(true);
      console.log('[Profile] Dispatching uploadProfileImageAsync...');

      const result = await dispatch(uploadProfileImageAsync(selectedFile));

      console.log('[Profile] Upload result:', result);

      if (uploadProfileImageAsync.fulfilled.match(result)) {
        console.log('[Profile] Upload successful!');
        toast.success('Profile image updated successfully!');
        setSelectedFile(null);
        // Reset file input
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
        // Refresh profile to show new image
        dispatch(getProfileAsync());
      } else {
        const errorMessage = result.payload as string || 'Failed to upload image';
        console.error('[Profile] Upload failed:', errorMessage);
        toast.error(errorMessage);
      }
    } catch (error: any) {
      console.error('[Profile] Upload error:', error);
      toast.error(error?.message || 'Failed to upload image');
    } finally {
      setUpdatingImage(false);
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="profile-loading">
          <div className="profile-loading-spinner"></div>
        </div>

      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Profile - LeetCode</title>
        <meta name="description" content="Your LeetCode profile" />
      </Helmet>

      <Header />
      <div className="profile-container">
        <div className="profile-header">
          <h1 className="profile-header-title">Your Profile</h1>
          <p className="profile-header-subtitle">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="profile-content">

          {/* Profile Image Section */}
          <div className="profile-image-section">
            <div className="profile-image-wrapper">
              <div className="profile-image-container">
                {(() => {
                  const rawImagePath = user?.avatar || user?.accountInfo?.profileImageUrl;
                  const imageUrl = getImageUrl(rawImagePath);

                  console.log('[Profile] Image path:', {
                    raw: rawImagePath,
                    processed: imageUrl,
                    apiBaseUrl: API_CONFIG.BASE_URL,
                    userAvatar: user?.avatar,
                    userAccountInfoProfileImageUrl: user?.accountInfo?.profileImageUrl,
                  });

                  if (imageUrl) {
                    return (
                      <img
                        key={imageUrl}
                        className="profile-image"
                        src={imageUrl}
                        alt="Profile"
                        onLoad={(e) => {
                          console.log('[Profile] Image loaded successfully:', imageUrl);
                        }}
                        onError={(e) => {
                          console.error('[Profile] Image load error:', {
                            url: imageUrl,
                            rawPath: rawImagePath,
                          });
                          // Don't hide image immediately - let CSS handle it
                          // Just log the error for debugging
                        }}
                      />
                    );
                  } else {
                    return (
                      <div className="profile-image-placeholder">
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                    );
                  }
                })()}
              </div>
              <div className="profile-image-upload-wrapper">
                <input
                  type="file"
                  id="profile-image-input"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="profile-image-upload-input"
                />
                <label htmlFor="profile-image-input" className="profile-image-upload-button">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {selectedFile ? 'Change Image' : 'Upload Image'}
                </label>
                {selectedFile && (
                  <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                    <p className="profile-image-info">
                      {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                    <button
                      type="button"
                      className="profile-image-upload-button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleImageUpdate();
                      }}
                      disabled={updatingImage}
                      style={{ marginTop: '0.5rem', width: '100%' }}
                    >
                      {updatingImage ? 'Uploading...' : 'Save Image'}
                    </button>
                  </div>
                )}
                <p className="profile-image-info">
                  Supported: JPEG, PNG, GIF, WEBP (Max 10MB)
                </p>
              </div>
            </div>
          </div>

          {/* Rating Section */}
          {user?.id && (
            <div className="profile-rating-section">
              <div className="profile-section-header">
                <h2 className="profile-section-title">Rating & Performance</h2>
                <Link to={`/profile/${user.id}/rating`}>
                  <button type="button" className="profile-edit-button">
                    View History
                  </button>
                </Link>
              </div>
              {loadingRating ? (
                <div className="rating-loading">
                  <div className="profile-loading-spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }}></div>
                  <span>Loading rating...</span>
                </div>
              ) : userRating ? (
                <div className="rating-content">
                  <RatingBadge rating={userRating} size="lg" />
                  <div className="rating-stats-grid">
                    <div className="rating-stat-item">
                      <span className="rating-stat-label">Peak Rating</span>
                      <span className="rating-stat-value">{userRating.peakRating}</span>
                    </div>
                    <div className="rating-stat-item">
                      <span className="rating-stat-label">Contests</span>
                      <span className="rating-stat-value">{userRating.contestsParticipated}</span>
                    </div>
                    <div className="rating-stat-item">
                      <span className="rating-stat-label">Wins</span>
                      <span className="rating-stat-value">{userRating.contestsWon}</span>
                    </div>
                    {userRating.bestRank && (
                      <div className="rating-stat-item">
                        <span className="rating-stat-label">Best Rank</span>
                        <span className="rating-stat-value">#{userRating.bestRank}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="no-rating">
                  <p>No rating data available. Participate in contests to get rated!</p>
                </div>
              )}
            </div>
          )}

          {/* Profile Information Section */}
          <div className="profile-form-section">
            <div className="profile-section-header">
              <h2 className="profile-section-title">Profile Information</h2>
              {!editing && (
                <button
                  type="button"
                  className="profile-edit-button"
                  onClick={() => setEditing(true)}
                >
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Profile
                </button>
              )}
            </div>

            {editing ? (
              <form className="profile-form" onSubmit={(e) => { e.preventDefault(); handleUpdate(); }}>
                <div className="profile-form-row">
                  <div className="profile-form-group">
                    <label className="profile-label">
                      First Name <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="profile-input"
                      placeholder="First Name"
                      required
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">
                      Last Name <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                      className="profile-input"
                      placeholder="Last Name"
                      required
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Display Name</label>
                    <input
                      type="text"
                      value={formData.displayName || ''}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      className="profile-input"
                      placeholder="Display Name"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Phone</label>
                    <input
                      type="tel"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="profile-input"
                      placeholder="Phone"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Date of Birth</label>
                    <input
                      type="date"
                      value={formData.dateOfBirth || ''}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                      max={new Date().toISOString().split('T')[0]}
                      className="profile-input"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Gender</label>
                    <select
                      value={formData.gender || ''}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="profile-select"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                      <option value="prefer-not-to-say">Prefer not to say</option>
                    </select>
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">Country</label>
                    <input
                      type="text"
                      value={formData.country || ''}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="profile-input"
                      placeholder="Country"
                    />
                  </div>
                  <div className="profile-form-group">
                    <label className="profile-label">City</label>
                    <input
                      type="text"
                      value={formData.city || ''}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="profile-input"
                      placeholder="City"
                    />
                  </div>
                </div>

                {/* Additional Fields */}
                <div className="profile-form-group">
                  <label className="profile-label">Address</label>
                  <textarea
                    value={formData.address || ''}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="profile-textarea"
                    placeholder="Address"
                    maxLength={500}
                  />
                </div>
                <div className="profile-form-group">
                  <label className="profile-label">Bio</label>
                  <textarea
                    value={formData.bio || ''}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="profile-textarea"
                    placeholder="Tell us about yourself..."
                    maxLength={1000}
                  />
                  <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                    {(formData.bio || '').length}/1000 characters
                  </p>
                </div>
                <div className="profile-form-group">
                  <label className="profile-label">Website URL</label>
                  <input
                    type="url"
                    value={formData.websiteUrl || ''}
                    onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
                    className="profile-input"
                    placeholder="https://example.com"
                  />
                </div>
                <div className="profile-form-actions">
                  <button
                    type="submit"
                    className="profile-save-button"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <div className="profile-loading-spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }}></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Save Changes
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    className="profile-cancel-button"
                    onClick={() => {
                      setEditing(false);
                      if (user) {
                        // Format dateOfBirth for date input (YYYY-MM-DD format)
                        let formattedDateOfBirth = '';
                        const dateOfBirth = user.accountInfo?.dateOfBirth || user.dateOfBirth;
                        if (dateOfBirth) {
                          try {
                            const date = new Date(dateOfBirth);
                            if (!isNaN(date.getTime())) {
                              formattedDateOfBirth = date.toISOString().split('T')[0];
                            }
                          } catch (e) {
                            console.error('Error formatting date:', e);
                          }
                        }

                        setFormData({
                          firstName: user.accountInfo?.firstName || user.firstName || '',
                          lastName: user.accountInfo?.lastName || user.lastName || '',
                          displayName: user.accountInfo?.displayName || user.displayName || '',
                          phone: user.accountInfo?.phone || user.phone || '',
                          dateOfBirth: formattedDateOfBirth,
                          gender: user.accountInfo?.gender || user.gender || '',
                          country: user.accountInfo?.country || user.country || '',
                          city: user.accountInfo?.city || user.city || '',
                          address: user.accountInfo?.address || user.address || '',
                          bio: user.accountInfo?.bio || user.bio || '',
                          websiteUrl: user.accountInfo?.websiteUrl || user.website || '',
                        });
                      }
                    }}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-form">
                <div className="profile-form-group">
                  <label className="profile-label">Name</label>
                  <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                    {(user?.accountInfo?.firstName || user?.firstName || '')} {(user?.accountInfo?.lastName || user?.lastName || '')}
                  </p>
                </div>
                <div className="profile-form-group">
                  <label className="profile-label">Email</label>
                  <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                    {user?.credentials?.email || user?.email || 'Not provided'}
                  </p>
                </div>
                {(user?.accountInfo?.displayName || user?.displayName || formData.displayName) && (
                  <div className="profile-form-group">
                    <label className="profile-label">Display Name</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                      {user?.accountInfo?.displayName || user?.displayName || formData.displayName}
                    </p>
                  </div>
                )}
                {(user?.accountInfo?.phone || user?.phone || formData.phone) && (
                  <div className="profile-form-group">
                    <label className="profile-label">Phone</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                      {user?.accountInfo?.phone || user?.phone || formData.phone}
                    </p>
                  </div>
                )}
                {(user?.accountInfo?.dateOfBirth || user?.dateOfBirth || formData.dateOfBirth) && (
                  <div className="profile-form-group">
                    <label className="profile-label">Date of Birth</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                      {(() => {
                        const dob = user?.accountInfo?.dateOfBirth || user?.dateOfBirth || formData.dateOfBirth;
                        if (dob) {
                          try {
                            const date = new Date(dob);
                            if (!isNaN(date.getTime())) {
                              return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                            }
                          } catch (e) {
                            return dob;
                          }
                        }
                        return 'Not specified';
                      })()}
                    </p>
                  </div>
                )}
                {(user?.accountInfo?.gender || user?.gender || formData.gender) && (
                  <div className="profile-form-group">
                    <label className="profile-label">Gender</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500', textTransform: 'capitalize' }}>
                      {user?.accountInfo?.gender || user?.gender || formData.gender}
                    </p>
                  </div>
                )}
                {((user?.accountInfo?.country || user?.country || formData.country) || (user?.accountInfo?.city || user?.city || formData.city)) && (
                  <div className="profile-form-group">
                    <label className="profile-label">Location</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                      {(() => {
                        const city = user?.accountInfo?.city || user?.city || formData.city;
                        const country = user?.accountInfo?.country || user?.country || formData.country;
                        const location = [city, country].filter(Boolean).join(', ');
                        return location || 'Not specified';
                      })()}
                    </p>
                  </div>
                )}
                {(user?.accountInfo?.address || user?.address || formData.address) && (
                  <div className="profile-form-group">
                    <label className="profile-label">Address</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500' }}>
                      {user?.accountInfo?.address || user?.address || formData.address}
                    </p>
                  </div>
                )}
                {(user?.accountInfo?.bio || user?.bio || formData.bio) && (
                  <div className="profile-form-group">
                    <label className="profile-label">Bio</label>
                    <p style={{ marginTop: '0.25rem', fontSize: '1rem', color: '#111827', fontWeight: '500', lineHeight: '1.6' }}>
                      {user?.accountInfo?.bio || user?.bio || formData.bio}
                    </p>
                  </div>
                )}
                {(user?.accountInfo?.websiteUrl || user?.website || formData.websiteUrl) && (
                  <div className="profile-form-group">
                    <label className="profile-label">Website</label>
                    <a
                      href={user?.accountInfo?.websiteUrl || user?.website || formData.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        marginTop: '0.25rem',
                        fontSize: '1rem',
                        color: '#2563eb',
                        textDecoration: 'none',
                        display: 'inline-block'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.textDecoration = 'underline'}
                      onMouseLeave={(e) => e.currentTarget.style.textDecoration = 'none'}
                    >
                      {user?.accountInfo?.websiteUrl || user?.website || formData.websiteUrl}
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

    </>
  );
};

export default Profile;

