# Job Seekers & Job Providers Schema Setup Guide

## Overview
Yeh SQL file **2 schemas** create karta hai job portal ke liye:

1. **`seekers`** - Job Seekers (Candidates) ke liye
2. **`providers`** - Job Providers (Employers/Recruiters) ke liye

## Installation Steps

### Option 1: PostgreSQL Command Line (psql)
```bash
# Database me connect karein
psql -U postgres -d postgres

# SQL file run karein
\i server/scripts/database/create-job-seekers-providers-schema.sql

# Ya directly:
psql -U postgres -d postgres -f server/scripts/database/create-job-seekers-providers-schema.sql
```

### Option 2: pgAdmin
1. pgAdmin open karein
2. Database right-click → Query Tool
3. `server/scripts/database/create-job-seekers-providers-schema.sql` file open karein
4. Execute button click karein

### Option 3: From Application Code
```typescript
import { pool } from '@/config/database';
import fs from 'fs';
import path from 'path';

const setupSchema = async () => {
  const sqlFile = fs.readFileSync(
    path.join(__dirname, '../scripts/database/create-job-seekers-providers-schema.sql'),
    'utf8'
  );
  await pool.query(sqlFile);
};
```

---

## 📋 Schema Structure

### PART 1: SEEKERS SCHEMA (Job Seekers)

#### 1. `seekers.seekers_profile`
Job seeker ka extended profile:
- `user_id` - Foreign key to `users.users_credentials.id`
- `resume_url` - Resume file path (PDF/Word)
- `expected_salary_min/max` - Expected salary range
- `preferred_locations` - Array of preferred locations
- `remote_preference` - no, yes, hybrid
- `profile_strength` - 0-100 score
- `availability_status` - available, not_available, actively_looking

#### 2. `seekers.seekers_skills`
Seeker ke skills:
- `seeker_profile_id` - Foreign key
- `skill_name` - Skill name
- `skill_level` - beginner, intermediate, advanced, expert
- `years_of_experience` - Experience in years
- `is_primary` - Primary skill flag

#### 3. `seekers.seekers_education`
Education history:
- `degree` - Degree name
- `field_of_study` - Field of study
- `institution_name` - Institution name
- `start_date/end_date` - Education period
- `grade_cgpa` - Grades/CGPA

#### 4. `seekers.seekers_experience`
Work experience:
- `job_title` - Job title
- `company_name` - Company name
- `employment_type` - full_time, part_time, contract, internship, freelance
- `start_date/end_date` - Employment period
- `is_current` - Current job flag
- `achievements` - Array of achievements
- `skills_used` - Skills used in this role

#### 5. `seekers.seekers_job_applications`
Job applications tracking:
- `seeker_profile_id` - Foreign key
- `job_id` - Foreign key to `providers.jobs.id`
- `application_status` - applied, viewed, shortlisted, rejected, accepted, withdrawn
- `cover_letter` - Cover letter text
- `applied_via` - direct, linkedin, referral
- `applied_at`, `viewed_at`, `shortlisted_at`, `rejected_at` - Timestamps

#### 6. `seekers.seekers_saved_jobs`
Saved jobs for later:
- `seeker_profile_id` - Foreign key
- `job_id` - Foreign key to `providers.jobs.id`
- `notes` - Personal notes
- `saved_at` - When saved

#### 7. `seekers.seekers_job_alerts`
Job alert preferences:
- `alert_name` - Alert name
- `keywords` - Search keywords array
- `locations` - Preferred locations array
- `job_types` - full_time, part_time, etc.
- `salary_min/max` - Salary range
- `frequency` - daily, weekly, instant
- `email_notifications`, `sms_notifications` - Notification preferences

#### 8. `seekers.seekers_resume_builder`
AI-powered resume builder:
- `template_name` - Resume template
- `resume_data` - Complete resume in JSONB format
- `ats_optimized` - ATS optimization flag
- `keywords_detected` - Auto-detected keywords
- `skills_detected` - Auto-detected skills

#### 9. `seekers.seekers_skill_tests`
Skill tests and certificates:
- `test_name` - Test name
- `test_type` - global, company_specific
- `company_id` - If company-specific
- `score` - Test score
- `certificate_url` - Certificate file path
- `expiry_date` - Certificate expiry

---

### PART 2: PROVIDERS SCHEMA (Job Providers)

#### 1. `providers.companies`
Company profiles:
- `user_id` - Foreign key to `users.users_credentials.id` (owner)
- `company_name` - Company name
- `company_slug` - URL-friendly name
- `logo_url`, `cover_image_url` - Images
- `description` - Company description
- `industry` - Industry type
- `company_size` - startup, small, medium, large, enterprise
- `team_size_min/max` - Team size range
- `is_verified` - Verified badge
- `subscription_plan` - free, premium, enterprise
- `total_jobs_posted`, `total_applications_received` - Counters

#### 2. `providers.company_employees`
Company employees/recruiters:
- `company_id` - Foreign key
- `user_id` - Foreign key to `users.users_credentials.id`
- `role` - owner, admin, recruiter, hr_manager, viewer
- `permissions` - Array of permissions
- `is_active` - Active status

#### 3. `providers.jobs`
Job postings:
- `company_id` - Foreign key
- `posted_by` - Foreign key to user who posted
- `job_title` - Job title
- `job_slug` - URL-friendly title
- `job_description` - Full description
- `job_type` - full_time, part_time, internship, freelance, contract
- `location` - Job location
- `is_remote` - Remote job flag
- `remote_type` - fully_remote, hybrid, on_site
- `salary_min/max` - Salary range
- `required_skills`, `preferred_skills` - Skills arrays
- `experience_min_years`, `experience_max_years` - Experience range
- `job_status` - draft, active, paused, closed, expired, rejected
- `admin_status` - pending, approved, rejected (for moderation)
- `is_featured`, `is_highlighted` - Premium features
- `total_views`, `total_applications`, `total_shortlisted` - Counters

#### 4. `providers.job_screening_questions`
Screening questions for jobs:
- `job_id` - Foreign key
- `question_text` - Question text
- `question_type` - text, multiple_choice, yes_no, file_upload
- `options` - Array of options (for multiple choice)
- `is_required` - Required flag
- `display_order` - Display order

#### 5. `providers.job_applications`
Applications received for jobs:
- `job_id` - Foreign key
- `seeker_profile_id` - Foreign key to `seekers.seekers_profile.id`
- `application_status` - applied, viewed, shortlisted, rejected, accepted, interview_scheduled, etc.
- `screening_answers` - Answers in JSONB format
- `resume_url` - Resume file
- `cover_letter` - Cover letter
- `internal_rating` - 1-5 rating
- `internal_notes` - Internal notes
- `reviewed_by` - User who reviewed
- Various timestamps (applied_at, viewed_at, etc.)

#### 6. `providers.job_interviews`
Interview scheduling:
- `application_id` - Foreign key to `providers.job_applications.id`
- `interview_type` - video, phone, in_person, online_test
- `interview_round` - Round number
- `scheduled_at` - Interview time
- `duration_minutes` - Duration
- `meeting_link` - Google Meet / Zoom link
- `meeting_password` - Meeting password
- `interviewer_ids` - Array of interviewer user IDs
- `interview_status` - scheduled, completed, cancelled, rescheduled, no_show
- `feedback`, `rating`, `notes` - Interview feedback

#### 7. `providers.company_analytics`
Company analytics:
- `company_id` - Foreign key
- `job_id` - Foreign key (NULL for company-level)
- `metric_date` - Date of metric
- `metric_type` - job_view, application, shortlist, conversion, click, share
- `metric_value` - Metric value
- `metadata` - Additional data in JSONB

#### 8. `providers.company_subscriptions`
Subscription plans and payments:
- `company_id` - Foreign key
- `plan_type` - free, premium, enterprise
- `payment_provider` - razorpay, stripe, manual
- `payment_id` - Payment ID from provider
- `amount_paid` - Amount
- `subscription_start_date`, `subscription_end_date` - Subscription period
- `is_active` - Active status
- `auto_renew` - Auto-renewal flag
- `features` - Features in JSONB
- `transaction_log` - Payment details in JSONB

---

## 🔗 Relationships

### Users → Seekers
- `users.users_credentials.id` → `seekers.seekers_profile.user_id` (1:1)

### Users → Providers
- `users.users_credentials.id` → `providers.companies.user_id` (1:many - one user can own multiple companies)
- `users.users_credentials.id` → `providers.company_employees.user_id` (many:many - users can work for multiple companies)

### Seekers → Providers
- `seekers.seekers_profile.id` → `providers.job_applications.seeker_profile_id` (many:many - seekers apply to many jobs)
- `seekers.seekers_job_applications.job_id` → `providers.jobs.id` (links seekers to jobs)

### Providers Internal
- `providers.companies.id` → `providers.jobs.company_id` (1:many)
- `providers.jobs.id` → `providers.job_applications.job_id` (1:many)
- `providers.job_applications.id` → `providers.job_interviews.application_id` (1:many)

---

## 📊 Indexes

Schema me performance ke liye indexes automatically create ho jate hain:
- Foreign key indexes
- Status field indexes
- Search field indexes (skills, locations)
- Date indexes for analytics

---

## ✅ Verification

Schema create hone ke baad verify karein:

```sql
-- Check if schemas exist
SELECT schema_name 
FROM information_schema.schemata 
WHERE schema_name IN ('seekers', 'providers');

-- Check seekers tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'seekers';

-- Check providers tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'providers';

-- Count tables (should be 9 in seekers, 8 in providers)
SELECT 
    'seekers' as schema_name, 
    COUNT(*) as table_count 
FROM information_schema.tables 
WHERE table_schema = 'seekers'
UNION ALL
SELECT 
    'providers' as schema_name, 
    COUNT(*) as table_count 
FROM information_schema.tables 
WHERE table_schema = 'providers';
```

---

## 🚀 Next Steps

1. **Run the schema file** (instructions above)
2. **Verify tables created** (verification queries above)
3. **Start using in application:**
   - Create TypeScript types/interfaces
   - Create repositories for data access
   - Create services for business logic
   - Create controllers for API endpoints

---

## 📝 Notes

- **Users schema must exist first** - This schema depends on `users.users_credentials` table
- **Cascade deletes** - Most relationships use CASCADE, so deleting a user will delete related seeker/provider data
- **Unique constraints** - Prevents duplicate applications, saved jobs, etc.
- **Array fields** - PostgreSQL arrays used for skills, locations, etc. (better performance than junction tables)
- **JSONB fields** - Used for flexible data like resume_data, screening_answers, metadata

---

**Schema ready hai! Ab aap isko use kar sakte ho!** 🎉


