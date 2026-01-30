/**
 * Problem List Page
 * 
 * Displays list of problems with filters, search, and pagination
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import { problemService } from '@/services/problemService';
import { Problem, ProblemFilters, ProblemStatus, ProblemCategory } from '@/types/problems';
import ProblemCard from '@/components/ProblemCard';
import Button from '@/components/common/Button';
import Loading from '@/components/common/Loading';
import Header from '@/components/layout/Header';

import toast from 'react-hot-toast';
import './ProblemList.css';

const ProblemList: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [problems, setProblems] = useState<Problem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [filters, setFilters] = useState<ProblemFilters>({
    difficulty: searchParams.get('difficulty') as ProblemFilters['difficulty'] || undefined,
    categoryId: searchParams.get('categoryId') || undefined,
    tags: searchParams.get('tags')?.split(',') || undefined,
    companyId: searchParams.get('companyId') || undefined,
    search: searchParams.get('search') || undefined,
    isPremium: searchParams.get('isPremium') === 'true' ? true : undefined,
    page: parseInt(searchParams.get('page') || '1', 10),
    limit: 20,
  });

  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [sortBy, setSortBy] = useState<'newest' | 'acceptance' | 'difficulty'>('newest');
  const [currentPage, setCurrentPage] = useState(filters.page || 1);
  const [categories, setCategories] = useState<ProblemCategory[]>([]);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await problemService.getAllCategories();
        if (response.success && response.data) {
          setCategories(response.data);
        }
      } catch (error) {
        console.error('Failed to load categories:', error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch problems
  useEffect(() => {
    const fetchProblems = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await problemService.getAllProblems({
          ...filters,
          page: currentPage,
          limit: 20,
        });

        if (response.success && response.data) {
          setProblems(response.data);
        } else {
          setError(response.message || 'Failed to fetch problems');
          toast.error(response.message || 'Failed to fetch problems');
        }
      } catch (err: any) {
        const errorMessage = err?.message || 'Failed to fetch problems';
        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProblems();
  }, [filters, currentPage]);

  // Update URL params when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.difficulty) params.set('difficulty', filters.difficulty);
    if (filters.categoryId) params.set('categoryId', filters.categoryId);
    if (filters.tags && filters.tags.length > 0) params.set('tags', filters.tags.join(','));
    if (filters.companyId) params.set('companyId', filters.companyId);
    if (filters.search) params.set('search', filters.search);
    if (filters.isPremium) params.set('isPremium', 'true');
    if (currentPage > 1) params.set('page', currentPage.toString());
    setSearchParams(params);
  }, [filters, currentPage, setSearchParams]);

  const handleFilterChange = (key: keyof ProblemFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
    setCurrentPage(1); // Reset to first page on filter change
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange('search', searchQuery || undefined);
  };

  const handleDifficultyFilter = (difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert' | undefined) => {
    handleFilterChange('difficulty', difficulty);
  };

  const handleCategoryFilter = (categoryId: string | undefined) => {
    handleFilterChange('categoryId', categoryId);
  };

  const clearFilters = () => {
    setFilters({ page: 1, limit: 20 });
    setSearchQuery('');
    setCurrentPage(1);
  };

  const getProblemStatus = (problem: Problem): ProblemStatus => {
    // TODO: Get actual status from user_problem_status table
    // For now, return 'not_started'
    return 'not_started';
  };

  if (isLoading && problems.length === 0) {
    return (
      <>
        <Helmet>
          <title>Problems - LeetCode</title>
        </Helmet>
        <Header />
        <Loading text="Loading problems..." />

      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Problems - LeetCode</title>
        <meta name="description" content="Browse coding problems by difficulty, category, and tags" />
      </Helmet>

      <Header />

      <div className="problem-list-container">
        <div className="problem-list-content">
          {/* Header */}
          <div className="problem-list-header">
            <h1 className="problem-list-title">Problems</h1>
            <p className="problem-list-subtitle">
              Practice coding problems to improve your skills
              {filters.categoryId && (
                <span className="active-filter-badge">
                  - {categories.find(c => c.id === filters.categoryId)?.categoryName || 'Category'} problems
                </span>
              )}
            </p>
          </div>

          {/* Search and Sort Bar */}
          <div className="problem-list-toolbar">
            <form onSubmit={handleSearch} className="problem-search-form">
              <input
                type="text"
                placeholder="Search problems..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="problem-search-input"
              />
              <Button type="submit" variant="primary" size="md">
                Search
              </Button>
            </form>

            <div className="problem-sort">
              <label>Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="problem-sort-select"
              >
                <option value="newest">Newest</option>
                <option value="acceptance">Acceptance Rate</option>
                <option value="difficulty">Difficulty</option>
              </select>
            </div>
          </div>

          <div className="problem-list-layout">
            {/* Filters Sidebar */}
            <aside className="problem-filters-sidebar">
              <div className="filters-header">
                <h3>Problem List</h3>
                <span className="problem-count-badge">{problems.length} Qts</span>
              </div>

              {/* Sidebar Search */}
              <div className="sidebar-search">
                <input
                  type="text"
                  placeholder="Search problems..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch(e as any);
                    }
                  }}
                  className="sidebar-search-input"
                />
              </div>

              <div className="filters-section-header">
                <h4>Filters</h4>
                <button
                  className="clear-filters-btn"
                  onClick={clearFilters}
                  type="button"
                >
                  Clear
                </button>
              </div>

              {/* Difficulty Filter */}
              <div className="filter-group">
                <label className="filter-label">Difficulty</label>
                <div className="filter-options">
                  <button
                    className={`filter-chip ${filters.difficulty === undefined ? 'active' : ''}`}
                    onClick={() => handleDifficultyFilter(undefined)}
                  >
                    All
                  </button>
                  <button
                    className={`filter-chip ${filters.difficulty === 'Easy' ? 'active' : ''}`}
                    onClick={() => handleDifficultyFilter('Easy')}
                  >
                    Easy
                  </button>
                  <button
                    className={`filter-chip ${filters.difficulty === 'Medium' ? 'active' : ''}`}
                    onClick={() => handleDifficultyFilter('Medium')}
                  >
                    Medium
                  </button>
                  <button
                    className={`filter-chip ${filters.difficulty === 'Hard' ? 'active' : ''}`}
                    onClick={() => handleDifficultyFilter('Hard')}
                  >
                    Hard
                  </button>
                  <button
                    className={`filter-chip ${filters.difficulty === 'Expert' ? 'active' : ''}`}
                    onClick={() => handleDifficultyFilter('Expert')}
                  >
                    Expert
                  </button>
                </div>
              </div>

              {/* Category Filter */}
              <div className="filter-group">
                <label className="filter-label">Category</label>
                <div className="filter-options">
                  <button
                    className={`filter-chip ${filters.categoryId === undefined ? 'active' : ''}`}
                    onClick={() => handleCategoryFilter(undefined)}
                  >
                    All Categories
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      className={`filter-chip ${filters.categoryId === category.id ? 'active' : ''}`}
                      onClick={() => handleCategoryFilter(category.id)}
                    >
                      {category.categoryName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Premium Filter */}
              <div className="filter-group">
                <label className="filter-label">
                  <input
                    type="checkbox"
                    checked={filters.isPremium || false}
                    onChange={(e) => handleFilterChange('isPremium', e.target.checked || undefined)}
                    className="filter-checkbox"
                  />
                  Premium Only
                </label>
              </div>
            </aside>

            {/* Problems List */}
            <main className="problem-list-main">
              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {problems.length === 0 && !isLoading ? (
                <div className="no-problems">
                  <p>No problems found. Try adjusting your filters.</p>
                </div>
              ) : (
                <>
                  <div className="problem-list-grid">
                    {problems.map((problem, index) => (
                      <ProblemCard
                        key={problem.id}
                        problem={problem}
                        status={getProblemStatus(problem)}
                        problemNumber={(currentPage - 1) * 20 + index + 1}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  <div className="problem-pagination">
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <span className="pagination-info">
                      Page {currentPage}
                    </span>
                    <Button
                      variant="outline"
                      size="md"
                      onClick={() => setCurrentPage((prev) => prev + 1)}
                      disabled={problems.length < 20}
                    >
                      Next
                    </Button>
                  </div>
                </>
              )}
            </main>
          </div>
        </div>
      </div>


    </>
  );
};

export default ProblemList;



