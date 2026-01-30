/**
 * Search Results Page
 * 
 * Displays search results with filters sidebar, sort options, pagination, and search suggestions
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { searchService } from '@/services/searchService';
import { SearchFilters, ProblemSearchResult } from '@/types/search';
import { Problem } from '@/types/problems';
import { SearchBar } from '@/components/SearchBar';
import { ROUTES } from '@/constants/routes';
import Button from '@/components/common/Button';
import Layout from '@/components/layout/Layout';
import './SearchResults.css';

const SearchResults: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [results, setResults] = useState<ProblemSearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<SearchFilters>({});
  const [currentPage, setCurrentPage] = useState(1);

  const query = searchParams.get('q') || '';

  useEffect(() => {
    // Load filters from URL
    const difficulty = searchParams.get('difficulty') as SearchFilters['difficulty'];
    const categoryId = searchParams.get('categoryId') || undefined;
    const tags = searchParams.get('tags')?.split(',') || undefined;
    const companyId = searchParams.get('companyId') || undefined;
    const isPremium = searchParams.get('isPremium') === 'true' ? true : searchParams.get('isPremium') === 'false' ? false : undefined;
    const sortBy = searchParams.get('sortBy') as SearchFilters['sortBy'] || 'relevance';
    const page = parseInt(searchParams.get('page') || '1', 10);

    setFilters({
      difficulty,
      categoryId,
      tags,
      companyId,
      isPremium,
      sortBy,
    });
    setCurrentPage(page);

    // Perform search
    if (query) {
      performSearch(query, {
        difficulty,
        categoryId,
        tags,
        companyId,
        isPremium,
        sortBy,
        limit: 20,
        offset: (page - 1) * 20,
      });
    }
  }, [searchParams]);

  const performSearch = async (searchQuery: string, searchFilters: SearchFilters) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await searchService.searchProblems(searchQuery, searchFilters);
      if (response.success && response.data) {
        setResults(response.data);
      } else {
        setError('Failed to load search results');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    updateURL(newFilters, 1);
  };

  const updateURL = (newFilters: SearchFilters, page: number) => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (newFilters.difficulty) params.set('difficulty', newFilters.difficulty);
    if (newFilters.categoryId) params.set('categoryId', newFilters.categoryId);
    if (newFilters.tags && newFilters.tags.length > 0) params.set('tags', newFilters.tags.join(','));
    if (newFilters.companyId) params.set('companyId', newFilters.companyId);
    if (newFilters.isPremium !== undefined) params.set('isPremium', String(newFilters.isPremium));
    if (newFilters.sortBy) params.set('sortBy', newFilters.sortBy);
    if (page > 1) params.set('page', String(page));
    navigate(`${ROUTES.SEARCH}?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    updateURL(filters, page);
  };

  const getDifficultyBadgeClass = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy':
        return 'difficulty-easy';
      case 'Medium':
        return 'difficulty-medium';
      case 'Hard':
        return 'difficulty-hard';
      case 'Expert':
        return 'difficulty-expert';
      default:
        return '';
    }
  };

  return (
    <Layout>
      <Helmet>
        <title>{query ? `Search: ${query} - LeetCode` : 'Search - LeetCode'}</title>
      </Helmet>
      <div className="search-results-container">
        <div className="search-results-header">
          <SearchBar
            placeholder="Search problems..."
            showFilters={false}
            autoFocus={false}
          />
        </div>

        <div className="search-results-content">
          {/* Filters Sidebar */}
          <div className="filters-sidebar">
            <h3>Filters</h3>
            <div className="filter-section">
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
            <div className="filter-section">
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
            <div className="filter-section">
              <label>
                <input
                  type="checkbox"
                  checked={filters.isPremium === true}
                  onChange={(e) => handleFilterChange('isPremium', e.target.checked ? true : undefined)}
                />
                Premium Only
              </label>
            </div>
          </div>

          {/* Results */}
          <div className="results-main">
            {isLoading ? (
              <div className="loading-state">Loading search results...</div>
            ) : error ? (
              <div className="error-state">{error}</div>
            ) : !query ? (
              <div className="empty-state">
                <h2>Search Problems</h2>
                <p>Enter a search query to find problems</p>
              </div>
            ) : results && results.items.length === 0 ? (
              <div className="empty-state">
                <h2>No results found</h2>
                <p>Try adjusting your search or filters</p>
              </div>
            ) : results ? (
              <>
                <div className="results-header">
                  <h2>
                    {results.total} {results.total === 1 ? 'result' : 'results'} for "{query}"
                  </h2>
                </div>
                <div className="results-list">
                  {results.items.map((problem: Problem) => (
                    <Link
                      key={problem.id}
                      to={ROUTES.PROBLEM_DETAIL.replace(':id', problem.id)}
                      className="result-item"
                    >
                      <div className="result-header">
                        <h3>{problem.problemTitle}</h3>
                        {problem.isPremium && <span className="premium-badge">Premium</span>}
                        <span className={`difficulty-badge ${getDifficultyBadgeClass(problem.difficultyLevel)}`}>
                          {problem.difficultyLevel}
                        </span>
                      </div>
                      {problem.acceptanceRate !== undefined && (
                        <div className="result-meta">
                          <span>Acceptance: {problem.acceptanceRate.toFixed(1)}%</span>
                          {problem.totalSubmissions !== undefined && (
                            <span>Submissions: {problem.totalSubmissions.toLocaleString()}</span>
                          )}
                        </div>
                      )}
                    </Link>
                  ))}
                </div>

                {/* Pagination */}
                {results.total > results.limit && (
                  <div className="pagination">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="page-info">
                      Page {currentPage} of {Math.ceil(results.total / results.limit)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={!results.hasMore}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SearchResults;

