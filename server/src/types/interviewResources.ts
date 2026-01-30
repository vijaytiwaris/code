/**
 * Types for interview resources
 */

export interface InterviewGuide {
  id: string;
  companyId?: string;
  companyName?: string;
  title: string;
  content: string;
  category: 'technical' | 'behavioral' | 'system-design' | 'general';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  author?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InterviewTip {
  id: string;
  category: 'technical' | 'behavioral' | 'system-design' | 'coding' | 'general';
  title: string;
  content: string;
  tipType: 'do' | 'dont' | 'general';
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PracticeMaterial {
  id: string;
  title: string;
  description: string;
  materialType: 'article' | 'video' | 'course' | 'book' | 'practice-problem';
  category: 'technical' | 'behavioral' | 'system-design' | 'coding' | 'general';
  url?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration?: number; // in minutes
  tags: string[];
  author?: string;
  createdAt: Date;
  updatedAt: Date;
}



