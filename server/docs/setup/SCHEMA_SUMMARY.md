# Database Schema Summary - Naukari Job Portal

## 📋 Overview

Yeh document batata hai ki `project.md` ke requirements ke basis par kya schema create kiya gaya hai.

---

## ✅ Schema Files

1. **`create-users-schema.sql`** - ✅ Already exists
   - Users authentication aur basic profile

2. **`create-job-seekers-providers-schema.sql`** - ✅ Newly created
   - Job Seekers (Candidates) schema
   - Job Providers (Employers/Recruiters) schema

---

## 🎯 Project.md Requirements → Schema Mapping

### 1. User Types ✅

| User Type | Schema | Table |
|-----------|--------|-------|
| Job Seekers (Candidates) | `seekers` | `seekers_profile` |
| Employers / Recruiters | `providers` | `companies`, `company_employees` |
| Admin (Portal Manager) | `users` | `users_account_info` (role-based) |

---

### 2. Candidate Features ✅

#### ✅ Profile Management
- **Resume upload (PDF/Word)**
  - Schema: `seekers.seekers_profile.resume_url`
  
- **Skills, Education, Experience, Expected Salary**
  - Skills: `seekers.seekers_skills`
  - Education: `seekers.seekers_education`
  - Experience: `seekers.seekers_experience`
  - Expected Salary: `seekers.seekers_profile.expected_salary_min/max`

- **Profile Strength Meter**
  - Schema: `seekers.seekers_profile.profile_strength` (0-100)

#### ✅ Job Search & Filters
- **Keyword + Location + Remote filter**
  - Location: `seekers.seekers_profile.preferred_locations[]`
  - Remote: `seekers.seekers_profile.remote_preference`
  - Keywords: `seekers.seekers_job_alerts.keywords[]`

- **Job Type (Full-time / Part-time / Internship / Freelance)**
  - Schema: `providers.jobs.job_type`
  - Alert: `seekers.seekers_job_alerts.job_types[]`

- **Industry & Salary Range Filter**
  - Industry: `providers.jobs.industry`
  - Salary: `providers.jobs.salary_min/max`
  - Alert: `seekers.seekers_job_alerts.salary_min/max`

#### ✅ Job Application System
- **Apply directly / Apply via LinkedIn**
  - Schema: `seekers.seekers_job_applications.applied_via` (direct, linkedin, referral)

- **Save jobs for later**
  - Schema: `seekers.seekers_saved_jobs`

- **Track Application Status (Applied / Viewed / Shortlisted / Rejected)**
  - Schema: `seekers.seekers_job_applications.application_status`
  - Timestamps: `applied_at`, `viewed_at`, `shortlisted_at`, `rejected_at`

#### ✅ Resume Builder (AI-powered)
- **Smart template + auto skill detection**
  - Schema: `seekers.seekers_resume_builder`
  - Fields: `template_name`, `resume_data` (JSONB), `skills_detected[]`, `keywords_detected[]`

- **Keyword optimization for ATS**
  - Schema: `seekers.seekers_resume_builder.ats_optimized`

#### ✅ Job Alerts & Notifications
- **Email & SMS job alerts**
  - Schema: `seekers.seekers_job_alerts`
  - Fields: `email_notifications`, `sms_notifications`, `frequency`

- **AI suggestions based on profile**
  - Can be implemented using `seekers.seekers_profile` + `seekers.seekers_skills` data

#### ✅ Skill Test / Quiz (Optional)
- **Company-wise or global skill tests**
  - Schema: `seekers.seekers_skill_tests`
  - Fields: `test_type` (global, company_specific), `company_id`

- **Certificate-based ranking**
  - Schema: `seekers.seekers_skill_tests.certificate_url`, `score`

---

### 3. Employer / Recruiter Features ✅

#### ✅ Company Profile
- **Logo, Description, Industry, Team Size**
  - Schema: `providers.companies`
  - Fields: `logo_url`, `description`, `industry`, `team_size_min/max`

- **Verified Badge for Trusted Employers**
  - Schema: `providers.companies.is_verified`, `verified_at`, `verified_by`

#### ✅ Post & Manage Jobs
- **Job Description with salary, role, skills, and location**
  - Schema: `providers.jobs`
  - Fields: `job_description`, `salary_min/max`, `required_skills[]`, `location`

- **Set screening questions**
  - Schema: `providers.job_screening_questions`
  - Fields: `question_text`, `question_type`, `options[]`

- **View applicants & shortlist**
  - Schema: `providers.job_applications`
  - Fields: `application_status`, `internal_rating`, `internal_notes`

#### ✅ Applicant Tracking System (ATS)
- **Dashboard for all candidates**
  - Schema: `providers.job_applications` (with status tracking)

- **Filter by skills / experience**
  - Skills: `providers.jobs.required_skills[]`
  - Experience: `providers.jobs.experience_min_years`, `experience_max_years`

- **Schedule Interviews (Google Meet / Zoom integration)**
  - Schema: `providers.job_interviews`
  - Fields: `meeting_link`, `meeting_password`, `scheduled_at`, `interview_type`

#### ✅ Company Insights
- **Analytics: number of views, applications, conversion rate**
  - Schema: `providers.company_analytics`
  - Fields: `metric_type` (job_view, application, shortlist, conversion), `metric_value`

#### ✅ Subscription Plans
- **Free tier (limited jobs)**
  - Schema: `providers.company_subscriptions.plan_type` = 'free'

- **Premium (featured listings, highlight, verified status)**
  - Schema: `providers.company_subscriptions.plan_type` = 'premium'
  - Jobs: `providers.jobs.is_featured`, `is_highlighted`

---

### 4. Admin Panel ✅

#### ✅ Dashboard
- **Total users, jobs, applications, revenue, active sessions**
  - Users: `users.users_credentials` (count)
  - Jobs: `providers.jobs` (count)
  - Applications: `providers.job_applications` (count)
  - Revenue: `providers.company_subscriptions.amount_paid` (sum)
  - Sessions: `users.users_logging_details` (active sessions)

#### ✅ User Management
- **Block / verify / edit any user**
  - Schema: `users.users_account_info.account_status`
  - Companies: `providers.companies.is_verified`

#### ✅ Job Moderation
- **Approve / reject job posts**
  - Schema: `providers.jobs.admin_status` (pending, approved, rejected)
  - Fields: `admin_reviewed_by`, `admin_reviewed_at`, `rejection_reason`

#### ✅ Subscription & Payments
- **Manage plans (Razorpay / Stripe)**
  - Schema: `providers.company_subscriptions`
  - Fields: `payment_provider` (razorpay, stripe), `payment_id`, `transaction_log` (JSONB)

- **Transaction logs**
  - Schema: `providers.company_subscriptions.transaction_log` (JSONB)

#### ✅ Analytics
- **Reports by month, category, location**
  - Schema: `providers.company_analytics`
  - Fields: `metric_date`, `metric_type`, `metadata` (JSONB)

- **Graphs for engagement trends**
  - Can be generated from `providers.company_analytics` data

---

## 📊 Schema Statistics

### Seekers Schema
- **Tables:** 9
  1. `seekers_profile`
  2. `seekers_skills`
  3. `seekers_education`
  4. `seekers_experience`
  5. `seekers_job_applications`
  6. `seekers_saved_jobs`
  7. `seekers_job_alerts`
  8. `seekers_resume_builder`
  9. `seekers_skill_tests`

### Providers Schema
- **Tables:** 8
  1. `companies`
  2. `company_employees`
  3. `jobs`
  4. `job_screening_questions`
  5. `job_applications`
  6. `job_interviews`
  7. `company_analytics`
  8. `company_subscriptions`

---

## 🔗 Key Relationships

```
users.users_credentials
    ├── seekers.seekers_profile (1:1)
    │   ├── seekers_skills (1:many)
    │   ├── seekers_education (1:many)
    │   ├── seekers_experience (1:many)
    │   ├── seekers_job_applications (1:many)
    │   ├── seekers_saved_jobs (1:many)
    │   ├── seekers_job_alerts (1:many)
    │   ├── seekers_resume_builder (1:1)
    │   └── seekers_skill_tests (1:many)
    │
    └── providers.companies (1:many)
        ├── company_employees (1:many)
        ├── jobs (1:many)
        │   ├── job_screening_questions (1:many)
        │   └── job_applications (1:many)
        │       └── job_interviews (1:many)
        ├── company_analytics (1:many)
        └── company_subscriptions (1:many)
```

---

## ✅ All Requirements Covered

| Feature | Status | Schema Location |
|---------|--------|-----------------|
| Job Seeker Profile | ✅ | `seekers.seekers_profile` |
| Skills Management | ✅ | `seekers.seekers_skills` |
| Education History | ✅ | `seekers.seekers_education` |
| Work Experience | ✅ | `seekers.seekers_experience` |
| Job Applications | ✅ | `seekers.seekers_job_applications` |
| Saved Jobs | ✅ | `seekers.seekers_saved_jobs` |
| Job Alerts | ✅ | `seekers.seekers_job_alerts` |
| Resume Builder | ✅ | `seekers.seekers_resume_builder` |
| Skill Tests | ✅ | `seekers.seekers_skill_tests` |
| Company Profile | ✅ | `providers.companies` |
| Job Posting | ✅ | `providers.jobs` |
| Screening Questions | ✅ | `providers.job_screening_questions` |
| Application Tracking | ✅ | `providers.job_applications` |
| Interview Scheduling | ✅ | `providers.job_interviews` |
| Company Analytics | ✅ | `providers.company_analytics` |
| Subscriptions | ✅ | `providers.company_subscriptions` |

---

## 🚀 Next Steps

1. ✅ **Schema created** - `create-job-seekers-providers-schema.sql`
2. ⏭️ **Run schema** - Execute SQL file in PostgreSQL
3. ⏭️ **Create TypeScript types** - Based on schema
4. ⏭️ **Create repositories** - Data access layer
5. ⏭️ **Create services** - Business logic
6. ⏭️ **Create controllers** - API endpoints
7. ⏭️ **Create frontend components** - React components

---

**Schema complete hai! Ab aap APIs aur frontend bana sakte ho!** 🎉


