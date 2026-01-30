/**
 * Add Problem Page
 * 
 * Admin page to create new problems
 */

import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/AdminLayout';
import Button from '@/components/common/Button';
import { problemService } from '@/services/problemService';
// CreateProblemData is defined in problemService
import { ProblemCategory } from '@/types/problems';
import { ROUTES } from '@/constants/routes';
import toast from 'react-hot-toast';
import './AdminAddProblem.css';

const AddProblem: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<ProblemCategory[]>([]);
  const [formData, setFormData] = useState<any>({
    problemTitle: '',
    problemStatement: '',
    difficultyLevel: 'Medium',
    timeLimit: 1000,
    spaceLimit: 256,
    isPremium: false,
    status: 'draft',
    isFeatured: false,
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const response = await problemService.getAllCategories();
      if (response.success && response.data) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev: any) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
              type === 'number' ? parseFloat(value) || 0 : 
              value || undefined,
    }));
  };

  const parseSingleProblem = (content: string): any => {
    const data: any = {};
    
    // Extract title
    const titleMatch = content.match(/^#\s*Problem Title:\s*(.+)$/m);
    if (titleMatch) {
      data.problemTitle = titleMatch[1].trim();
    }

    // Extract slug (optional)
    const slugMatch = content.match(/^##\s*Problem Slug \(Optional\)\s*\n(.+)$/m);
    if (slugMatch) {
      data.problemSlug = slugMatch[1].trim();
    }

    // Extract category name
    const categoryMatch = content.match(/^##\s*Category\s*\n(.+)$/m);
    if (categoryMatch) {
      const categoryName = categoryMatch[1].trim();
      const category = categories.find(c => 
        c.categoryName.toLowerCase() === categoryName.toLowerCase()
      );
      if (category) {
        data.categoryId = category.id;
      }
    }

    // Extract difficulty
    const difficultyMatch = content.match(/^##\s*Difficulty\s*\n(.+)$/m);
    if (difficultyMatch) {
      const difficulty = difficultyMatch[1].trim();
      if (['Easy', 'Medium', 'Hard', 'Expert'].includes(difficulty)) {
        data.difficultyLevel = difficulty;
      }
    }

    // Extract problem statement (everything between "## Problem Statement" and next ##)
    const statementMatch = content.match(/^##\s*Problem Statement\s*\n([\s\S]*?)(?=\n##|$)/m);
    if (statementMatch) {
      data.problemStatement = statementMatch[1].trim();
    }

    // Extract constraints
    const constraintsMatch = content.match(/^##\s*Constraints\s*\n([\s\S]*?)(?=\n##|$)/m);
    if (constraintsMatch) {
      data.constraintsText = constraintsMatch[1].trim();
    }

    // Extract sample input
    const sampleInputMatch = content.match(/^##\s*Sample Input\s*\n```[\s\S]*?\n([\s\S]*?)\n```/m);
    if (sampleInputMatch) {
      data.sampleInput = sampleInputMatch[1].trim();
    }

    // Extract sample output
    const sampleOutputMatch = content.match(/^##\s*Sample Output\s*\n```[\s\S]*?\n([\s\S]*?)\n```/m);
    if (sampleOutputMatch) {
      data.sampleOutput = sampleOutputMatch[1].trim();
    }

    // Extract sample explanation
    const explanationMatch = content.match(/^##\s*Sample Explanation\s*\n([\s\S]*?)(?=\n##|$)/m);
    if (explanationMatch) {
      data.sampleExplanation = explanationMatch[1].trim();
    }

    // Extract time limit
    const timeLimitMatch = content.match(/^##\s*Time Limit \(ms\)\s*\n(.+)$/m);
    if (timeLimitMatch) {
      data.timeLimit = parseInt(timeLimitMatch[1].trim(), 10) || 1000;
    }

    // Extract space limit
    const spaceLimitMatch = content.match(/^##\s*Space Limit \(MB\)\s*\n(.+)$/m);
    if (spaceLimitMatch) {
      data.spaceLimit = parseInt(spaceLimitMatch[1].trim(), 10) || 256;
    }

    // Extract editorial
    const editorialMatch = content.match(/^##\s*Editorial\s*\n([\s\S]*?)(?=\n##|$)/m);
    if (editorialMatch) {
      data.editorial = editorialMatch[1].trim();
    }

    // Extract isPremium
    const premiumMatch = content.match(/^##\s*Is Premium\s*\n(.+)$/m);
    if (premiumMatch) {
      data.isPremium = premiumMatch[1].trim().toLowerCase() === 'true';
    }

    // Extract isFeatured
    const featuredMatch = content.match(/^##\s*Is Featured\s*\n(.+)$/m);
    if (featuredMatch) {
      data.isFeatured = featuredMatch[1].trim().toLowerCase() === 'true';
    }

    // Extract status
    const statusMatch = content.match(/^##\s*Status\s*\n(.+)$/m);
    if (statusMatch) {
      const status = statusMatch[1].trim().toLowerCase();
      if (['draft', 'published', 'archived'].includes(status)) {
        data.status = status;
      }
    }

    return data;
  };

  const parseMarkdownFile = (content: string): { problems: any[]; isBatch: boolean } => {
    // Check if file contains multiple problems (separated by === or ---)
    const batchDelimiters = /^={3,}\s*$/m; // === or more
    const altDelimiter = /^---\s*$/m; // ---
    
    let problemSections: string[] = [];
    let isBatch = false;

    // Try to split by === first
    if (batchDelimiters.test(content)) {
      problemSections = content.split(batchDelimiters).filter(section => section.trim().length > 0);
      isBatch = problemSections.length > 1;
    } 
    // Try to split by --- if === not found
    else if (altDelimiter.test(content)) {
      problemSections = content.split(altDelimiter).filter(section => section.trim().length > 0);
      isBatch = problemSections.length > 1;
    }
    
    // If no delimiter found, treat as single problem
    if (!isBatch) {
      return {
        problems: [parseSingleProblem(content)],
        isBatch: false,
      };
    }

    // Parse each problem section
    const problems = problemSections.map((section, index) => {
      try {
        return parseSingleProblem(section.trim());
      } catch (error: any) {
        console.error(`Error parsing problem at index ${index}:`, error);
        return null;
      }
    }).filter(problem => problem !== null);

    return {
      problems,
      isBatch: true,
    };
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'text/markdown' && !file.name.endsWith('.md')) {
      toast.error('Please upload a markdown (.md) file');
      return;
    }

    try {
      const text = await file.text();
      const { problems, isBatch } = parseMarkdownFile(text);
      
      if (isBatch) {
        // Batch upload - show confirmation and upload directly
        if (problems.length === 0) {
          toast.error('No valid problems found in the file');
          return;
        }

        if (problems.length > 100) {
          toast.error('Maximum 100 problems can be uploaded in one batch');
          return;
        }

        const confirmed = window.confirm(
          `Found ${problems.length} problems in the file. Do you want to upload all of them?\n\n` +
          `This will create ${problems.length} problems at once.`
        );

        if (!confirmed) return;

        setLoading(true);
        try {
          const response = await problemService.createProblemsBatch(problems);
          if (response.success && response.data) {
            const { created, failed, summary } = response.data;
            toast.success(
              `Batch upload completed! ${summary.success} created, ${summary.failed} failed.`,
              { duration: 5000 }
            );
            
            if (failed.length > 0) {
              console.error('Failed problems:', failed);
              toast.error(
                `${failed.length} problems failed to create. Check console for details.`,
                { duration: 7000 }
              );
            }

            // Navigate to problem review page
            navigate(ROUTES.ADMIN_PROBLEMS);
          } else {
            toast.error(response.message || 'Failed to upload problems');
          }
        } catch (error: any) {
          toast.error(error?.response?.data?.message || error?.message || 'Failed to upload problems');
        } finally {
          setLoading(false);
        }
      } else {
        // Single problem - fill form
        const parsedData = problems[0];
        setFormData((prev: any) => ({
          ...prev,
          ...parsedData,
          // Keep existing values if parsed data doesn't have them
          timeLimit: parsedData.timeLimit || prev.timeLimit,
          spaceLimit: parsedData.spaceLimit || prev.spaceLimit,
          isPremium: parsedData.isPremium !== undefined ? parsedData.isPremium : prev.isPremium,
          isFeatured: parsedData.isFeatured !== undefined ? parsedData.isFeatured : prev.isFeatured,
          status: parsedData.status || prev.status,
        }));

        toast.success('Markdown file parsed successfully! Please review and submit.');
      }
    } catch (error: any) {
      toast.error('Failed to parse markdown file: ' + (error.message || 'Unknown error'));
      console.error('Parse error:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await problemService.createProblem(formData);
      if (response.success && response.data) {
        toast.success('Problem created successfully!');
        navigate(ROUTES.ADMIN_PROBLEMS);
      } else {
        toast.error(response.message || 'Failed to create problem');
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Failed to create problem');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <Helmet>
        <title>Add Problem - Admin Panel - LeetCode</title>
        <meta name="description" content="Create a new problem" />
      </Helmet>

      <div className="admin-add-problem">
        <div className="admin-add-problem-header">
          <h1>Add New Problem</h1>
          <div className="admin-header-actions">
            <a
              href="/sample-problem-template.md"
              download
              className="admin-download-template"
            >
              📥 Single Problem Template
            </a>
            <a
              href="/sample-problem-batch-template.md"
              download
              className="admin-download-template"
            >
              📦 Batch Upload (50+ Problems)
            </a>
            <Button variant="outline" onClick={() => navigate(ROUTES.ADMIN_PROBLEMS)}>
              Back to Problem Review
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="admin-add-problem-form">
          {/* Markdown Upload Section */}
          <div className="admin-form-section">
            <h2>Quick Upload (Optional)</h2>
            <div className="admin-form-group">
              <label htmlFor="markdownFile">Upload Markdown File</label>
              <div className="file-upload-wrapper">
                <input
                  type="file"
                  id="markdownFile"
                  accept=".md,.markdown,text/markdown"
                  onChange={handleFileUpload}
                  className="file-upload-input"
                />
                <label htmlFor="markdownFile" className="file-upload-label">
                  📄 Choose Markdown File
                </label>
                <p className="file-upload-hint">
                  Upload a markdown file to auto-fill the form (single problem) or upload multiple problems at once (separated by ===).
                  <br />
                  <a href="/sample-problem-template.md" download className="template-link">
                    Single problem template
                  </a>
                  {' | '}
                  <a href="/sample-problem-batch-template.md" download className="template-link">
                    Batch upload template (50+ problems)
                  </a>
                </p>
              </div>
            </div>
          </div>
          <div className="admin-form-section">
            <h2>Basic Information</h2>
            
            <div className="admin-form-group">
              <label htmlFor="problemTitle">Problem Title *</label>
              <input
                type="text"
                id="problemTitle"
                name="problemTitle"
                value={formData.problemTitle}
                onChange={handleChange}
                required
                placeholder="e.g., Two Sum"
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="problemSlug">Problem Slug (optional)</label>
              <input
                type="text"
                id="problemSlug"
                name="problemSlug"
                value={formData.problemSlug || ''}
                onChange={handleChange}
                placeholder="Auto-generated from title if empty"
              />
            </div>

            <div className="admin-form-row">
              <div className="admin-form-group">
                <label htmlFor="difficultyLevel">Difficulty *</label>
                <select
                  id="difficultyLevel"
                  name="difficultyLevel"
                  value={formData.difficultyLevel}
                  onChange={handleChange}
                  required
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>

              <div className="admin-form-group">
                <label htmlFor="categoryId">Category</label>
                <select
                  id="categoryId"
                  name="categoryId"
                  value={formData.categoryId || ''}
                  onChange={handleChange}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.categoryName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="admin-form-group">
              <label htmlFor="problemStatement">Problem Statement *</label>
              <textarea
                id="problemStatement"
                name="problemStatement"
                value={formData.problemStatement}
                onChange={handleChange}
                required
                rows={10}
                placeholder="Describe the problem..."
              />
            </div>
          </div>

          <div className="admin-form-section">
            <h2>Constraints & Limits</h2>
            
            <div className="admin-form-row">
              <div className="admin-form-group">
                <label htmlFor="timeLimit">Time Limit (ms)</label>
                <input
                  type="number"
                  id="timeLimit"
                  name="timeLimit"
                  value={formData.timeLimit}
                  onChange={handleChange}
                  min="1"
                />
              </div>

              <div className="admin-form-group">
                <label htmlFor="spaceLimit">Space Limit (MB)</label>
                <input
                  type="number"
                  id="spaceLimit"
                  name="spaceLimit"
                  value={formData.spaceLimit}
                  onChange={handleChange}
                  min="1"
                />
              </div>
            </div>

            <div className="admin-form-group">
              <label htmlFor="constraintsText">Constraints</label>
              <textarea
                id="constraintsText"
                name="constraintsText"
                value={formData.constraintsText || ''}
                onChange={handleChange}
                rows={4}
                placeholder="e.g., 1 <= nums.length <= 10^4"
              />
            </div>
          </div>

          <div className="admin-form-section">
            <h2>Sample Input/Output</h2>
            
            <div className="admin-form-group">
              <label htmlFor="sampleInput">Sample Input</label>
              <textarea
                id="sampleInput"
                name="sampleInput"
                value={formData.sampleInput || ''}
                onChange={handleChange}
                rows={3}
                placeholder="e.g., nums = [2,7,11,15], target = 9"
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="sampleOutput">Sample Output</label>
              <textarea
                id="sampleOutput"
                name="sampleOutput"
                value={formData.sampleOutput || ''}
                onChange={handleChange}
                rows={3}
                placeholder="e.g., [0,1]"
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="sampleExplanation">Sample Explanation</label>
              <textarea
                id="sampleExplanation"
                name="sampleExplanation"
                value={formData.sampleExplanation || ''}
                onChange={handleChange}
                rows={4}
                placeholder="Explain the sample..."
              />
            </div>
          </div>

          <div className="admin-form-section">
            <h2>Additional Information</h2>
            
            <div className="admin-form-group">
              <label htmlFor="editorial">Editorial</label>
              <textarea
                id="editorial"
                name="editorial"
                value={formData.editorial || ''}
                onChange={handleChange}
                rows={6}
                placeholder="Solution explanation..."
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="videoSolutionUrl">Video Solution URL</label>
              <input
                type="url"
                id="videoSolutionUrl"
                name="videoSolutionUrl"
                value={formData.videoSolutionUrl || ''}
                onChange={handleChange}
                placeholder="https://..."
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="codeVisualizationUrl">Code Visualization URL</label>
              <input
                type="url"
                id="codeVisualizationUrl"
                name="codeVisualizationUrl"
                value={formData.codeVisualizationUrl || ''}
                onChange={handleChange}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="admin-form-section">
            <h2>Settings</h2>
            
            <div className="admin-form-checkboxes">
              <div className="admin-form-checkbox">
                <input
                  type="checkbox"
                  id="isPremium"
                  name="isPremium"
                  checked={formData.isPremium}
                  onChange={handleChange}
                />
                <label htmlFor="isPremium">Premium Problem</label>
              </div>

              <div className="admin-form-checkbox">
                <input
                  type="checkbox"
                  id="isFeatured"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                />
                <label htmlFor="isFeatured">Featured Problem</label>
              </div>
            </div>

            <div className="admin-form-group">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="admin-form-actions">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.ADMIN_PROBLEMS)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Problem'}
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AddProblem;

