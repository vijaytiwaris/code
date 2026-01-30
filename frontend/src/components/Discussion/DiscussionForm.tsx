/**
 * Discussion Form Component
 * 
 * Form for creating new discussions
 */

import React, { useState } from 'react';
import { DiscussionType } from '@/types/community';
import Button from '@/components/common/Button';
import './DiscussionForm.css';

interface DiscussionFormProps {
  problemId: string;
  onSubmit: (data: { title: string; content: string; type: DiscussionType }) => Promise<void>;
  onCancel?: () => void;
  initialType?: DiscussionType;
}

const DiscussionForm: React.FC<DiscussionFormProps> = ({
  problemId,
  onSubmit,
  onCancel,
  initialType = 'question',
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<DiscussionType>(initialType);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    if (!content.trim()) {
      setError('Content is required');
      return;
    }

    if (title.length > 500) {
      setError('Title must be 500 characters or less');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({ title: title.trim(), content: content.trim(), type });
      setTitle('');
      setContent('');
      setType('question');
    } catch (err: any) {
      setError(err?.message || 'Failed to create discussion');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="discussion-form" onSubmit={handleSubmit}>
      <div className="discussion-form-header">
        <h3>Start a Discussion</h3>
        {onCancel && (
          <button type="button" className="cancel-button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="form-error">{error}</div>
      )}

      <div className="form-group">
        <label htmlFor="discussion-type">Type</label>
        <select
          id="discussion-type"
          value={type}
          onChange={(e) => setType(e.target.value as DiscussionType)}
          className="form-select"
        >
          <option value="question">Question</option>
          <option value="solution">Solution</option>
          <option value="hint">Hint</option>
          <option value="clarification">Clarification</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="discussion-title">
          Title <span className="required">*</span>
        </label>
        <input
          id="discussion-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter discussion title..."
          className="form-input"
          maxLength={500}
          required
        />
        <div className="char-count">{title.length}/500</div>
      </div>

      <div className="form-group">
        <label htmlFor="discussion-content">
          Content <span className="required">*</span>
          <span className="help-text">(Markdown supported)</span>
        </label>
        <textarea
          id="discussion-content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write your discussion content here... (Markdown supported)"
          className="form-textarea"
          rows={10}
          required
        />
      </div>

      <div className="form-actions">
        <Button
          type="submit"
          variant="primary"
          disabled={isSubmitting || !title.trim() || !content.trim()}
          loading={isSubmitting}
        >
          {isSubmitting ? 'Creating...' : 'Create Discussion'}
        </Button>
      </div>
    </form>
  );
};

export default DiscussionForm;



