/**
 * Markdown Renderer Component
 * 
 * Simple markdown rendering for discussion content
 */

import React from 'react';
import './MarkdownRenderer.css';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  const renderMarkdown = (text: string) => {
    if (!text) return null;

    // Split by lines
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let inCodeBlock = false;
    let codeBlockContent: string[] = [];
    let codeBlockLanguage = '';

    lines.forEach((line, index) => {
      // Code blocks
      if (line.startsWith('```')) {
        if (inCodeBlock) {
          // End code block
          elements.push(
            <pre key={`code-${index}`} className="markdown-code-block">
              <code>{codeBlockContent.join('\n')}</code>
            </pre>
          );
          codeBlockContent = [];
          inCodeBlock = false;
        } else {
          // Start code block
          codeBlockLanguage = line.replace('```', '').trim();
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeBlockContent.push(line);
        return;
      }

      // Headers
      if (line.startsWith('#### ')) {
        elements.push(<h4 key={index}>{line.replace('#### ', '')}</h4>);
        return;
      }
      if (line.startsWith('### ')) {
        elements.push(<h3 key={index}>{line.replace('### ', '')}</h3>);
        return;
      }
      if (line.startsWith('## ')) {
        elements.push(<h2 key={index}>{line.replace('## ', '')}</h2>);
        return;
      }
      if (line.startsWith('# ')) {
        elements.push(<h1 key={index}>{line.replace('# ', '')}</h1>);
        return;
      }

      // Horizontal rule
      if (line.trim() === '---' || line.trim() === '***') {
        elements.push(<hr key={index} />);
        return;
      }

      // Lists
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const listItem = line.trim().substring(2);
        elements.push(<li key={index}>{processInlineMarkdown(listItem)}</li>);
        return;
      }

      // Regular paragraph
      if (line.trim()) {
        elements.push(
          <p key={index}>{processInlineMarkdown(line)}</p>
        );
      } else {
        elements.push(<br key={index} />);
      }
    });

    // Close any open code block
    if (inCodeBlock && codeBlockContent.length > 0) {
      elements.push(
        <pre key="code-final" className="markdown-code-block">
          <code>{codeBlockContent.join('\n')}</code>
        </pre>
      );
    }

    return elements;
  };

  const processInlineMarkdown = (text: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let currentIndex = 0;

    // Bold **text**
    const boldRegex = /\*\*(.*?)\*\*/g;
    let match;
    const boldMatches: Array<{ start: number; end: number; text: string }> = [];

    while ((match = boldRegex.exec(text)) !== null) {
      boldMatches.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[1],
      });
    }

    // Inline code `code`
    const codeRegex = /`([^`]+)`/g;
    const codeMatches: Array<{ start: number; end: number; text: string }> = [];

    while ((match = codeRegex.exec(text)) !== null) {
      codeMatches.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[1],
      });
    }

    // Links [text](url)
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    const linkMatches: Array<{ start: number; end: number; text: string; url: string }> = [];

    while ((match = linkRegex.exec(text)) !== null) {
      linkMatches.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[1],
        url: match[2],
      });
    }

    // Combine all matches and sort by position
    const allMatches = [
      ...boldMatches.map(m => ({ ...m, type: 'bold' as const })),
      ...codeMatches.map(m => ({ ...m, type: 'code' as const })),
      ...linkMatches.map(m => ({ ...m, type: 'link' as const })),
    ].sort((a, b) => a.start - b.start);

    allMatches.forEach((match, idx) => {
      // Add text before match
      if (match.start > currentIndex) {
        parts.push(text.substring(currentIndex, match.start));
      }

      // Add match
      if (match.type === 'bold') {
        parts.push(<strong key={`bold-${idx}`}>{match.text}</strong>);
      } else if (match.type === 'code') {
        parts.push(<code key={`code-${idx}`} className="markdown-inline-code">{match.text}</code>);
      } else if (match.type === 'link') {
        parts.push(
          <a key={`link-${idx}`} href={match.url} target="_blank" rel="noopener noreferrer">
            {match.text}
          </a>
        );
      }

      currentIndex = match.end;
    });

    // Add remaining text
    if (currentIndex < text.length) {
      parts.push(text.substring(currentIndex));
    }

    return parts.length > 0 ? parts : [text];
  };

  return (
    <div className={`markdown-renderer ${className}`}>
      {renderMarkdown(content)}
    </div>
  );
};

export default MarkdownRenderer;



