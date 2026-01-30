/**
 * Saved Searches Page
 * 
 * Manage saved searches
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { systemService } from '@/services/systemService';
import { SavedSearch, CreateSavedSearchData } from '@/types/system';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import toast from 'react-hot-toast';
import './SavedSearches.css';

const SavedSearches: React.FC = () => {
  const navigate = useNavigate();
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [formData, setFormData] = useState<CreateSavedSearchData>({
    searchName: '',
    searchQuery: '',
    searchFilters: null,
  });

  useEffect(() => {
    fetchSavedSearches();
  }, []);

  const fetchSavedSearches = async () => {
    try {
      setLoading(true);
      const response = await systemService.getSavedSearches();
      if (response.success && response.data) {
        setSavedSearches(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch saved searches:', error);
      toast.error('Failed to load saved searches');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.searchQuery.trim()) {
      toast.error('Search query is required');
      return;
    }

    try {
      const response = await systemService.createSavedSearch(formData);
      if (response.success && response.data) {
        toast.success('Search saved successfully');
        setSavedSearches([response.data, ...savedSearches]);
        setShowForm(false);
        setFormData({ searchName: '', searchQuery: '', searchFilters: null });
      } else {
        toast.error(response.message || 'Failed to save search');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to save search');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this saved search?')) {
      return;
    }

    try {
      const response = await systemService.deleteSavedSearch(id);
      if (response.success) {
        toast.success('Search deleted successfully');
        setSavedSearches(savedSearches.filter((s) => s.id !== id));
      } else {
        toast.error(response.message || 'Failed to delete search');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete search');
    }
  };

  const handleApply = (search: SavedSearch) => {
    // Navigate to problems page with search filters
    const params = new URLSearchParams();
    if (search.searchQuery) {
      params.set('search', search.searchQuery);
    }
    if (search.searchFilters) {
      Object.entries(search.searchFilters).forEach(([key, value]) => {
        if (value) {
          params.set(key, String(value));
        }
      });
    }
    navigate(`${ROUTES.PROBLEMS}?${params.toString()}`);
  };

  return (
    <>
      <Helmet>
        <title>Saved Searches - LeetCode</title>
        <meta name="description" content="Manage your saved searches" />
      </Helmet>

      <div className="saved-searches">
        <div className="saved-searches-header">
          <h1>Saved Searches</h1>
          <Button variant="primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'New Saved Search'}
          </Button>
        </div>

        {showForm && (
          <div className="saved-searches-form">
            <h2>Create Saved Search</h2>
            <div className="form-group">
              <label>Search Name (optional)</label>
              <input
                type="text"
                value={formData.searchName || ''}
                onChange={(e) => setFormData({ ...formData, searchName: e.target.value })}
                placeholder="e.g., Dynamic Programming Problems"
              />
            </div>
            <div className="form-group">
              <label>Search Query *</label>
              <input
                type="text"
                value={formData.searchQuery}
                onChange={(e) => setFormData({ ...formData, searchQuery: e.target.value })}
                placeholder="Enter search query"
                required
              />
            </div>
            <div className="form-actions">
              <Button variant="primary" onClick={handleCreate}>
                Save Search
              </Button>
            </div>
          </div>
        )}

        <div className="saved-searches-list">
          {loading ? (
            <div className="saved-searches-loading">Loading...</div>
          ) : savedSearches.length === 0 ? (
            <div className="saved-searches-empty">
              <p>No saved searches yet.</p>
              <p>Create a saved search to quickly access your favorite problem filters.</p>
            </div>
          ) : (
            savedSearches.map((search) => (
              <div key={search.id} className="saved-search-item">
                <div className="saved-search-content">
                  <div className="saved-search-header">
                    <h3 className="saved-search-name">
                      {search.searchName || 'Unnamed Search'}
                    </h3>
                    <span className="saved-search-date">
                      {new Date(search.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="saved-search-query">
                    <strong>Query:</strong> {search.searchQuery}
                  </div>
                  {search.searchFilters && (
                    <div className="saved-search-filters">
                      <strong>Filters:</strong>{' '}
                      {Object.entries(search.searchFilters)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(', ')}
                    </div>
                  )}
                </div>
                <div className="saved-search-actions">
                  <Button variant="primary" size="sm" onClick={() => handleApply(search)}>
                    Apply
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(search.id)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default SavedSearches;



