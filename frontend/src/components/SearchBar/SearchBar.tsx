/**
 * Search Bar Component
 * 
 * Advanced search bar with filters, auto-complete suggestions, search history, and recent searches
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { searchService } from '@/services/searchService';
import { SearchFilters } from '@/types/search';
import { ROUTES } from '@/constants/routes';
import { debounce } from '@/utils/debounce';
import './SearchBar.css';

interface SearchBarProps {
  onSearch?: (query: string, filters?: SearchFilters) => void;
  placeholder?: string;
  showFilters?: boolean;
  autoFocus?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  placeholder = 'Search problems...',
  showFilters = true,
  autoFocus = false,
}) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        // Ignore parse errors
      }
    }
  }, []);

  useEffect(() => {
    // Load filters from URL params
    const difficulty = searchParams.get('difficulty') as SearchFilters['difficulty'];
    const categoryId = searchParams.get('categoryId') || undefined;
    const tags = searchParams.get('tags')?.split(',') || undefined;
    const companyId = searchParams.get('companyId') || undefined;
    const isPremium = searchParams.get('isPremium') === 'true' ? true : searchParams.get('isPremium') === 'false' ? false : undefined;
    const sortBy = searchParams.get('sortBy') as SearchFilters['sortBy'];

    setFilters({
      difficulty,
      categoryId,
      tags,
      companyId,
      isPremium,
      sortBy,
    });
  }, [searchParams]);

  useEffect(() => {
    // Handle click outside to close suggestions
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search function
  const debouncedSearch = useMemo(
    () =>
      debounce(async (value: string) => {
        if (value.trim().length > 2) {
          // Get suggestions (simplified - in production, use a dedicated suggestions endpoint)
          try {
            const response = await searchService.searchProblems(value, { limit: 5 });
            if (response.success && response.data) {
              const titles = response.data.items.map((p: any) => p.problemTitle).slice(0, 5);
              setSuggestions(titles);
              setShowSuggestions(true);
            }
          } catch (error) {
            // Ignore errors
          }
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      }, 300),
    []
  );

  const handleInputChange = useCallback((value: string) => {
    setQuery(value);
    debouncedSearch(value);
  }, [debouncedSearch]);

  const handleSearch = (searchQuery: string = query, searchFilters: SearchFilters = filters) => {
    if (!searchQuery.trim()) return;

    // Save to recent searches
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 10);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));

    // Navigate to search results
    const params = new URLSearchParams();
    params.set('q', searchQuery);
    if (searchFilters.difficulty) params.set('difficulty', searchFilters.difficulty);
    if (searchFilters.categoryId) params.set('categoryId', searchFilters.categoryId);
    if (searchFilters.tags && searchFilters.tags.length > 0) params.set('tags', searchFilters.tags.join(','));
    if (searchFilters.companyId) params.set('companyId', searchFilters.companyId);
    if (searchFilters.isPremium !== undefined) params.set('isPremium', String(searchFilters.isPremium));
    if (searchFilters.sortBy) params.set('sortBy', searchFilters.sortBy);

    navigate(`${ROUTES.SEARCH}?${params.toString()}`);
    
    if (onSearch) {
      onSearch(searchQuery, searchFilters);
    }

    setShowSuggestions(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion);
    handleSearch(suggestion);
  };

  const handleRecentSearchClick = (recent: string) => {
    setQuery(recent);
    handleSearch(recent);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  return (
    <div className="search-bar-container">
      <div className="search-bar-wrapper">
        <div className="search-input-wrapper">
          <input
            ref={searchInputRef}
            type="text"
            className="search-input"
            placeholder={placeholder}
            value={query}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyPress}
            onFocus={() => {
              if (suggestions.length > 0 || recentSearches.length > 0) {
                setShowSuggestions(true);
              }
            }}
            autoFocus={autoFocus}
          />
          <button
            className="search-button"
            onClick={() => handleSearch()}
            aria-label="Search"
          >
            🔍
          </button>
          {showFilters && (
            <button
              className="filter-button"
              onClick={() => setShowFiltersPanel(!showFiltersPanel)}
              aria-label="Toggle filters"
            >
              ⚙️
            </button>
          )}
        </div>

        {/* Suggestions Dropdown */}
        {showSuggestions && (suggestions.length > 0 || recentSearches.length > 0) && (
          <div ref={suggestionsRef} className="search-suggestions">
            {suggestions.length > 0 && (
              <div className="suggestions-section">
                <div className="suggestions-header">Suggestions</div>
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="suggestion-item"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </div>
                ))}
              </div>
            )}
            {recentSearches.length > 0 && (
              <div className="suggestions-section">
                <div className="suggestions-header">Recent Searches</div>
                {recentSearches.map((recent, index) => (
                  <div
                    key={index}
                    className="suggestion-item recent"
                    onClick={() => handleRecentSearchClick(recent)}
                  >
                    <span className="recent-icon">🕐</span>
                    {recent}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Filters Panel */}
        {showFiltersPanel && showFilters && (
          <div className="filters-panel">
            <div className="filters-header">
              <h3>Filters</h3>
              <button className="close-filters" onClick={() => setShowFiltersPanel(false)}>
                ✕
              </button>
            </div>
            <div className="filters-content">
              <div className="filter-group">
                <label>Difficulty</label>
                <select
                  value={filters.difficulty || ''}
                  onChange={(e) => handleFilterChange('difficulty', e.target.value || undefined)}
                >
                  <option value="">All</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Sort By</label>
                <select
                  value={filters.sortBy || 'relevance'}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                >
                  <option value="relevance">Relevance</option>
                  <option value="acceptance_rate">Acceptance Rate</option>
                  <option value="difficulty">Difficulty</option>
                  <option value="recent">Recent</option>
                  <option value="popular">Popular</option>
                </select>
              </div>
              <div className="filter-group">
                <label>
                  <input
                    type="checkbox"
                    checked={filters.isPremium === true}
                    onChange={(e) => handleFilterChange('isPremium', e.target.checked ? true : undefined)}
                  />
                  Premium Only
                </label>
              </div>
              <div className="filter-actions">
                <button className="apply-filters" onClick={() => {
                  handleSearch(query, filters);
                  setShowFiltersPanel(false);
                }}>
                  Apply Filters
                </button>
                <button className="clear-filters" onClick={clearFilters}>
                  Clear
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchBar;


