/**
 * Interview Resource Repository - Data Access Layer
 * 
 * Stores interview resources (guides, tips, practice materials)
 * Using JSON file storage for simplicity
 */

import { HttpStatus } from '@/types/common';
import logger from '@/utils/logger';
import fs from 'fs';
import path from 'path';
import { InterviewGuide, InterviewTip, PracticeMaterial } from '@/types/interviewResources';

const DATA_DIR = path.join(process.cwd(), 'data', 'interview-resources');
const GUIDES_FILE = path.join(DATA_DIR, 'guides.json');
const TIPS_FILE = path.join(DATA_DIR, 'tips.json');
const MATERIALS_FILE = path.join(DATA_DIR, 'materials.json');

// Ensure data directory exists
const ensureDataDirectory = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
};

// Initialize default data if files don't exist
const initializeDefaultData = () => {
  ensureDataDirectory();

  if (!fs.existsSync(GUIDES_FILE)) {
    const defaultGuides: InterviewGuide[] = [
      {
        id: '1',
        title: 'FAANG Interview Preparation Guide',
        content: 'Comprehensive guide for preparing for FAANG company interviews...',
        category: 'general',
        difficulty: 'intermediate',
        tags: ['faang', 'preparation', 'overview'],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    fs.writeFileSync(GUIDES_FILE, JSON.stringify(defaultGuides, null, 2));
  }

  if (!fs.existsSync(TIPS_FILE)) {
    const defaultTips: InterviewTip[] = [
      {
        id: '1',
        category: 'technical',
        title: 'Think Out Loud',
        content: 'Always verbalize your thought process while solving problems. Interviewers want to see how you approach problems.',
        tipType: 'do',
        difficulty: 'beginner',
        tags: ['communication', 'problem-solving'],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    fs.writeFileSync(TIPS_FILE, JSON.stringify(defaultTips, null, 2));
  }

  if (!fs.existsSync(MATERIALS_FILE)) {
    const defaultMaterials: PracticeMaterial[] = [
      {
        id: '1',
        title: 'System Design Primer',
        description: 'Learn the fundamentals of system design',
        materialType: 'article',
        category: 'system-design',
        difficulty: 'beginner',
        tags: ['system-design', 'basics'],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
    fs.writeFileSync(MATERIALS_FILE, JSON.stringify(defaultMaterials, null, 2));
  }
};

class InterviewResourceRepository {
  constructor() {
    initializeDefaultData();
  }

  /**
   * Get guides by company ID
   */
  async getGuidesByCompany(companyId: string): Promise<InterviewGuide[]> {
    try {
      if (!fs.existsSync(GUIDES_FILE)) {
        return [];
      }

      const data = fs.readFileSync(GUIDES_FILE, 'utf8');
      const guides: InterviewGuide[] = JSON.parse(data);
      
      return guides
        .filter(guide => guide.companyId === companyId)
        .map(guide => ({
          ...guide,
          createdAt: new Date(guide.createdAt),
          updatedAt: new Date(guide.updatedAt),
        }));
    } catch (error: any) {
      logger.error('Get guides by company error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch guides',
      };
    }
  }

  /**
   * Get all guides
   */
  async getAllGuides(): Promise<InterviewGuide[]> {
    try {
      if (!fs.existsSync(GUIDES_FILE)) {
        return [];
      }

      const data = fs.readFileSync(GUIDES_FILE, 'utf8');
      const guides: InterviewGuide[] = JSON.parse(data);
      
      return guides.map(guide => ({
        ...guide,
        createdAt: new Date(guide.createdAt),
        updatedAt: new Date(guide.updatedAt),
      }));
    } catch (error: any) {
      logger.error('Get all guides error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch guides',
      };
    }
  }

  /**
   * Get tips by category
   */
  async getTipsByCategory(category: string): Promise<InterviewTip[]> {
    try {
      if (!fs.existsSync(TIPS_FILE)) {
        return [];
      }

      const data = fs.readFileSync(TIPS_FILE, 'utf8');
      const tips: InterviewTip[] = JSON.parse(data);
      
      return tips
        .filter(tip => tip.category === category)
        .map(tip => ({
          ...tip,
          createdAt: new Date(tip.createdAt),
          updatedAt: new Date(tip.updatedAt),
        }));
    } catch (error: any) {
      logger.error('Get tips by category error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch tips',
      };
    }
  }

  /**
   * Get all tips
   */
  async getAllTips(): Promise<InterviewTip[]> {
    try {
      if (!fs.existsSync(TIPS_FILE)) {
        return [];
      }

      const data = fs.readFileSync(TIPS_FILE, 'utf8');
      const tips: InterviewTip[] = JSON.parse(data);
      
      return tips.map(tip => ({
        ...tip,
        createdAt: new Date(tip.createdAt),
        updatedAt: new Date(tip.updatedAt),
      }));
    } catch (error: any) {
      logger.error('Get all tips error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch tips',
      };
    }
  }

  /**
   * Get practice materials
   */
  async getPracticeMaterials(category?: string): Promise<PracticeMaterial[]> {
    try {
      if (!fs.existsSync(MATERIALS_FILE)) {
        return [];
      }

      const data = fs.readFileSync(MATERIALS_FILE, 'utf8');
      const materials: PracticeMaterial[] = JSON.parse(data);
      
      let filtered = materials;
      if (category) {
        filtered = materials.filter(material => material.category === category);
      }
      
      return filtered.map(material => ({
        ...material,
        createdAt: new Date(material.createdAt),
        updatedAt: new Date(material.updatedAt),
      }));
    } catch (error: any) {
      logger.error('Get practice materials error:', error);
      throw {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Failed to fetch practice materials',
      };
    }
  }
}

export const interviewResourceRepository = new InterviewResourceRepository();



