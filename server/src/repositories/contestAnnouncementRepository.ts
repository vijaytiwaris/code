/**
 * Contest Announcement Repository - Data Access Layer
 * 
 * Direct PostgreSQL queries for contests.contest_announcements table
 */

import { query } from '@/config/database';
import logger from '@/utils/logger';
import {
  ContestAnnouncementRow,
  ContestAnnouncement,
  CreateContestAnnouncementData,
} from '@/types/contests';
import {
  mapContestAnnouncementRowToContestAnnouncement,
  mapCreateContestAnnouncementDataToRow,
} from '@/models/Contest';

class ContestAnnouncementRepository {
  /**
   * Get announcements by contest ID
   */
  async getByContestId(contestId: string): Promise<ContestAnnouncement[]> {
    try {
      const result = await query(
        `SELECT * FROM contests.contest_announcements 
         WHERE contest_id = $1
         ORDER BY is_pinned DESC, is_important DESC, created_at DESC`,
        [contestId]
      );

      return result.rows.map((row: ContestAnnouncementRow) => mapContestAnnouncementRowToContestAnnouncement(row));
    } catch (error: any) {
      logger.error('Error fetching contest announcements:', error);
      throw new Error(`Failed to fetch contest announcements: ${error.message}`);
    }
  }

  /**
   * Create announcement
   */
  async create(data: CreateContestAnnouncementData): Promise<ContestAnnouncement> {
    try {
      const row = mapCreateContestAnnouncementDataToRow(data);
      
      const result = await query(
        `INSERT INTO contests.contest_announcements (
          contest_id, announcement_title, announcement_content,
          announcement_type, is_important, is_pinned, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          row.contest_id,
          row.announcement_title,
          row.announcement_content,
          row.announcement_type,
          row.is_important,
          row.is_pinned,
          row.created_by,
        ]
      );

      return mapContestAnnouncementRowToContestAnnouncement(result.rows[0] as ContestAnnouncementRow);
    } catch (error: any) {
      logger.error('Error creating contest announcement:', error);
      throw new Error(`Failed to create contest announcement: ${error.message}`);
    }
  }
}

export const contestAnnouncementRepository = new ContestAnnouncementRepository();



