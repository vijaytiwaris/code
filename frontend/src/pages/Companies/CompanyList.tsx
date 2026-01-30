/**
 * Company List Page
 * 
 * Display all companies with logos, tags, problems count, and user progress
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { companyService } from '@/services/companyService';
import { Company } from '@/types/problems';
import Layout from '@/components/layout/Layout';
import toast from 'react-hot-toast';
import './CompanyList.css';

const CompanyList: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const response = await companyService.getAllCompanies();
      if (response.success && response.data) {
        setCompanies(response.data);
      } else {
        toast.error(response.message || 'Failed to load companies');
      }
    } catch (error: any) {
      toast.error('Failed to load companies');
      console.error('Load companies error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.companyDescription?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || company.companyType === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <Layout>
      <Helmet>
        <title>Companies - LeetCode</title>
        <meta name="description" content="Practice problems by company" />
      </Helmet>

      <div className="company-list-page">
        <div className="company-list-header">
          <h1>Practice by Company</h1>
          <p>Master coding problems frequently asked in company interviews</p>
        </div>

        <div className="company-list-filters">
          <input
            type="text"
            placeholder="Search companies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="company-search-input"
          />
          <div className="company-type-filters">
            <button
              className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => setFilterType('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${filterType === 'FAANG' ? 'active' : ''}`}
              onClick={() => setFilterType('FAANG')}
            >
              FAANG
            </button>
            <button
              className={`filter-btn ${filterType === 'Product-based' ? 'active' : ''}`}
              onClick={() => setFilterType('Product-based')}
            >
              Product-based
            </button>
            <button
              className={`filter-btn ${filterType === 'Service-based' ? 'active' : ''}`}
              onClick={() => setFilterType('Service-based')}
            >
              Service-based
            </button>
          </div>
        </div>

        {loading ? (
          <div className="company-list-loading">Loading companies...</div>
        ) : filteredCompanies.length === 0 ? (
          <div className="company-list-empty">No companies found</div>
        ) : (
          <div className="company-list-grid">
            {filteredCompanies.map((company) => (
              <Link
                key={company.id}
                to={`${ROUTES.COMPANIES}/${company.id}`}
                className="company-card"
              >
                {company.companyLogoUrl && (
                  <div className="company-card-logo">
                    <img src={company.companyLogoUrl} alt={company.companyName} />
                  </div>
                )}
                <h3 className="company-card-name">{company.companyName}</h3>
                {company.companyType && (
                  <span className={`company-card-tag company-tag-${company.companyType.toLowerCase().replace('-', '')}`}>
                    {company.companyType}
                  </span>
                )}
                {company.companyDescription && (
                  <p className="company-card-description">{company.companyDescription}</p>
                )}
                <div className="company-card-footer">
                  <span className="company-card-link">View Problems →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CompanyList;



