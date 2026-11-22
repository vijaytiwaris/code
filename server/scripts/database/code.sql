-- ============================================================================
-- PostgreSQL Schema: users
-- Description: User management schema with core and extended tables:
-- 
-- Core Tables:
--   1. users_credentials - Username and password storage
--   2. users_account_info - Account creation information
--   3. users_logging_details - User login and activity logging
--   4. user_tokens - Email verification and password reset tokens
--   5. refresh_tokens - Active refresh tokens for session management
--   6. users - Consolidated user information table (all user data with FK to users_account_info)
--
-- Extended Tables:
--   6. user_preferences - User preferences (theme, language, editor settings)
--   7. user_subscriptions - Subscription tracking (free, premium, expiry, auto-renewal)
--   8. user_friends - User friendships
--   9. user_teams - Teams/study groups
--   10. user_team_members - Team membership
--   11. user_gamification - Gamification data (points, levels, streaks)
--   12. user_badges - User achievements/badges
--   13. user_learning_goals - Learning goals & targets
--   14. user_notification_preferences - Detailed notification preferences
--   15. user_devices - Device tracking & management
--   16. user_account_lockout_history - Account lockout history with progressive delays
--   17. user_suspicious_activities - Suspicious activity alerts
-- ============================================================================

-- Create the 'users' schema
CREATE SCHEMA IF NOT EXISTS users;

-- Set search path to use users schema
SET search_path TO users, public;

-- ============================================================================
-- Table 1: users_credentials
-- Purpose: Store username and password for authentication
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.users_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_password_temporary BOOLEAN DEFAULT false,
    password_expires_at TIMESTAMP,
    failed_login_attempts INTEGER DEFAULT 0,
    account_locked_until TIMESTAMP,
    last_password_reset_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_username_length CHECK (LENGTH(username) >= 3 AND LENGTH(username) <= 100),
    CONSTRAINT chk_email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT chk_failed_attempts CHECK (failed_login_attempts >= 0)
);

-- ============================================================================
-- Table 2: users_account_info
-- Purpose: Store account creation and profile information
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.users_account_info (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- References users_credentials.id
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(150),
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(20),
    country VARCHAR(100),
    city VARCHAR(100),
    address TEXT,
    profile_image_url VARCHAR(500),
    bio TEXT,
    website_url VARCHAR(500),
    account_type VARCHAR(50) DEFAULT 'student', -- student, admin, personal, business, enterprise
    account_status VARCHAR(50) DEFAULT 'active', -- active, suspended, deleted
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false,
    account_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    account_activated_at TIMESTAMP,
    account_deactivated_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_user_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_account_status CHECK (account_status IN ('active', 'suspended', 'deleted', 'pending')),
    CONSTRAINT chk_account_type CHECK (account_type IN ('student', 'admin', 'personal', 'business', 'enterprise')),
    CONSTRAINT chk_first_name CHECK (LENGTH(first_name) >= 1 AND LENGTH(first_name) <= 100),
    CONSTRAINT chk_last_name CHECK (LENGTH(last_name) >= 1 AND LENGTH(last_name) <= 100)
);

-- ============================================================================
-- Table 3: users_logging_details
-- Purpose: Store user login sessions and activity logs
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.users_logging_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- References users_credentials.id
    login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    logout_at TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(50), -- desktop, mobile, tablet
    browser VARCHAR(100),
    operating_system VARCHAR(100),
    location_country VARCHAR(100),
    location_city VARCHAR(100),
    session_token VARCHAR(500),
    refresh_token VARCHAR(500),
    login_status VARCHAR(20) DEFAULT 'success', -- success, failed, blocked
    failure_reason TEXT,
    login_method VARCHAR(50) DEFAULT 'password', -- password, oauth, magic_link, etc.
    duration_minutes INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_user_credentials_logging FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_login_status CHECK (login_status IN ('success', 'failed', 'blocked', 'expired')),
    CONSTRAINT chk_login_method CHECK (login_method IN ('password', 'oauth', 'magic_link', 'biometric', '2fa', 'sso')),
    CONSTRAINT chk_device_type CHECK (device_type IN ('desktop', 'mobile', 'tablet', 'unknown'))
);

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

-- Indexes for users_credentials
CREATE INDEX IF NOT EXISTS idx_credentials_username ON users.users_credentials(username);
CREATE INDEX IF NOT EXISTS idx_credentials_email ON users.users_credentials(email);
CREATE INDEX IF NOT EXISTS idx_credentials_account_locked ON users.users_credentials(account_locked_until) WHERE account_locked_until IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_credentials_created_at ON users.users_credentials(created_at DESC);

-- Indexes for users_account_info
CREATE INDEX IF NOT EXISTS idx_account_info_user_id ON users.users_account_info(user_id);
CREATE INDEX IF NOT EXISTS idx_account_info_account_status ON users.users_account_info(account_status);
CREATE INDEX IF NOT EXISTS idx_account_info_email_verified ON users.users_account_info(email_verified) WHERE email_verified = true;
CREATE INDEX IF NOT EXISTS idx_account_info_account_type ON users.users_account_info(account_type);
CREATE INDEX IF NOT EXISTS idx_account_info_created_at ON users.users_account_info(account_created_at DESC);

-- Indexes for users_logging_details
CREATE INDEX IF NOT EXISTS idx_logging_user_id ON users.users_logging_details(user_id);
CREATE INDEX IF NOT EXISTS idx_logging_login_at ON users.users_logging_details(login_at DESC);
CREATE INDEX IF NOT EXISTS idx_logging_ip_address ON users.users_logging_details(ip_address);
CREATE INDEX IF NOT EXISTS idx_logging_login_status ON users.users_logging_details(login_status);
CREATE INDEX IF NOT EXISTS idx_logging_session_token ON users.users_logging_details(session_token) WHERE session_token IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_logging_user_login ON users.users_logging_details(user_id, login_at DESC);

-- ============================================================================
-- Functions and Triggers
-- ============================================================================

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION users.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for users_credentials
DROP TRIGGER IF EXISTS update_credentials_updated_at ON users.users_credentials;
CREATE TRIGGER update_credentials_updated_at
    BEFORE UPDATE ON users.users_credentials
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for users_account_info
DROP TRIGGER IF EXISTS update_account_info_updated_at ON users.users_account_info;
CREATE TRIGGER update_account_info_updated_at
    BEFORE UPDATE ON users.users_account_info
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Function to calculate session duration when logout occurs
CREATE OR REPLACE FUNCTION users.calculate_session_duration()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.logout_at IS NOT NULL AND OLD.logout_at IS NULL THEN
        NEW.duration_minutes = EXTRACT(EPOCH FROM (NEW.logout_at - NEW.login_at)) / 60;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to calculate session duration
DROP TRIGGER IF EXISTS calculate_duration_on_logout ON users.users_logging_details;
CREATE TRIGGER calculate_duration_on_logout
    BEFORE UPDATE ON users.users_logging_details
    FOR EACH ROW
    EXECUTE FUNCTION users.calculate_session_duration();

-- ============================================================================
-- Grant Permissions
-- ============================================================================

-- Grant permissions to postgres user (adjust based on your database user)
GRANT ALL PRIVILEGES ON SCHEMA users TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA users TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA users TO postgres;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES IN SCHEMA users GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES IN SCHEMA users GRANT ALL ON SEQUENCES TO postgres;

-- ============================================================================
-- Comments for Documentation
-- ============================================================================

COMMENT ON SCHEMA users IS 'User management schema containing credentials, account info, and logging details';

COMMENT ON TABLE users.users_credentials IS 'Stores user authentication credentials (username, password, email)';
COMMENT ON TABLE users.users_account_info IS 'Stores user account creation information and profile details';
COMMENT ON TABLE users.users_logging_details IS 'Stores user login sessions and activity logging';

COMMENT ON COLUMN users.users_credentials.password_hash IS 'Bcrypt hashed password - never store plain text';
COMMENT ON COLUMN users.users_credentials.failed_login_attempts IS 'Counter for failed login attempts - used for account locking';
COMMENT ON COLUMN users.users_credentials.account_locked_until IS 'Timestamp until which account is locked after multiple failed attempts';

COMMENT ON COLUMN users.users_account_info.user_id IS 'Foreign key reference to users_credentials.id';
COMMENT ON COLUMN users.users_account_info.account_status IS 'Current status: active, suspended, deleted, pending';

COMMENT ON COLUMN users.users_logging_details.user_id IS 'Foreign key reference to users_credentials.id';
COMMENT ON COLUMN users.users_logging_details.login_status IS 'Login attempt result: success, failed, blocked, expired';
COMMENT ON COLUMN users.users_logging_details.duration_minutes IS 'Session duration calculated automatically on logout';

-- ============================================================================
-- Sample Queries (for reference)
-- ============================================================================

-- ============================================================================
-- End of Schema Creation Script
-- ============================================================================



-- ============================================================================
-- Add Email Verification and Password Reset Tokens Table
-- 
-- NOTE: This file is included in master-database-setup.sql
-- If you run master-database-setup.sql, you don't need to run this file separately
-- 
-- Run this ONLY if you want to add tokens table to existing schema
-- ============================================================================

-- Table for storing verification and reset tokens
CREATE TABLE IF NOT EXISTS users.user_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token VARCHAR(500) NOT NULL,
    token_type VARCHAR(50) NOT NULL, -- 'email_verification', 'password_reset', 'refresh_token'
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT false,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_user_tokens_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_token_type CHECK (token_type IN ('email_verification', 'password_reset', 'refresh_token'))
);

-- Indexes for user_tokens table
CREATE INDEX IF NOT EXISTS idx_tokens_token ON users.user_tokens(token);
CREATE INDEX IF NOT EXISTS idx_tokens_user_id ON users.user_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_tokens_type ON users.user_tokens(token_type);
CREATE INDEX IF NOT EXISTS idx_tokens_expires_at ON users.user_tokens(expires_at);

-- Table for active refresh tokens (for token blacklisting)
CREATE TABLE IF NOT EXISTS users.refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token VARCHAR(500) UNIQUE NOT NULL,
    device_info TEXT,
    ip_address INET,
    expires_at TIMESTAMP NOT NULL,
    is_revoked BOOLEAN DEFAULT false,
    revoked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_refresh_tokens_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- Indexes for refresh tokens
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON users.refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON users.refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON users.refresh_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_is_revoked ON users.refresh_tokens(is_revoked);

-- Grant permissions
GRANT ALL PRIVILEGES ON users.user_tokens TO postgres;
GRANT ALL PRIVILEGES ON users.refresh_tokens TO postgres;

COMMENT ON TABLE users.user_tokens IS 'Stores email verification and password reset tokens';
COMMENT ON TABLE users.refresh_tokens IS 'Stores active refresh tokens for session management and blacklisting';

-- ============================================================================
-- Additional User Management Tables
-- ============================================================================

-- ============================================================================
-- Table: user_preferences
-- Purpose: Store user preferences (theme, language, editor settings)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE, -- One preference record per user
    theme VARCHAR(50) DEFAULT 'light', -- light, dark, auto
    language_preference VARCHAR(10) DEFAULT 'en', -- en, hi, es, etc.
    editor_font_size INTEGER DEFAULT 14,
    editor_theme VARCHAR(50) DEFAULT 'default',
    editor_tab_size INTEGER DEFAULT 4,
    editor_word_wrap BOOLEAN DEFAULT true,
    editor_line_numbers BOOLEAN DEFAULT true,
    editor_auto_complete BOOLEAN DEFAULT true,
    editor_auto_save BOOLEAN DEFAULT true,
    editor_auto_save_interval INTEGER DEFAULT 30, -- seconds
    timezone VARCHAR(100) DEFAULT 'UTC',
    date_format VARCHAR(50) DEFAULT 'YYYY-MM-DD',
    time_format VARCHAR(50) DEFAULT '24h', -- 24h, 12h
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_preferences_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_theme CHECK (theme IN ('light', 'dark', 'auto')),
    CONSTRAINT chk_editor_font_size CHECK (editor_font_size >= 10 AND editor_font_size <= 24),
    CONSTRAINT chk_editor_tab_size CHECK (editor_tab_size >= 2 AND editor_tab_size <= 8),
    CONSTRAINT chk_auto_save_interval CHECK (editor_auto_save_interval >= 10 AND editor_auto_save_interval <= 300),
    CONSTRAINT chk_time_format CHECK (time_format IN ('24h', '12h'))
);

-- ============================================================================
-- Table: user_subscriptions
-- Purpose: Store subscription tracking (free, premium, expiry, auto-renewal)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    subscription_type VARCHAR(50) DEFAULT 'free', -- free, premium, enterprise
    subscription_status VARCHAR(50) DEFAULT 'active', -- active, expired, cancelled, suspended
    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_date TIMESTAMP,
    expiry_date TIMESTAMP,
    auto_renewal BOOLEAN DEFAULT false,
    payment_method VARCHAR(50), -- credit_card, debit_card, upi, wallet
    payment_gateway VARCHAR(50), -- stripe, razorpay, paypal
    transaction_id VARCHAR(255),
    amount_paid DECIMAL(10, 2),
    currency VARCHAR(10) DEFAULT 'USD',
    billing_cycle VARCHAR(20), -- monthly, quarterly, yearly
    next_billing_date TIMESTAMP,
    cancelled_at TIMESTAMP,
    cancellation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_subscriptions_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_subscription_type CHECK (subscription_type IN ('free', 'premium', 'enterprise')),
    CONSTRAINT chk_subscription_status CHECK (subscription_status IN ('active', 'expired', 'cancelled', 'suspended', 'pending')),
    CONSTRAINT chk_billing_cycle CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly', 'lifetime')),
    CONSTRAINT chk_amount_paid CHECK (amount_paid >= 0)
);

-- ============================================================================
-- Table: user_friends
-- Purpose: Store user friendships (friends list)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_friends (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- The user who added the friend
    friend_id UUID NOT NULL, -- The friend being added
    status VARCHAR(50) DEFAULT 'pending', -- pending, accepted, blocked
    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    accepted_at TIMESTAMP,
    blocked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_friends_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_friends_friend FOREIGN KEY (friend_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_friends_status CHECK (status IN ('pending', 'accepted', 'blocked', 'rejected')),
    CONSTRAINT chk_friends_not_self CHECK (user_id != friend_id),
    CONSTRAINT uq_user_friend UNIQUE (user_id, friend_id)
);

-- ============================================================================
-- Table: user_teams
-- Purpose: Store teams/study groups
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_teams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_name VARCHAR(200) NOT NULL,
    team_description TEXT,
    team_type VARCHAR(50) DEFAULT 'study_group', -- study_group, competition_team, project_team
    created_by UUID NOT NULL, -- Team creator
    is_public BOOLEAN DEFAULT false,
    max_members INTEGER DEFAULT 10,
    current_members INTEGER DEFAULT 1,
    team_code VARCHAR(50) UNIQUE, -- Invite code
    status VARCHAR(50) DEFAULT 'active', -- active, archived, deleted
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_teams_creator FOREIGN KEY (created_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_team_type CHECK (team_type IN ('study_group', 'competition_team', 'project_team')),
    CONSTRAINT chk_team_status CHECK (status IN ('active', 'archived', 'deleted')),
    CONSTRAINT chk_max_members CHECK (max_members >= 2 AND max_members <= 100),
    CONSTRAINT chk_current_members CHECK (current_members >= 0 AND current_members <= max_members)
);

-- ============================================================================
-- Table: user_team_members
-- Purpose: Store team membership
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_id UUID NOT NULL,
    user_id UUID NOT NULL,
    role VARCHAR(50) DEFAULT 'member', -- owner, admin, member
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP,
    status VARCHAR(50) DEFAULT 'active', -- active, left, removed
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_team_members_team FOREIGN KEY (team_id) 
        REFERENCES users.user_teams(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_team_members_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_team_role CHECK (role IN ('owner', 'admin', 'member')),
    CONSTRAINT chk_team_member_status CHECK (status IN ('active', 'left', 'removed')),
    CONSTRAINT uq_team_user UNIQUE (team_id, user_id)
);

-- ============================================================================
-- Table: user_gamification
-- Purpose: Store gamification data (points, level, badges, streak)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_gamification (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE, -- One gamification record per user
    total_points INTEGER DEFAULT 0,
    current_level INTEGER DEFAULT 1,
    level_name VARCHAR(50) DEFAULT 'Bronze', -- Bronze, Silver, Gold, Platinum, Diamond
    experience_points INTEGER DEFAULT 0,
    experience_points_to_next_level INTEGER DEFAULT 100,
    current_streak INTEGER DEFAULT 0, -- Daily practice streak
    longest_streak INTEGER DEFAULT 0,
    last_practice_date DATE,
    problems_solved INTEGER DEFAULT 0,
    contests_participated INTEGER DEFAULT 0,
    contests_won INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_gamification_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_total_points CHECK (total_points >= 0),
    CONSTRAINT chk_current_level CHECK (current_level >= 1),
    CONSTRAINT chk_experience_points CHECK (experience_points >= 0),
    CONSTRAINT chk_streak CHECK (current_streak >= 0 AND longest_streak >= 0),
    CONSTRAINT chk_problems_solved CHECK (problems_solved >= 0),
    CONSTRAINT chk_contests CHECK (contests_participated >= 0 AND contests_won >= 0),
    CONSTRAINT chk_level_name CHECK (level_name IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master'))
);

-- ============================================================================
-- Table: user_badges
-- Purpose: Store user achievements/badges
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    badge_name VARCHAR(100) NOT NULL,
    badge_type VARCHAR(50), -- problem_solving, contest, streak, social, special
    badge_description TEXT,
    badge_icon_url VARCHAR(500),
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_badges_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_badge_type CHECK (badge_type IN ('problem_solving', 'contest', 'streak', 'social', 'special', 'milestone'))
);

-- ============================================================================
-- Table: user_learning_goals
-- Purpose: Store learning goals & targets
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_learning_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    goal_title VARCHAR(200) NOT NULL,
    goal_description TEXT,
    goal_type VARCHAR(50), -- daily, weekly, monthly, custom
    target_value INTEGER NOT NULL, -- e.g., 5 problems per day
    current_value INTEGER DEFAULT 0,
    unit VARCHAR(50), -- problems, hours, contests, topics
    start_date DATE DEFAULT CURRENT_DATE,
    end_date DATE,
    status VARCHAR(50) DEFAULT 'active', -- active, completed, paused, cancelled
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_goals_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_goal_type CHECK (goal_type IN ('daily', 'weekly', 'monthly', 'custom')),
    CONSTRAINT chk_goal_status CHECK (status IN ('active', 'completed', 'paused', 'cancelled')),
    CONSTRAINT chk_target_value CHECK (target_value > 0),
    CONSTRAINT chk_current_value CHECK (current_value >= 0),
    CONSTRAINT chk_end_date CHECK (end_date IS NULL OR end_date >= start_date)
);

-- ============================================================================
-- Table: user_notification_preferences
-- Purpose: Store detailed notification preferences
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE, -- One preference record per user
    email_notifications BOOLEAN DEFAULT true,
    push_notifications BOOLEAN DEFAULT true,
    in_app_notifications BOOLEAN DEFAULT true,
    sms_notifications BOOLEAN DEFAULT false,
    -- Specific notification types
    notify_contest_reminder BOOLEAN DEFAULT true,
    notify_contest_results BOOLEAN DEFAULT true,
    notify_new_problem BOOLEAN DEFAULT false,
    notify_discussion_reply BOOLEAN DEFAULT true,
    notify_friend_activity BOOLEAN DEFAULT true,
    notify_achievement BOOLEAN DEFAULT true,
    notify_streak_reminder BOOLEAN DEFAULT true,
    notify_goal_progress BOOLEAN DEFAULT true,
    notify_subscription_expiry BOOLEAN DEFAULT true,
    notify_weekly_summary BOOLEAN DEFAULT true,
    quiet_hours_start TIME, -- e.g., '22:00:00'
    quiet_hours_end TIME, -- e.g., '08:00:00'
    notification_frequency VARCHAR(50) DEFAULT 'real_time', -- real_time, hourly, daily, weekly
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_notification_prefs_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_notification_frequency CHECK (notification_frequency IN ('real_time', 'hourly', 'daily', 'weekly', 'never'))
);

-- ============================================================================
-- Table: user_devices
-- Purpose: Store device tracking & management (separate from logging)
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    device_name VARCHAR(200), -- User-friendly device name
    device_type VARCHAR(50), -- desktop, mobile, tablet
    device_model VARCHAR(200),
    operating_system VARCHAR(100),
    browser VARCHAR(100),
    ip_address INET,
    user_agent TEXT,
    is_trusted BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_devices_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_device_type CHECK (device_type IN ('desktop', 'mobile', 'tablet', 'unknown'))
);

-- ============================================================================
-- Table: user_account_lockout_history
-- Purpose: Store account lockout history with progressive delays
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_account_lockout_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    lockout_reason VARCHAR(100), -- failed_login_attempts, suspicious_activity, admin_action
    lockout_started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    lockout_ends_at TIMESTAMP NOT NULL,
    lockout_duration_minutes INTEGER, -- Calculated duration
    failed_attempts_count INTEGER, -- Number of failed attempts that triggered lockout
    ip_address INET,
    is_active BOOLEAN DEFAULT true, -- true if currently locked
    unlocked_at TIMESTAMP,
    unlocked_by VARCHAR(50), -- system, admin, user
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_lockout_history_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_lockout_reason CHECK (lockout_reason IN ('failed_login_attempts', 'suspicious_activity', 'admin_action', 'security_breach')),
    CONSTRAINT chk_unlocked_by CHECK (unlocked_by IN ('system', 'admin', 'user', NULL)),
    CONSTRAINT chk_failed_attempts CHECK (failed_attempts_count >= 0)
);

-- ============================================================================
-- Table: user_suspicious_activities
-- Purpose: Store suspicious activity alerts
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.user_suspicious_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    activity_type VARCHAR(100) NOT NULL, -- multiple_failed_logins, new_location, new_device, rapid_requests
    activity_description TEXT,
    severity VARCHAR(50) DEFAULT 'medium', -- low, medium, high, critical
    ip_address INET,
    location_country VARCHAR(100),
    location_city VARCHAR(100),
    device_info TEXT,
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_resolved BOOLEAN DEFAULT false,
    resolved_at TIMESTAMP,
    resolution_action VARCHAR(100), -- account_locked, email_sent, no_action, password_reset_required
    admin_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_suspicious_activities_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_activity_type CHECK (activity_type IN ('multiple_failed_logins', 'new_location', 'new_device', 'rapid_requests', 'unusual_pattern', 'account_breach_attempt')),
    CONSTRAINT chk_severity CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    CONSTRAINT chk_resolution_action CHECK (resolution_action IN ('account_locked', 'email_sent', 'no_action', 'password_reset_required', '2fa_required', NULL))
);

-- ============================================================================
-- Indexes for Additional Tables
-- ============================================================================

-- Indexes for user_preferences
CREATE INDEX IF NOT EXISTS idx_preferences_user_id ON users.user_preferences(user_id);

-- Indexes for user_subscriptions
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON users.user_subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON users.user_subscriptions(subscription_status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_type ON users.user_subscriptions(subscription_type);
CREATE INDEX IF NOT EXISTS idx_subscriptions_expiry ON users.user_subscriptions(expiry_date) WHERE expiry_date IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_subscriptions_active ON users.user_subscriptions(user_id, subscription_status) WHERE subscription_status = 'active';

-- Indexes for user_friends
CREATE INDEX IF NOT EXISTS idx_friends_user_id ON users.user_friends(user_id);
CREATE INDEX IF NOT EXISTS idx_friends_friend_id ON users.user_friends(friend_id);
CREATE INDEX IF NOT EXISTS idx_friends_status ON users.user_friends(status);
CREATE INDEX IF NOT EXISTS idx_friends_user_status ON users.user_friends(user_id, status);

-- Indexes for user_teams
CREATE INDEX IF NOT EXISTS idx_teams_created_by ON users.user_teams(created_by);
CREATE INDEX IF NOT EXISTS idx_teams_status ON users.user_teams(status);
CREATE INDEX IF NOT EXISTS idx_teams_code ON users.user_teams(team_code) WHERE team_code IS NOT NULL;

-- Indexes for user_team_members
CREATE INDEX IF NOT EXISTS idx_team_members_team_id ON users.user_team_members(team_id);
CREATE INDEX IF NOT EXISTS idx_team_members_user_id ON users.user_team_members(user_id);
CREATE INDEX IF NOT EXISTS idx_team_members_status ON users.user_team_members(status);

-- Indexes for user_gamification
CREATE INDEX IF NOT EXISTS idx_gamification_user_id ON users.user_gamification(user_id);
CREATE INDEX IF NOT EXISTS idx_gamification_level ON users.user_gamification(current_level);
CREATE INDEX IF NOT EXISTS idx_gamification_points ON users.user_gamification(total_points DESC);

-- Indexes for user_badges
CREATE INDEX IF NOT EXISTS idx_badges_user_id ON users.user_badges(user_id);
CREATE INDEX IF NOT EXISTS idx_badges_type ON users.user_badges(badge_type);
CREATE INDEX IF NOT EXISTS idx_badges_earned ON users.user_badges(earned_at DESC);

-- Indexes for user_learning_goals
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON users.user_learning_goals(user_id);
CREATE INDEX IF NOT EXISTS idx_goals_status ON users.user_learning_goals(status);
CREATE INDEX IF NOT EXISTS idx_goals_type ON users.user_learning_goals(goal_type);
CREATE INDEX IF NOT EXISTS idx_goals_active ON users.user_learning_goals(user_id, status) WHERE status = 'active';

-- Indexes for user_notification_preferences
CREATE INDEX IF NOT EXISTS idx_notification_prefs_user_id ON users.user_notification_preferences(user_id);

-- Indexes for user_devices
CREATE INDEX IF NOT EXISTS idx_devices_user_id ON users.user_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_devices_active ON users.user_devices(user_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_devices_last_used ON users.user_devices(last_used_at DESC);

-- Indexes for user_account_lockout_history
CREATE INDEX IF NOT EXISTS idx_lockout_history_user_id ON users.user_account_lockout_history(user_id);
CREATE INDEX IF NOT EXISTS idx_lockout_history_active ON users.user_account_lockout_history(user_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_lockout_history_ends_at ON users.user_account_lockout_history(lockout_ends_at);

-- Indexes for user_suspicious_activities
CREATE INDEX IF NOT EXISTS idx_suspicious_activities_user_id ON users.user_suspicious_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_suspicious_activities_resolved ON users.user_suspicious_activities(is_resolved);
CREATE INDEX IF NOT EXISTS idx_suspicious_activities_severity ON users.user_suspicious_activities(severity);
CREATE INDEX IF NOT EXISTS idx_suspicious_activities_detected ON users.user_suspicious_activities(detected_at DESC);

-- ============================================================================
-- Triggers for Additional Tables
-- ============================================================================

-- Trigger for user_preferences updated_at
DROP TRIGGER IF EXISTS update_preferences_updated_at ON users.user_preferences;
CREATE TRIGGER update_preferences_updated_at
    BEFORE UPDATE ON users.user_preferences
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_subscriptions updated_at
DROP TRIGGER IF EXISTS update_subscriptions_updated_at ON users.user_subscriptions;
CREATE TRIGGER update_subscriptions_updated_at
    BEFORE UPDATE ON users.user_subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_friends updated_at
DROP TRIGGER IF EXISTS update_friends_updated_at ON users.user_friends;
CREATE TRIGGER update_friends_updated_at
    BEFORE UPDATE ON users.user_friends
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_teams updated_at
DROP TRIGGER IF EXISTS update_teams_updated_at ON users.user_teams;
CREATE TRIGGER update_teams_updated_at
    BEFORE UPDATE ON users.user_teams
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_gamification updated_at
DROP TRIGGER IF EXISTS update_gamification_updated_at ON users.user_gamification;
CREATE TRIGGER update_gamification_updated_at
    BEFORE UPDATE ON users.user_gamification
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_learning_goals updated_at
DROP TRIGGER IF EXISTS update_goals_updated_at ON users.user_learning_goals;
CREATE TRIGGER update_goals_updated_at
    BEFORE UPDATE ON users.user_learning_goals
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_notification_preferences updated_at
DROP TRIGGER IF EXISTS update_notification_prefs_updated_at ON users.user_notification_preferences;
CREATE TRIGGER update_notification_prefs_updated_at
    BEFORE UPDATE ON users.user_notification_preferences
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_devices updated_at
DROP TRIGGER IF EXISTS update_devices_updated_at ON users.user_devices;
CREATE TRIGGER update_devices_updated_at
    BEFORE UPDATE ON users.user_devices
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger to update current_members count in user_teams
CREATE OR REPLACE FUNCTION users.update_team_member_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.status = 'active' THEN
        UPDATE users.user_teams 
        SET current_members = current_members + 1 
        WHERE id = NEW.team_id;
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status = 'active' AND NEW.status != 'active' THEN
            UPDATE users.user_teams 
            SET current_members = current_members - 1 
            WHERE id = NEW.team_id;
        ELSIF OLD.status != 'active' AND NEW.status = 'active' THEN
            UPDATE users.user_teams 
            SET current_members = current_members + 1 
            WHERE id = NEW.team_id;
        END IF;
    ELSIF TG_OP = 'DELETE' AND OLD.status = 'active' THEN
        UPDATE users.user_teams 
        SET current_members = current_members - 1 
        WHERE id = OLD.team_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_team_member_count_trigger ON users.user_team_members;
CREATE TRIGGER update_team_member_count_trigger
    AFTER INSERT OR UPDATE OR DELETE ON users.user_team_members
    FOR EACH ROW
    EXECUTE FUNCTION users.update_team_member_count();

-- ============================================================================
-- Grant Permissions for Additional Tables
-- ============================================================================

GRANT ALL PRIVILEGES ON users.user_preferences TO postgres;
GRANT ALL PRIVILEGES ON users.user_subscriptions TO postgres;
GRANT ALL PRIVILEGES ON users.user_friends TO postgres;
GRANT ALL PRIVILEGES ON users.user_teams TO postgres;
GRANT ALL PRIVILEGES ON users.user_team_members TO postgres;
GRANT ALL PRIVILEGES ON users.user_gamification TO postgres;
GRANT ALL PRIVILEGES ON users.user_badges TO postgres;
GRANT ALL PRIVILEGES ON users.user_learning_goals TO postgres;
GRANT ALL PRIVILEGES ON users.user_notification_preferences TO postgres;
GRANT ALL PRIVILEGES ON users.user_devices TO postgres;
GRANT ALL PRIVILEGES ON users.user_account_lockout_history TO postgres;
GRANT ALL PRIVILEGES ON users.user_suspicious_activities TO postgres;

-- ============================================================================
-- Comments for Additional Tables
-- ============================================================================

COMMENT ON TABLE users.user_preferences IS 'Stores user preferences for theme, language, editor settings, and timezone';
COMMENT ON TABLE users.user_subscriptions IS 'Stores subscription tracking including type, status, expiry, and payment details';
COMMENT ON TABLE users.user_friends IS 'Stores user friendships with status tracking';
COMMENT ON TABLE users.user_teams IS 'Stores teams/study groups with membership limits';
COMMENT ON TABLE users.user_team_members IS 'Stores team membership with roles';
COMMENT ON TABLE users.user_gamification IS 'Stores gamification data including points, levels, badges, and streaks';
COMMENT ON TABLE users.user_badges IS 'Stores user achievements and badges earned';
COMMENT ON TABLE users.user_learning_goals IS 'Stores learning goals and targets for users';
COMMENT ON TABLE users.user_notification_preferences IS 'Stores detailed notification preferences for users';
COMMENT ON TABLE users.user_devices IS 'Stores device tracking and management information';
COMMENT ON TABLE users.user_account_lockout_history IS 'Stores account lockout history with progressive delays';
COMMENT ON TABLE users.user_suspicious_activities IS 'Stores suspicious activity alerts and security events';

-- ============================================================================
-- Table: users
-- Purpose: Consolidated user information table with all user data
-- ============================================================================
CREATE TABLE IF NOT EXISTS users.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_info_id UUID NOT NULL UNIQUE, -- Foreign key to users_account_info.id
    credentials_id UUID NOT NULL UNIQUE, -- Foreign key to users_credentials.id (for quick access)
    
    -- Basic Information (from users_account_info)
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(150),
    email VARCHAR(255) NOT NULL, -- From credentials for quick access
    username VARCHAR(100) NOT NULL, -- From credentials for quick access
    phone VARCHAR(20),
    date_of_birth DATE,
    gender VARCHAR(20),
    
    -- Location Information
    country VARCHAR(100),
    city VARCHAR(100),
    address TEXT,
    timezone VARCHAR(100),
    
    -- Profile Information
    profile_image_url VARCHAR(500),
    bio TEXT,
    website_url VARCHAR(500),
    
    -- Account Status
    account_type VARCHAR(50) DEFAULT 'student', -- student, admin, personal, business, enterprise
    account_status VARCHAR(50) DEFAULT 'active', -- active, suspended, deleted, pending
    email_verified BOOLEAN DEFAULT false,
    phone_verified BOOLEAN DEFAULT false,
    
    -- Subscription Information (summary)
    subscription_type VARCHAR(50) DEFAULT 'free', -- free, premium, enterprise
    subscription_status VARCHAR(50) DEFAULT 'active', -- active, expired, cancelled
    subscription_expires_at TIMESTAMP,
    
    -- Gamification Summary
    total_points INTEGER DEFAULT 0,
    current_level INTEGER DEFAULT 1,
    level_name VARCHAR(50) DEFAULT 'Bronze',
    current_streak INTEGER DEFAULT 0,
    
    -- Activity Summary
    problems_solved INTEGER DEFAULT 0,
    contests_participated INTEGER DEFAULT 0,
    last_activity_at TIMESTAMP,
    
    -- Timestamps
    account_created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    account_activated_at TIMESTAMP,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_users_account_info FOREIGN KEY (account_info_id) 
        REFERENCES users.users_account_info(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_users_credentials FOREIGN KEY (credentials_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_account_type CHECK (account_type IN ('student', 'admin', 'personal', 'business', 'enterprise')),
    CONSTRAINT chk_account_status CHECK (account_status IN ('active', 'suspended', 'deleted', 'pending')),
    CONSTRAINT chk_subscription_type CHECK (subscription_type IN ('free', 'premium', 'enterprise')),
    CONSTRAINT chk_subscription_status CHECK (subscription_status IN ('active', 'expired', 'cancelled', 'suspended', 'pending')),
    CONSTRAINT chk_level_name CHECK (level_name IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master')),
    CONSTRAINT chk_total_points CHECK (total_points >= 0),
    CONSTRAINT chk_current_level CHECK (current_level >= 1),
    CONSTRAINT chk_streak CHECK (current_streak >= 0),
    CONSTRAINT chk_problems_solved CHECK (problems_solved >= 0),
    CONSTRAINT chk_contests_participated CHECK (contests_participated >= 0)
);

-- ============================================================================
-- Indexes for users table
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_users_account_info_id ON users.users(account_info_id);
CREATE INDEX IF NOT EXISTS idx_users_credentials_id ON users.users(credentials_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users.users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users.users(username);
CREATE INDEX IF NOT EXISTS idx_users_account_status ON users.users(account_status);
CREATE INDEX IF NOT EXISTS idx_users_account_type ON users.users(account_type);
CREATE INDEX IF NOT EXISTS idx_users_subscription_type ON users.users(subscription_type);
CREATE INDEX IF NOT EXISTS idx_users_subscription_status ON users.users(subscription_status);
CREATE INDEX IF NOT EXISTS idx_users_country ON users.users(country);
CREATE INDEX IF NOT EXISTS idx_users_last_activity ON users.users(last_activity_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users.users(account_created_at DESC);

-- ============================================================================
-- Trigger for users table updated_at
-- ============================================================================
DROP TRIGGER IF EXISTS update_users_updated_at ON users.users;
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users.users
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- ============================================================================
-- Function to sync users table with account_info and credentials
-- ============================================================================
CREATE OR REPLACE FUNCTION users.sync_users_table()
RETURNS TRIGGER AS $$
BEGIN
    -- Update users table when account_info changes
    UPDATE users.users
    SET 
        first_name = NEW.first_name,
        last_name = NEW.last_name,
        display_name = NEW.display_name,
        phone = NEW.phone,
        date_of_birth = NEW.date_of_birth,
        gender = NEW.gender,
        country = NEW.country,
        city = NEW.city,
        address = NEW.address,
        profile_image_url = NEW.profile_image_url,
        bio = NEW.bio,
        website_url = NEW.website_url,
        account_type = NEW.account_type,
        account_status = NEW.account_status,
        email_verified = NEW.email_verified,
        phone_verified = NEW.phone_verified,
        account_created_at = NEW.account_created_at,
        account_activated_at = NEW.account_activated_at,
        updated_at = CURRENT_TIMESTAMP
    WHERE account_info_id = NEW.id;
    
    -- If user doesn't exist in users table, create it
    IF NOT FOUND THEN
        INSERT INTO users.users (
            account_info_id,
            credentials_id,
            first_name,
            last_name,
            display_name,
            email,
            username,
            phone,
            date_of_birth,
            gender,
            country,
            city,
            address,
            profile_image_url,
            bio,
            website_url,
            account_type,
            account_status,
            email_verified,
            phone_verified,
            account_created_at,
            account_activated_at
        )
        SELECT 
            ai.id,
            uc.id,
            ai.first_name,
            ai.last_name,
            ai.display_name,
            uc.email,
            uc.username,
            ai.phone,
            ai.date_of_birth,
            ai.gender,
            ai.country,
            ai.city,
            ai.address,
            ai.profile_image_url,
            ai.bio,
            ai.website_url,
            ai.account_type,
            ai.account_status,
            ai.email_verified,
            ai.phone_verified,
            ai.account_created_at,
            ai.account_activated_at
        FROM users.users_account_info ai
        JOIN users.users_credentials uc ON uc.id = ai.user_id
        WHERE ai.id = NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to sync users table when account_info is updated
DROP TRIGGER IF EXISTS sync_users_from_account_info ON users.users_account_info;
CREATE TRIGGER sync_users_from_account_info
    AFTER INSERT OR UPDATE ON users.users_account_info
    FOR EACH ROW
    EXECUTE FUNCTION users.sync_users_table();

-- ============================================================================
-- Grant Permissions for users table
-- ============================================================================
GRANT ALL PRIVILEGES ON users.users TO postgres;

-- ============================================================================
-- Comments for users table
-- ============================================================================
COMMENT ON TABLE users.users IS 'Consolidated user information table with all user data, linked to users_account_info and users_credentials';
COMMENT ON COLUMN users.users.account_info_id IS 'Foreign key reference to users_account_info.id';
COMMENT ON COLUMN users.users.credentials_id IS 'Foreign key reference to users_credentials.id for quick access';
COMMENT ON COLUMN users.users.email IS 'Email from credentials table for quick access';
COMMENT ON COLUMN users.users.username IS 'Username from credentials table for quick access';

-- ============================================================================
-- APPLICATION SCHEMAS
-- ============================================================================

-- ============================================================================
-- Schema: problems
-- Description: Coding problems, test cases, categories, tags
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS problems;
SET search_path TO problems, users, public;

-- ============================================================================
-- Table: problem_categories
-- Purpose: Problem categories (Arrays, Strings, Trees, Graphs, DP, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.problem_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_name VARCHAR(100) UNIQUE NOT NULL,
    category_slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_url VARCHAR(500),
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Table: problem_tags
-- Purpose: Dynamic tags for problems
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.problem_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tag_name VARCHAR(100) UNIQUE NOT NULL,
    tag_slug VARCHAR(100) UNIQUE NOT NULL,
    tag_type VARCHAR(50), -- algorithm, data_structure, pattern, company
    description TEXT,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Table: companies
-- Purpose: Company database for company-specific problems
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_name VARCHAR(200) UNIQUE NOT NULL,
    company_slug VARCHAR(200) UNIQUE NOT NULL,
    company_logo_url VARCHAR(500),
    company_description TEXT,
    company_type VARCHAR(50), -- FAANG, Product-based, Service-based, Startup
    website_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT chk_company_type CHECK (company_type IN ('FAANG', 'Product-based', 'Service-based', 'Startup', 'Other'))
);

-- ============================================================================
-- Table: problems
-- Purpose: Coding problems database
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_title VARCHAR(500) NOT NULL,
    problem_slug VARCHAR(500) UNIQUE NOT NULL,
    problem_statement TEXT NOT NULL, -- Markdown with LaTeX support
    difficulty_level VARCHAR(20) NOT NULL, -- Easy, Medium, Hard, Expert
    category_id UUID, -- Foreign key to problem_categories
    time_limit INTEGER DEFAULT 1000, -- milliseconds
    space_limit INTEGER DEFAULT 256, -- MB
    sample_input TEXT,
    sample_output TEXT,
    sample_explanation TEXT,
    constraints_text TEXT,
    editorial TEXT, -- Solution explanation with code
    video_solution_url VARCHAR(500), -- Premium content
    code_visualization_url VARCHAR(500),
    acceptance_rate DECIMAL(5, 2) DEFAULT 0.00,
    total_submissions INTEGER DEFAULT 0,
    total_acceptances INTEGER DEFAULT 0,
    average_time_to_solve INTEGER, -- minutes
    is_premium BOOLEAN DEFAULT false,
    problem_rating DECIMAL(3, 2), -- Community rating 1-5 stars
    discussion_count INTEGER DEFAULT 0,
    author_id UUID, -- Foreign key to users.users_credentials.id
    status VARCHAR(50) DEFAULT 'draft', -- draft, published, archived, needs_review
    generated_by VARCHAR(20) DEFAULT 'human', -- human, ai
    generation_run_id UUID, -- FK to problems.content_generation_runs.id
    validation_report JSONB,
    suggested_difficulty VARCHAR(20),
    review_status VARCHAR(20) DEFAULT 'pending', -- pending, approved, rejected
    reviewed_by UUID, -- FK to users.users_credentials.id
    reviewed_at TIMESTAMP,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_problem_category FOREIGN KEY (category_id) 
        REFERENCES problems.problem_categories(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    CONSTRAINT fk_problem_author FOREIGN KEY (author_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_difficulty CHECK (difficulty_level IN ('Easy', 'Medium', 'Hard', 'Expert')),
    CONSTRAINT chk_status CHECK (status IN ('draft', 'published', 'archived', 'needs_review')),
    CONSTRAINT chk_rating CHECK (problem_rating IS NULL OR (problem_rating >= 1.0 AND problem_rating <= 5.0)),
    CONSTRAINT chk_time_limit CHECK (time_limit > 0),
    CONSTRAINT chk_space_limit CHECK (space_limit > 0)
);

-- ============================================================================
-- Table: problem_tag_mapping
-- Purpose: Many-to-many relationship between problems and tags
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.problem_tag_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL,
    tag_id UUID NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_mapping_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_mapping_tag FOREIGN KEY (tag_id) 
        REFERENCES problems.problem_tags(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Unique constraint
    CONSTRAINT uq_problem_tag UNIQUE (problem_id, tag_id)
);

-- ============================================================================
-- Table: company_problem_mapping
-- Purpose: Company-specific problems
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.company_problem_mapping (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    problem_id UUID NOT NULL,
    frequency_rank INTEGER, -- Most asked problems ranking
    is_recent BOOLEAN DEFAULT false, -- Recent interview question
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_company_mapping_company FOREIGN KEY (company_id) 
        REFERENCES problems.companies(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_company_mapping_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Unique constraint
    CONSTRAINT uq_company_problem UNIQUE (company_id, problem_id)
);

-- ============================================================================
-- Table: test_cases
-- Purpose: Test cases for problems
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.test_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL,
    test_case_type VARCHAR(50) NOT NULL, -- sample, hidden, edge_case
    input_data TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    execution_time_limit INTEGER, -- milliseconds (overrides problem time_limit if set)
    memory_limit INTEGER, -- MB (overrides problem space_limit if set)
    test_case_weight INTEGER DEFAULT 1, -- For scoring
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_test_case_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_test_case_type CHECK (test_case_type IN ('sample', 'hidden', 'edge_case')),
    CONSTRAINT chk_test_case_weight CHECK (test_case_weight > 0)
);

-- ============================================================================
-- Table: problem_hints
-- Purpose: Progressive hints system for problems
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.problem_hints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL,
    hint_number INTEGER NOT NULL, -- 1, 2, 3 (progressive)
    hint_text TEXT NOT NULL,
    is_premium BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_hint_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_hint_number CHECK (hint_number >= 1 AND hint_number <= 5),
    CONSTRAINT uq_problem_hint_number UNIQUE (problem_id, hint_number)
);

-- ============================================================================
-- Table: related_problems
-- Purpose: Related problems suggestions
-- ============================================================================
CREATE TABLE IF NOT EXISTS problems.related_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL,
    related_problem_id UUID NOT NULL,
    relation_type VARCHAR(50), -- similar_difficulty, same_topic, follow_up
    similarity_score DECIMAL(5, 2), -- 0-100
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_related_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_related_to_problem FOREIGN KEY (related_problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_relation_type CHECK (relation_type IN ('similar_difficulty', 'same_topic', 'follow_up', 'prerequisite')),
    CONSTRAINT chk_not_self CHECK (problem_id != related_problem_id),
    CONSTRAINT uq_related_problems UNIQUE (problem_id, related_problem_id)
);

-- ============================================================================
-- Schema: submissions
-- Description: Code submissions and execution results
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS submissions;
SET search_path TO submissions, problems, users, public;

-- ============================================================================
-- Table: submissions
-- Purpose: User code submissions
-- ============================================================================
CREATE TABLE IF NOT EXISTS submissions.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    problem_id UUID NOT NULL,
    language VARCHAR(50) NOT NULL, -- Python, Java, C++, JavaScript, Go, Rust
    code_content TEXT NOT NULL,
    submission_status VARCHAR(50) DEFAULT 'pending', -- pending, accepted, wrong_answer, time_limit_exceeded, memory_limit_exceeded, runtime_error, compilation_error, internal_error
    execution_time INTEGER, -- milliseconds
    memory_used INTEGER, -- KB
    test_cases_passed INTEGER DEFAULT 0,
    total_test_cases INTEGER DEFAULT 0,
    is_best_submission BOOLEAN DEFAULT false,
    code_quality_score DECIMAL(5, 2), -- Optional AI code review score
    error_message TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_submission_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_submission_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_language CHECK (language IN ('Python', 'Java', 'C++', 'JavaScript', 'Go', 'Rust', 'C#')),
    CONSTRAINT chk_submission_status CHECK (submission_status IN ('pending', 'accepted', 'wrong_answer', 'time_limit_exceeded', 'memory_limit_exceeded', 'runtime_error', 'compilation_error', 'internal_error')),
    CONSTRAINT chk_test_cases CHECK (test_cases_passed >= 0 AND total_test_cases >= 0 AND test_cases_passed <= total_test_cases)
);

-- ============================================================================
-- Table: submission_test_results
-- Purpose: Individual test case execution results
-- ============================================================================
CREATE TABLE IF NOT EXISTS submissions.submission_test_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL,
    test_case_id UUID NOT NULL,
    execution_status VARCHAR(50), -- passed, failed, error
    execution_time INTEGER, -- milliseconds
    memory_used INTEGER, -- KB
    actual_output TEXT,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_result_submission FOREIGN KEY (submission_id) 
        REFERENCES submissions.submissions(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_result_test_case FOREIGN KEY (test_case_id) 
        REFERENCES problems.test_cases(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_execution_status CHECK (execution_status IN ('passed', 'failed', 'error', 'timeout', 'memory_exceeded'))
);

-- ============================================================================
-- Table: user_problem_status
-- Purpose: Track user's status for each problem
-- ============================================================================
CREATE TABLE IF NOT EXISTS submissions.user_problem_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    problem_id UUID NOT NULL,
    status VARCHAR(50) DEFAULT 'not_started', -- not_started, attempted, solved
    attempt_count INTEGER DEFAULT 0,
    best_submission_id UUID, -- Foreign key to submissions.id
    first_attempted_at TIMESTAMP,
    solved_at TIMESTAMP,
    last_attempted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_status_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_status_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_status_best_submission FOREIGN KEY (best_submission_id) 
        REFERENCES submissions.submissions(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_status CHECK (status IN ('not_started', 'attempted', 'solved')),
    CONSTRAINT chk_attempt_count CHECK (attempt_count >= 0),
    CONSTRAINT uq_user_problem UNIQUE (user_id, problem_id)
);

-- ============================================================================
-- Table: code_reviews
-- Purpose: AI code review results
-- ============================================================================
CREATE TABLE IF NOT EXISTS submissions.code_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID NOT NULL UNIQUE,
    code_quality_score DECIMAL(5, 2), -- 0-100
    performance_score DECIMAL(5, 2),
    readability_score DECIMAL(5, 2),
    best_practices_score DECIMAL(5, 2),
    suggestions JSONB, -- Array of suggestions
    complexity_analysis TEXT,
    time_complexity VARCHAR(100),
    space_complexity VARCHAR(100),
    review_generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_review_submission FOREIGN KEY (submission_id) 
        REFERENCES submissions.submissions(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- ============================================================================
-- Schema: contests
-- Description: Contest system
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS contests;
SET search_path TO contests, problems, users, public;

-- ============================================================================
-- Table: contests
-- Purpose: Contest information
-- ============================================================================
CREATE TABLE IF NOT EXISTS contests.contests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contest_name VARCHAR(500) NOT NULL,
    contest_slug VARCHAR(500) UNIQUE NOT NULL,
    contest_description TEXT,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    duration_minutes INTEGER NOT NULL,
    contest_type VARCHAR(50) DEFAULT 'weekly', -- weekly, biweekly, special, practice
    contest_status VARCHAR(50) DEFAULT 'upcoming', -- upcoming, live, ended, cancelled
    registration_required BOOLEAN DEFAULT true,
    registration_deadline TIMESTAMP,
    max_participants INTEGER,
    contest_rules TEXT,
    prizes_info TEXT,
    leaderboard_type VARCHAR(50) DEFAULT 'ICPC', -- ICPC, IOI
    penalty_per_wrong_submission INTEGER DEFAULT 20, -- minutes
    is_public BOOLEAN DEFAULT true,
    access_type VARCHAR(50) DEFAULT 'public', -- public, private, invite_only
    created_by UUID, -- Foreign key to users.users_credentials.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_contest_creator FOREIGN KEY (created_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_contest_type CHECK (contest_type IN ('weekly', 'biweekly', 'special', 'practice')),
    CONSTRAINT chk_contest_status CHECK (contest_status IN ('upcoming', 'live', 'ended', 'cancelled')),
    CONSTRAINT chk_leaderboard_type CHECK (leaderboard_type IN ('ICPC', 'IOI')),
    CONSTRAINT chk_access_type CHECK (access_type IN ('public', 'private', 'invite_only')),
    CONSTRAINT chk_end_after_start CHECK (end_date > start_date),
    CONSTRAINT chk_duration CHECK (duration_minutes > 0)
);

-- ============================================================================
-- Table: contest_problems
-- Purpose: Problems in contests with ordering and scoring
-- ============================================================================
CREATE TABLE IF NOT EXISTS contests.contest_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contest_id UUID NOT NULL,
    problem_id UUID NOT NULL,
    problem_order INTEGER NOT NULL, -- Order in contest
    problem_points INTEGER DEFAULT 100, -- Points for solving
    unlock_time TIMESTAMP, -- Progressive unlock (if set)
    is_visible BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_contest_problem_contest FOREIGN KEY (contest_id) 
        REFERENCES contests.contests(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_contest_problem_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_problem_points CHECK (problem_points > 0),
    CONSTRAINT uq_contest_problem_order UNIQUE (contest_id, problem_order)
);

-- ============================================================================
-- Table: contest_participants
-- Purpose: Contest registrations
-- ============================================================================
CREATE TABLE IF NOT EXISTS contests.contest_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contest_id UUID NOT NULL,
    user_id UUID NOT NULL,
    registration_status VARCHAR(50) DEFAULT 'registered', -- registered, started, completed, disqualified
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    total_score INTEGER DEFAULT 0,
    total_penalty INTEGER DEFAULT 0, -- minutes
    problems_solved INTEGER DEFAULT 0,
    rank INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_participant_contest FOREIGN KEY (contest_id) 
        REFERENCES contests.contests(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_participant_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_registration_status CHECK (registration_status IN ('registered', 'started', 'completed', 'disqualified')),
    CONSTRAINT chk_total_score CHECK (total_score >= 0),
    CONSTRAINT chk_total_penalty CHECK (total_penalty >= 0),
    CONSTRAINT chk_problems_solved CHECK (problems_solved >= 0),
    CONSTRAINT uq_contest_participant UNIQUE (contest_id, user_id)
);

-- ============================================================================
-- Table: contest_announcements
-- Purpose: Contest announcements
-- ============================================================================
CREATE TABLE IF NOT EXISTS contests.contest_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contest_id UUID NOT NULL,
    announcement_title VARCHAR(500) NOT NULL,
    announcement_content TEXT NOT NULL,
    announcement_type VARCHAR(50) DEFAULT 'general', -- general, rule_change, problem_update, time_extension
    is_important BOOLEAN DEFAULT false,
    is_pinned BOOLEAN DEFAULT false,
    created_by UUID, -- Foreign key to users.users_credentials.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_announcement_contest FOREIGN KEY (contest_id) 
        REFERENCES contests.contests(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_announcement_creator FOREIGN KEY (created_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_announcement_type CHECK (announcement_type IN ('general', 'rule_change', 'problem_update', 'time_extension', 'prize_update'))
);

-- ============================================================================
-- Table: contest_submissions
-- Purpose: Contest-specific submissions
-- ============================================================================
CREATE TABLE IF NOT EXISTS contests.contest_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contest_id UUID NOT NULL,
    participant_id UUID NOT NULL,
    problem_id UUID NOT NULL,
    submission_id UUID NOT NULL, -- Foreign key to submissions.submissions.id
    submission_time TIMESTAMP NOT NULL, -- Time within contest
    minutes_from_start INTEGER, -- Minutes from contest start
    is_accepted BOOLEAN DEFAULT false,
    penalty_minutes INTEGER DEFAULT 0, -- Penalty for wrong submissions before this
    points_earned INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_contest_submission_contest FOREIGN KEY (contest_id) 
        REFERENCES contests.contests(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_contest_submission_participant FOREIGN KEY (participant_id) 
        REFERENCES contests.contest_participants(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_contest_submission_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_contest_submission_submission FOREIGN KEY (submission_id) 
        REFERENCES submissions.submissions(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_penalty_minutes CHECK (penalty_minutes >= 0),
    CONSTRAINT chk_points_earned CHECK (points_earned >= 0)
);

-- ============================================================================
-- Schema: community
-- Description: Discussions, comments, votes
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS community;
SET search_path TO community, problems, users, public;

-- ============================================================================
-- Table: discussions
-- Purpose: Problem discussions
-- ============================================================================
CREATE TABLE IF NOT EXISTS community.discussions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL,
    user_id UUID NOT NULL,
    discussion_title VARCHAR(500) NOT NULL,
    discussion_content TEXT NOT NULL,
    discussion_type VARCHAR(50) DEFAULT 'question', -- solution, hint, question, clarification
    upvotes_count INTEGER DEFAULT 0,
    downvotes_count INTEGER DEFAULT 0,
    replies_count INTEGER DEFAULT 0,
    views_count INTEGER DEFAULT 0,
    is_pinned BOOLEAN DEFAULT false,
    is_best_answer BOOLEAN DEFAULT false,
    status VARCHAR(50) DEFAULT 'active', -- active, deleted, hidden
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_discussion_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_discussion_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_discussion_type CHECK (discussion_type IN ('solution', 'hint', 'question', 'clarification')),
    CONSTRAINT chk_discussion_status CHECK (status IN ('active', 'deleted', 'hidden'))
);

-- ============================================================================
-- Table: discussion_comments
-- Purpose: Comments/replies on discussions
-- ============================================================================
CREATE TABLE IF NOT EXISTS community.discussion_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    discussion_id UUID NOT NULL,
    user_id UUID NOT NULL,
    parent_comment_id UUID, -- For threading (self-referencing)
    comment_content TEXT NOT NULL,
    upvotes_count INTEGER DEFAULT 0,
    downvotes_count INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active', -- active, deleted, hidden
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_comment_discussion FOREIGN KEY (discussion_id) 
        REFERENCES community.discussions(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_comment_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_comment_parent FOREIGN KEY (parent_comment_id) 
        REFERENCES community.discussion_comments(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_comment_status CHECK (status IN ('active', 'deleted', 'hidden'))
);

-- ============================================================================
-- Table: votes
-- Purpose: Upvotes/downvotes on discussions and comments
-- ============================================================================
CREATE TABLE IF NOT EXISTS community.votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    discussion_id UUID,
    comment_id UUID,
    vote_type VARCHAR(20) NOT NULL, -- upvote, downvote
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_vote_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_vote_discussion FOREIGN KEY (discussion_id) 
        REFERENCES community.discussions(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_vote_comment FOREIGN KEY (comment_id) 
        REFERENCES community.discussion_comments(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_vote_type CHECK (vote_type IN ('upvote', 'downvote')),
    CONSTRAINT chk_vote_target CHECK ((discussion_id IS NOT NULL AND comment_id IS NULL) OR (discussion_id IS NULL AND comment_id IS NOT NULL))
);

-- ============================================================================
-- Schema: learning
-- Description: Learning paths, progress tracking
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS learning;
SET search_path TO learning, problems, users, public;

-- ============================================================================
-- Table: learning_paths
-- Purpose: Learning path definitions
-- ============================================================================
CREATE TABLE IF NOT EXISTS learning.learning_paths (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path_name VARCHAR(200) NOT NULL,
    path_slug VARCHAR(200) UNIQUE NOT NULL,
    path_description TEXT,
    difficulty_level VARCHAR(50), -- beginner, intermediate, advanced
    estimated_completion_time INTEGER, -- hours
    prerequisites TEXT,
    learning_objectives TEXT,
    is_premium BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_by UUID, -- Foreign key to users.users_credentials.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_path_creator FOREIGN KEY (created_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_difficulty_level CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
    CONSTRAINT chk_completion_time CHECK (estimated_completion_time > 0)
);

-- ============================================================================
-- Table: learning_path_problems
-- Purpose: Problems in learning paths (ordered)
-- ============================================================================
CREATE TABLE IF NOT EXISTS learning.learning_path_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    path_id UUID NOT NULL,
    problem_id UUID NOT NULL,
    problem_order INTEGER NOT NULL,
    is_required BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_path_problem_path FOREIGN KEY (path_id) 
        REFERENCES learning.learning_paths(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_path_problem_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT uq_path_problem_order UNIQUE (path_id, problem_order)
);

-- ============================================================================
-- Table: user_path_progress
-- Purpose: User progress in learning paths
-- ============================================================================
CREATE TABLE IF NOT EXISTS learning.user_path_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    path_id UUID NOT NULL,
    current_problem_order INTEGER DEFAULT 0,
    completion_percentage DECIMAL(5, 2) DEFAULT 0.00,
    problems_completed INTEGER DEFAULT 0,
    total_problems INTEGER DEFAULT 0,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    last_accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_progress_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_progress_path FOREIGN KEY (path_id) 
        REFERENCES learning.learning_paths(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_completion_percentage CHECK (completion_percentage >= 0.00 AND completion_percentage <= 100.00),
    CONSTRAINT chk_problems_completed CHECK (problems_completed >= 0 AND problems_completed <= total_problems),
    CONSTRAINT uq_user_path UNIQUE (user_id, path_id)
);

-- ============================================================================
-- Schema: system
-- Description: Notifications, audit logs, API keys
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS system;
SET search_path TO system, users, public;

-- ============================================================================
-- Table: notifications
-- Purpose: User notifications
-- ============================================================================
CREATE TABLE IF NOT EXISTS system.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    notification_type VARCHAR(100) NOT NULL,
    notification_title VARCHAR(500) NOT NULL,
    notification_content TEXT,
    notification_data JSONB, -- Additional data
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMP,
    is_sent BOOLEAN DEFAULT false,
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- ============================================================================
-- Table: video_solutions
-- Purpose: Video solution metadata
-- ============================================================================
CREATE TABLE IF NOT EXISTS system.video_solutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL,
    video_url VARCHAR(500) NOT NULL,
    video_title VARCHAR(500),
    video_description TEXT,
    video_duration INTEGER, -- seconds
    video_quality VARCHAR(50), -- 720p, 1080p, 4K
    video_language VARCHAR(10) DEFAULT 'en',
    is_premium BOOLEAN DEFAULT true,
    views_count INTEGER DEFAULT 0,
    created_by UUID, -- Foreign key to users.users_credentials.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_video_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_video_creator FOREIGN KEY (created_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE
);

-- ============================================================================
-- Table: saved_searches
-- Purpose: User saved searches
-- ============================================================================
CREATE TABLE IF NOT EXISTS system.saved_searches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    search_name VARCHAR(200),
    search_query TEXT NOT NULL,
    search_filters JSONB, -- Filter parameters
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_saved_search_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- ============================================================================
-- Table: api_keys
-- Purpose: API key management
-- ============================================================================
CREATE TABLE IF NOT EXISTS system.api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    api_key VARCHAR(500) UNIQUE NOT NULL,
    api_key_hash VARCHAR(255) NOT NULL, -- Hashed version
    key_name VARCHAR(200),
    permissions JSONB, -- Permissions array
    rate_limit_per_hour INTEGER DEFAULT 1000,
    is_active BOOLEAN DEFAULT true,
    last_used_at TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_api_key_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rate_limit CHECK (rate_limit_per_hour > 0)
);

-- ============================================================================
-- Table: audit_logs
-- Purpose: System audit trail
-- ============================================================================
CREATE TABLE IF NOT EXISTS system.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    action_type VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100), -- problem, contest, user, etc.
    resource_id UUID,
    action_description TEXT,
    ip_address INET,
    user_agent TEXT,
    request_data JSONB,
    response_status INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE
);

-- ============================================================================
-- Indexes for Application Tables
-- ============================================================================

-- Problems schema indexes
CREATE INDEX IF NOT EXISTS idx_problems_category ON problems.problems(category_id);
CREATE INDEX IF NOT EXISTS idx_problems_difficulty ON problems.problems(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_problems_status ON problems.problems(status);
CREATE INDEX IF NOT EXISTS idx_problems_premium ON problems.problems(is_premium);
CREATE INDEX IF NOT EXISTS idx_problems_author ON problems.problems(author_id);
CREATE INDEX IF NOT EXISTS idx_problems_created_at ON problems.problems(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_problems_slug ON problems.problems(problem_slug);
CREATE INDEX IF NOT EXISTS idx_test_cases_problem ON problems.test_cases(problem_id);
CREATE INDEX IF NOT EXISTS idx_problem_tag_mapping_problem ON problems.problem_tag_mapping(problem_id);
CREATE INDEX IF NOT EXISTS idx_problem_tag_mapping_tag ON problems.problem_tag_mapping(tag_id);

-- Submissions schema indexes
CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions.submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_submissions_problem ON submissions.submissions(problem_id);
CREATE INDEX IF NOT EXISTS idx_submissions_status ON submissions.submissions(submission_status);
CREATE INDEX IF NOT EXISTS idx_submissions_language ON submissions.submissions(language);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted_at ON submissions.submissions(submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_user_problem ON submissions.submissions(user_id, problem_id);
CREATE INDEX IF NOT EXISTS idx_user_problem_status_user ON submissions.user_problem_status(user_id);
CREATE INDEX IF NOT EXISTS idx_user_problem_status_problem ON submissions.user_problem_status(problem_id);
CREATE INDEX IF NOT EXISTS idx_user_problem_status_status ON submissions.user_problem_status(status);

-- Contests schema indexes
CREATE INDEX IF NOT EXISTS idx_contests_status ON contests.contests(contest_status);
CREATE INDEX IF NOT EXISTS idx_contests_type ON contests.contests(contest_type);
CREATE INDEX IF NOT EXISTS idx_contests_start_date ON contests.contests(start_date);
CREATE INDEX IF NOT EXISTS idx_contest_participants_contest ON contests.contest_participants(contest_id);
CREATE INDEX IF NOT EXISTS idx_contest_participants_user ON contests.contest_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_contest_participants_rank ON contests.contest_participants(contest_id, rank) WHERE rank IS NOT NULL;

-- Community schema indexes
CREATE INDEX IF NOT EXISTS idx_discussions_problem ON community.discussions(problem_id);
CREATE INDEX IF NOT EXISTS idx_discussions_user ON community.discussions(user_id);
CREATE INDEX IF NOT EXISTS idx_discussions_type ON community.discussions(discussion_type);
CREATE INDEX IF NOT EXISTS idx_discussions_created_at ON community.discussions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_discussion ON community.discussion_comments(discussion_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent ON community.discussion_comments(parent_comment_id);

-- Learning schema indexes
CREATE INDEX IF NOT EXISTS idx_path_progress_user ON learning.user_path_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_path_progress_path ON learning.user_path_progress(path_id);

-- System schema indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user ON system.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON system.notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON system.notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON system.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON system.audit_logs(action_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON system.audit_logs(created_at DESC);

-- ============================================================================
-- Triggers for Application Tables
-- ============================================================================

-- Trigger for problems updated_at
DROP TRIGGER IF EXISTS update_problems_updated_at ON problems.problems;
CREATE TRIGGER update_problems_updated_at
    BEFORE UPDATE ON problems.problems
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Partial unique indexes for votes (replacing UNIQUE constraints with WHERE clauses)
CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_user_discussion_unique ON community.votes(user_id, discussion_id) WHERE discussion_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_votes_user_comment_unique ON community.votes(user_id, comment_id) WHERE comment_id IS NOT NULL;

-- Trigger for discussions updated_at
DROP TRIGGER IF EXISTS update_discussions_updated_at ON community.discussions;
CREATE TRIGGER update_discussions_updated_at
    BEFORE UPDATE ON community.discussions
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for comments updated_at
DROP TRIGGER IF EXISTS update_comments_updated_at ON community.discussion_comments;
CREATE TRIGGER update_comments_updated_at
    BEFORE UPDATE ON community.discussion_comments
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_path_progress updated_at
DROP TRIGGER IF EXISTS update_path_progress_updated_at ON learning.user_path_progress;
CREATE TRIGGER update_path_progress_updated_at
    BEFORE UPDATE ON learning.user_path_progress
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- ============================================================================
-- Grant Permissions for Application Schemas
-- ============================================================================

GRANT ALL PRIVILEGES ON SCHEMA problems TO postgres;
GRANT ALL PRIVILEGES ON SCHEMA submissions TO postgres;
GRANT ALL PRIVILEGES ON SCHEMA contests TO postgres;
GRANT ALL PRIVILEGES ON SCHEMA community TO postgres;
GRANT ALL PRIVILEGES ON SCHEMA learning TO postgres;
GRANT ALL PRIVILEGES ON SCHEMA system TO postgres;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA problems TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA submissions TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA contests TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA community TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA learning TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA system TO postgres;

-- ============================================================================
-- Comments for Application Tables
-- ============================================================================

COMMENT ON SCHEMA problems IS 'Coding problems, test cases, categories, tags, and company mappings';
COMMENT ON SCHEMA submissions IS 'Code submissions, execution results, and user problem status';
COMMENT ON SCHEMA contests IS 'Contest system with participants, submissions, and leaderboards';
COMMENT ON SCHEMA community IS 'Discussions, comments, and voting system';
COMMENT ON SCHEMA learning IS 'Learning paths and progress tracking';
COMMENT ON SCHEMA system IS 'Notifications, video solutions, API keys, and audit logs';

-- ============================================================================
-- Schema: admin
-- Description: Admin panel, content moderation, system management
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS admin;
SET search_path TO admin, users, problems, submissions, contests, community, learning, system, public;

-- ============================================================================
-- Table: admin_users
-- Purpose: Admin user accounts with roles and permissions
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE, -- Foreign key to users.users_credentials.id
    admin_role VARCHAR(50) NOT NULL, -- super_admin, admin, moderator, support
    permissions JSONB, -- Granular permissions array
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMP,
    created_by UUID, -- Foreign key to admin.admin_users.id (who created this admin)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_admin_user_credentials FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_admin_created_by FOREIGN KEY (created_by) 
        REFERENCES admin.admin_users(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_admin_role CHECK (admin_role IN ('super_admin', 'admin', 'moderator', 'support', 'content_manager'))
);

-- ============================================================================
-- Table: system_config
-- Purpose: Platform-wide system configuration
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.system_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_key VARCHAR(200) UNIQUE NOT NULL,
    config_value TEXT,
    config_type VARCHAR(50), -- string, integer, boolean, json
    config_category VARCHAR(100), -- general, security, features, limits, notifications
    description TEXT,
    is_public BOOLEAN DEFAULT false, -- Can be accessed via public API
    updated_by UUID, -- Foreign key to admin.admin_users.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_config_updated_by FOREIGN KEY (updated_by) 
        REFERENCES admin.admin_users(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_config_type CHECK (config_type IN ('string', 'integer', 'boolean', 'json', 'array'))
);

-- ============================================================================
-- Table: content_reports
-- Purpose: User reports on content (discussions, comments, submissions)
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.content_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reported_by_user_id UUID NOT NULL, -- User who reported
    resource_type VARCHAR(50) NOT NULL, -- discussion, comment, submission, problem
    resource_id UUID NOT NULL, -- ID of the reported resource
    report_reason VARCHAR(100) NOT NULL, -- spam, abuse, inappropriate, fake, off_topic, other
    report_description TEXT,
    report_status VARCHAR(50) DEFAULT 'pending', -- pending, reviewing, resolved, dismissed, false_positive
    priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high, urgent
    assigned_to UUID, -- Foreign key to admin.admin_users.id
    reviewed_by UUID, -- Foreign key to admin.admin_users.id
    review_notes TEXT,
    resolution_action VARCHAR(100), -- no_action, deleted, hidden, warned, banned
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_report_reporter FOREIGN KEY (reported_by_user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_report_assigned_to FOREIGN KEY (assigned_to) 
        REFERENCES admin.admin_users(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    CONSTRAINT fk_report_reviewed_by FOREIGN KEY (reviewed_by) 
        REFERENCES admin.admin_users(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_resource_type CHECK (resource_type IN ('discussion', 'comment', 'submission', 'problem', 'user_profile')),
    CONSTRAINT chk_report_reason CHECK (report_reason IN ('spam', 'abuse', 'inappropriate', 'fake', 'off_topic', 'harassment', 'copyright', 'other')),
    CONSTRAINT chk_report_status CHECK (report_status IN ('pending', 'reviewing', 'resolved', 'dismissed', 'false_positive')),
    CONSTRAINT chk_priority CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    CONSTRAINT chk_resolution_action CHECK (resolution_action IN ('no_action', 'deleted', 'hidden', 'warned', 'banned', 'suspended', NULL))
);

-- ============================================================================
-- Table: user_warnings
-- Purpose: User warnings and strike system
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.user_warnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    warning_type VARCHAR(50) NOT NULL, -- warning, strike, ban
    warning_reason VARCHAR(200) NOT NULL,
    warning_description TEXT,
    severity VARCHAR(20) DEFAULT 'medium', -- low, medium, high, critical
    issued_by UUID NOT NULL, -- Foreign key to admin.admin_users.id
    expires_at TIMESTAMP, -- For temporary bans/warnings
    is_active BOOLEAN DEFAULT true,
    related_report_id UUID, -- Foreign key to admin.content_reports.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_warning_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_warning_issued_by FOREIGN KEY (issued_by) 
        REFERENCES admin.admin_users(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE,
    CONSTRAINT fk_warning_report FOREIGN KEY (related_report_id) 
        REFERENCES admin.content_reports(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_warning_type CHECK (warning_type IN ('warning', 'strike', 'ban', 'suspension')),
    CONSTRAINT chk_severity CHECK (severity IN ('low', 'medium', 'high', 'critical'))
);

-- ============================================================================
-- Table: admin_actions
-- Purpose: Log of all admin actions for audit trail
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.admin_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL, -- Foreign key to admin.admin_users.id
    action_type VARCHAR(100) NOT NULL, -- user_ban, content_delete, problem_approve, config_update
    resource_type VARCHAR(50), -- user, problem, contest, discussion, config
    resource_id UUID,
    action_description TEXT,
    action_data JSONB, -- Additional action data
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_action_admin FOREIGN KEY (admin_id) 
        REFERENCES admin.admin_users(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE
);

-- ============================================================================
-- Table: problem_review_queue
-- Purpose: Community-submitted problems review queue
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.problem_review_queue (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL UNIQUE, -- Foreign key to problems.problems.id
    submitted_by UUID NOT NULL, -- Foreign key to users.users_credentials.id
    review_status VARCHAR(50) DEFAULT 'pending', -- pending, reviewing, approved, rejected, needs_revision
    reviewed_by UUID, -- Foreign key to admin.admin_users.id
    review_notes TEXT,
    rejection_reason TEXT,
    priority INTEGER DEFAULT 0, -- Higher priority reviewed first
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_review_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_review_submitted_by FOREIGN KEY (submitted_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_review_reviewed_by FOREIGN KEY (reviewed_by) 
        REFERENCES admin.admin_users(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_review_status CHECK (review_status IN ('pending', 'reviewing', 'approved', 'rejected', 'needs_revision'))
);

-- ============================================================================
-- Table: system_monitoring
-- Purpose: System health and performance monitoring
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.system_monitoring (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    metric_type VARCHAR(100) NOT NULL, -- server_health, code_execution_queue, api_performance, database_performance
    metric_name VARCHAR(200) NOT NULL,
    metric_value DECIMAL(15, 4),
    metric_unit VARCHAR(50), -- percentage, milliseconds, count, MB
    status VARCHAR(50), -- healthy, warning, critical
    metadata JSONB, -- Additional metric data
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_metric_type CHECK (metric_type IN ('server_health', 'code_execution_queue', 'api_performance', 'database_performance', 'cache_performance', 'queue_status')),
    CONSTRAINT chk_status CHECK (status IN ('healthy', 'warning', 'critical', 'unknown'))
);

-- ============================================================================
-- Table: code_execution_queue_status
-- Purpose: Code execution queue monitoring
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.code_execution_queue_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    queue_name VARCHAR(100) NOT NULL,
    pending_count INTEGER DEFAULT 0,
    processing_count INTEGER DEFAULT 0,
    completed_count INTEGER DEFAULT 0,
    failed_count INTEGER DEFAULT 0,
    average_wait_time INTEGER, -- seconds
    average_execution_time INTEGER, -- seconds
    worker_count INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'operational', -- operational, degraded, down
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_queue_status CHECK (status IN ('operational', 'degraded', 'down', 'maintenance'))
);

-- ============================================================================
-- Table: auto_moderation_rules
-- Purpose: Automated content moderation rules
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.auto_moderation_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rule_name VARCHAR(200) NOT NULL,
    rule_type VARCHAR(50) NOT NULL, -- keyword_filter, pattern_match, spam_detection, duplicate_detection
    rule_config JSONB NOT NULL, -- Rule configuration
    is_active BOOLEAN DEFAULT true,
    priority INTEGER DEFAULT 0,
    action_on_match VARCHAR(50) DEFAULT 'flag', -- flag, auto_delete, auto_hide, notify_admin
    created_by UUID, -- Foreign key to admin.admin_users.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_rule_created_by FOREIGN KEY (created_by) 
        REFERENCES admin.admin_users(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rule_type CHECK (rule_type IN ('keyword_filter', 'pattern_match', 'spam_detection', 'duplicate_detection', 'rate_limit')),
    CONSTRAINT chk_action_on_match CHECK (action_on_match IN ('flag', 'auto_delete', 'auto_hide', 'notify_admin', 'warn_user'))
);

-- ============================================================================
-- Table: bulk_operations
-- Purpose: Track bulk admin operations
-- ============================================================================
CREATE TABLE IF NOT EXISTS admin.bulk_operations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    operation_type VARCHAR(100) NOT NULL, -- bulk_delete, bulk_edit, bulk_approve, bulk_reject
    resource_type VARCHAR(50) NOT NULL, -- problem, discussion, user, contest
    resource_ids UUID[], -- Array of resource IDs
    operation_status VARCHAR(50) DEFAULT 'pending', -- pending, processing, completed, failed
    operation_result JSONB, -- Results of operation
    initiated_by UUID NOT NULL, -- Foreign key to admin.admin_users.id
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_bulk_operation_admin FOREIGN KEY (initiated_by) 
        REFERENCES admin.admin_users(id) 
        ON DELETE RESTRICT 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_operation_type CHECK (operation_type IN ('bulk_delete', 'bulk_edit', 'bulk_approve', 'bulk_reject', 'bulk_archive', 'bulk_publish')),
    CONSTRAINT chk_operation_status CHECK (operation_status IN ('pending', 'processing', 'completed', 'failed', 'cancelled'))
);

-- ============================================================================
-- Indexes for Admin Schema
-- ============================================================================

-- Admin users indexes
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON admin.admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON admin.admin_users(admin_role);
CREATE INDEX IF NOT EXISTS idx_admin_users_active ON admin.admin_users(is_active) WHERE is_active = true;

-- System config indexes
CREATE INDEX IF NOT EXISTS idx_system_config_key ON admin.system_config(config_key);
CREATE INDEX IF NOT EXISTS idx_system_config_category ON admin.system_config(config_category);

-- Content reports indexes
CREATE INDEX IF NOT EXISTS idx_content_reports_status ON admin.content_reports(report_status);
CREATE INDEX IF NOT EXISTS idx_content_reports_resource ON admin.content_reports(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_content_reports_assigned ON admin.content_reports(assigned_to) WHERE assigned_to IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_content_reports_priority ON admin.content_reports(priority, report_status) WHERE report_status = 'pending';
CREATE INDEX IF NOT EXISTS idx_content_reports_created_at ON admin.content_reports(created_at DESC);

-- User warnings indexes
CREATE INDEX IF NOT EXISTS idx_user_warnings_user ON admin.user_warnings(user_id);
CREATE INDEX IF NOT EXISTS idx_user_warnings_active ON admin.user_warnings(user_id, is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_warnings_type ON admin.user_warnings(warning_type);

-- Admin actions indexes
CREATE INDEX IF NOT EXISTS idx_admin_actions_admin ON admin.admin_actions(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_actions_type ON admin.admin_actions(action_type);
CREATE INDEX IF NOT EXISTS idx_admin_actions_resource ON admin.admin_actions(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_admin_actions_created_at ON admin.admin_actions(created_at DESC);

-- Problem review queue indexes
CREATE INDEX IF NOT EXISTS idx_problem_review_status ON admin.problem_review_queue(review_status);
CREATE INDEX IF NOT EXISTS idx_problem_review_priority ON admin.problem_review_queue(priority DESC, review_status) WHERE review_status = 'pending';
CREATE INDEX IF NOT EXISTS idx_problem_review_submitted_by ON admin.problem_review_queue(submitted_by);

-- System monitoring indexes
CREATE INDEX IF NOT EXISTS idx_system_monitoring_type ON admin.system_monitoring(metric_type);
CREATE INDEX IF NOT EXISTS idx_system_monitoring_recorded_at ON admin.system_monitoring(recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_system_monitoring_status ON admin.system_monitoring(status) WHERE status IN ('warning', 'critical');

-- Code execution queue indexes
CREATE INDEX IF NOT EXISTS idx_execution_queue_recorded_at ON admin.code_execution_queue_status(recorded_at DESC);

-- Auto moderation rules indexes
CREATE INDEX IF NOT EXISTS idx_auto_moderation_active ON admin.auto_moderation_rules(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_auto_moderation_priority ON admin.auto_moderation_rules(priority DESC);

-- Bulk operations indexes
CREATE INDEX IF NOT EXISTS idx_bulk_operations_status ON admin.bulk_operations(operation_status);
CREATE INDEX IF NOT EXISTS idx_bulk_operations_initiated_by ON admin.bulk_operations(initiated_by);

-- ============================================================================
-- Triggers for Admin Schema
-- ============================================================================

-- Trigger for admin_users updated_at
DROP TRIGGER IF EXISTS update_admin_users_updated_at ON admin.admin_users;
CREATE TRIGGER update_admin_users_updated_at
    BEFORE UPDATE ON admin.admin_users
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for system_config updated_at
DROP TRIGGER IF EXISTS update_system_config_updated_at ON admin.system_config;
CREATE TRIGGER update_system_config_updated_at
    BEFORE UPDATE ON admin.system_config
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for content_reports updated_at
DROP TRIGGER IF EXISTS update_content_reports_updated_at ON admin.content_reports;
CREATE TRIGGER update_content_reports_updated_at
    BEFORE UPDATE ON admin.content_reports
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for user_warnings updated_at
DROP TRIGGER IF EXISTS update_user_warnings_updated_at ON admin.user_warnings;
CREATE TRIGGER update_user_warnings_updated_at
    BEFORE UPDATE ON admin.user_warnings
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for problem_review_queue updated_at
DROP TRIGGER IF EXISTS update_problem_review_updated_at ON admin.problem_review_queue;
CREATE TRIGGER update_problem_review_updated_at
    BEFORE UPDATE ON admin.problem_review_queue
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- Trigger for auto_moderation_rules updated_at
DROP TRIGGER IF EXISTS update_auto_moderation_updated_at ON admin.auto_moderation_rules;
CREATE TRIGGER update_auto_moderation_updated_at
    BEFORE UPDATE ON admin.auto_moderation_rules
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- ============================================================================
-- Grant Permissions for Admin Schema
-- ============================================================================

GRANT ALL PRIVILEGES ON SCHEMA admin TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA admin TO postgres;

-- ============================================================================
-- Comments for Admin Tables
-- ============================================================================

COMMENT ON SCHEMA admin IS 'Admin panel, content moderation, system management, and monitoring';

COMMENT ON TABLE admin.admin_users IS 'Admin user accounts with roles and permissions';
COMMENT ON TABLE admin.system_config IS 'Platform-wide system configuration settings';
COMMENT ON TABLE admin.content_reports IS 'User reports on content for moderation';
COMMENT ON TABLE admin.user_warnings IS 'User warnings, strikes, and bans';
COMMENT ON TABLE admin.admin_actions IS 'Audit log of all admin actions';
COMMENT ON TABLE admin.problem_review_queue IS 'Community-submitted problems review queue';
COMMENT ON TABLE admin.system_monitoring IS 'System health and performance monitoring metrics';
COMMENT ON TABLE admin.code_execution_queue_status IS 'Code execution queue status and metrics';
COMMENT ON TABLE admin.auto_moderation_rules IS 'Automated content moderation rules';
COMMENT ON TABLE admin.bulk_operations IS 'Track bulk admin operations for audit';

-- ============================================================================
-- Schema: interviews
-- Description: Mock interview system
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS interviews;
SET search_path TO interviews, problems, users, submissions, public;

-- ============================================================================
-- Table: mock_interviews
-- Purpose: Mock interview definitions
-- ============================================================================
CREATE TABLE IF NOT EXISTS interviews.mock_interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_name VARCHAR(200) NOT NULL,
    interview_type VARCHAR(50) NOT NULL, -- technical, system_design, behavioral
    duration_minutes INTEGER NOT NULL, -- Typically 45-60 minutes
    difficulty_level VARCHAR(20), -- Easy, Medium, Hard
    company_id UUID, -- Foreign key to problems.companies.id (optional)
    interview_mode VARCHAR(50) DEFAULT 'timed', -- timed, untimed, practice
    is_premium BOOLEAN DEFAULT false,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_by UUID, -- Foreign key to users.users_credentials.id
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_interview_company FOREIGN KEY (company_id) 
        REFERENCES problems.companies(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    CONSTRAINT fk_interview_creator FOREIGN KEY (created_by) 
        REFERENCES users.users_credentials(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_interview_type CHECK (interview_type IN ('technical', 'system_design', 'behavioral', 'mixed')),
    CONSTRAINT chk_difficulty_level CHECK (difficulty_level IN ('Easy', 'Medium', 'Hard', 'Expert')),
    CONSTRAINT chk_interview_mode CHECK (interview_mode IN ('timed', 'untimed', 'practice')),
    CONSTRAINT chk_duration CHECK (duration_minutes > 0)
);

-- ============================================================================
-- Table: mock_interview_problems
-- Purpose: Problems assigned to mock interviews (2-3 problems typically)
-- ============================================================================
CREATE TABLE IF NOT EXISTS interviews.mock_interview_problems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_id UUID NOT NULL,
    problem_id UUID NOT NULL,
    problem_order INTEGER NOT NULL, -- Order in interview
    time_limit_minutes INTEGER, -- Time limit for this problem
    is_required BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_interview_problem_interview FOREIGN KEY (interview_id) 
        REFERENCES interviews.mock_interviews(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_interview_problem_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT uq_interview_problem_order UNIQUE (interview_id, problem_order)
);

-- ============================================================================
-- Table: user_mock_interviews
-- Purpose: User's mock interview sessions
-- ============================================================================
CREATE TABLE IF NOT EXISTS interviews.user_mock_interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    interview_id UUID NOT NULL,
    session_status VARCHAR(50) DEFAULT 'not_started', -- not_started, in_progress, completed, abandoned
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    duration_minutes INTEGER, -- Actual duration
    problems_solved INTEGER DEFAULT 0,
    total_problems INTEGER,
    performance_rating DECIMAL(3, 2), -- 1.0 to 5.0
    overall_score DECIMAL(5, 2), -- 0-100
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_user_interview_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_user_interview_interview FOREIGN KEY (interview_id) 
        REFERENCES interviews.mock_interviews(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_session_status CHECK (session_status IN ('not_started', 'in_progress', 'completed', 'abandoned')),
    CONSTRAINT chk_performance_rating CHECK (performance_rating IS NULL OR (performance_rating >= 1.0 AND performance_rating <= 5.0)),
    CONSTRAINT chk_overall_score CHECK (overall_score IS NULL OR (overall_score >= 0.0 AND overall_score <= 100.0)),
    CONSTRAINT chk_problems_solved CHECK (problems_solved >= 0 AND (total_problems IS NULL OR problems_solved <= total_problems))
);

-- ============================================================================
-- Table: mock_interview_submissions
-- Purpose: Submissions made during mock interviews
-- ============================================================================
CREATE TABLE IF NOT EXISTS interviews.mock_interview_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_interview_id UUID NOT NULL,
    problem_id UUID NOT NULL,
    submission_id UUID NOT NULL, -- Foreign key to submissions.submissions.id
    problem_order INTEGER NOT NULL,
    time_taken_minutes INTEGER,
    is_solved BOOLEAN DEFAULT false,
    code_quality_score DECIMAL(5, 2), -- AI assessment
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_interview_submission_session FOREIGN KEY (user_interview_id) 
        REFERENCES interviews.user_mock_interviews(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_interview_submission_problem FOREIGN KEY (problem_id) 
        REFERENCES problems.problems(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_interview_submission_submission FOREIGN KEY (submission_id) 
        REFERENCES submissions.submissions(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_code_quality_score CHECK (code_quality_score IS NULL OR (code_quality_score >= 0.0 AND code_quality_score <= 100.0))
);

-- ============================================================================
-- Table: mock_interview_feedback
-- Purpose: Interview feedback and recommendations
-- ============================================================================
CREATE TABLE IF NOT EXISTS interviews.mock_interview_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_interview_id UUID NOT NULL UNIQUE,
    performance_summary TEXT,
    strengths TEXT[], -- Array of strengths
    areas_of_improvement TEXT[], -- Array of improvement areas
    recommended_problems UUID[], -- Array of problem IDs
    recommended_topics TEXT[],
    interview_report JSONB, -- Detailed report data
    feedback_generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_feedback_interview FOREIGN KEY (user_interview_id) 
        REFERENCES interviews.user_mock_interviews(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);

-- ============================================================================
-- Indexes for Interviews Schema
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_mock_interviews_type ON interviews.mock_interviews(interview_type);
CREATE INDEX IF NOT EXISTS idx_mock_interviews_company ON interviews.mock_interviews(company_id) WHERE company_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_mock_interviews_active ON interviews.mock_interviews(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_mock_interviews_user ON interviews.user_mock_interviews(user_id);
CREATE INDEX IF NOT EXISTS idx_user_mock_interviews_status ON interviews.user_mock_interviews(session_status);
CREATE INDEX IF NOT EXISTS idx_user_mock_interviews_completed ON interviews.user_mock_interviews(user_id, session_status) WHERE session_status = 'completed';
CREATE INDEX IF NOT EXISTS idx_mock_interview_submissions_session ON interviews.mock_interview_submissions(user_interview_id);

-- ============================================================================
-- Triggers for Interviews Schema
-- ============================================================================

DROP TRIGGER IF EXISTS update_mock_interviews_updated_at ON interviews.mock_interviews;
CREATE TRIGGER update_mock_interviews_updated_at
    BEFORE UPDATE ON interviews.mock_interviews
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_mock_interviews_updated_at ON interviews.user_mock_interviews;
CREATE TRIGGER update_user_mock_interviews_updated_at
    BEFORE UPDATE ON interviews.user_mock_interviews
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- ============================================================================
-- Grant Permissions for Interviews Schema
-- ============================================================================

GRANT ALL PRIVILEGES ON SCHEMA interviews TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA interviews TO postgres;

-- ============================================================================
-- Comments for Interviews Tables
-- ============================================================================

COMMENT ON SCHEMA interviews IS 'Mock interview system for interview preparation';
COMMENT ON TABLE interviews.mock_interviews IS 'Mock interview definitions with problem sets';
COMMENT ON TABLE interviews.mock_interview_problems IS 'Problems assigned to mock interviews';
COMMENT ON TABLE interviews.user_mock_interviews IS 'User mock interview sessions and performance';
COMMENT ON TABLE interviews.mock_interview_submissions IS 'Submissions made during mock interviews';
COMMENT ON TABLE interviews.mock_interview_feedback IS 'Interview feedback, recommendations, and performance analysis';

-- ============================================================================
-- Schema: ratings
-- Description: User rating and ranking system (LeetCode-style)
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS ratings;
SET search_path TO ratings, users, contests, problems, public;

-- ============================================================================
-- Table: user_ratings
-- Purpose: User rating system (ELO-based or custom)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.user_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE, -- One rating record per user
    current_rating INTEGER DEFAULT 1500, -- Current rating (ELO-style)
    peak_rating INTEGER DEFAULT 1500, -- Highest rating achieved
    rating_category VARCHAR(50) DEFAULT 'overall', -- overall, contest, problem_solving
    division VARCHAR(50) DEFAULT 'Bronze', -- Bronze, Silver, Gold, Platinum, Diamond, Master (based on rating)
    contests_participated INTEGER DEFAULT 0,
    contests_won INTEGER DEFAULT 0,
    best_rank INTEGER, -- Best rank achieved in any contest
    average_rank DECIMAL(10, 2),
    rating_change INTEGER DEFAULT 0, -- Last rating change
    last_rating_update TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_rating_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rating_category CHECK (rating_category IN ('overall', 'contest', 'problem_solving', 'weekly', 'monthly')),
    CONSTRAINT chk_division CHECK (division IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master')),
    CONSTRAINT chk_current_rating CHECK (current_rating >= 0),
    CONSTRAINT chk_peak_rating CHECK (peak_rating >= current_rating),
    CONSTRAINT chk_contests CHECK (contests_participated >= 0 AND contests_won >= 0 AND contests_won <= contests_participated)
);

-- ============================================================================
-- Table: rating_history
-- Purpose: Rating changes tracking and history
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.rating_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    contest_id UUID, -- Foreign key to contests.contests.id (if rating change from contest)
    old_rating INTEGER NOT NULL,
    new_rating INTEGER NOT NULL,
    rating_change INTEGER NOT NULL, -- new_rating - old_rating
    rating_category VARCHAR(50) DEFAULT 'overall',
    change_reason VARCHAR(100), -- contest_participation, problem_solved, admin_adjustment
    division_before VARCHAR(50),
    division_after VARCHAR(50),
    rank_before INTEGER,
    rank_after INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_rating_history_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_rating_history_contest FOREIGN KEY (contest_id) 
        REFERENCES contests.contests(id) 
        ON DELETE SET NULL 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rating_category CHECK (rating_category IN ('overall', 'contest', 'problem_solving', 'weekly', 'monthly')),
    CONSTRAINT chk_division_before CHECK (division_before IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master')),
    CONSTRAINT chk_division_after CHECK (division_after IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master')),
    CONSTRAINT chk_change_reason CHECK (change_reason IN ('contest_participation', 'problem_solved', 'admin_adjustment', 'system_calculation'))
);

-- ============================================================================
-- Table: global_leaderboard
-- Purpose: Global leaderboard (all-time rankings)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.global_leaderboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    rank INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    problems_solved INTEGER DEFAULT 0,
    contests_participated INTEGER DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    division VARCHAR(50) DEFAULT 'Bronze',
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_leaderboard_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rank CHECK (rank > 0),
    CONSTRAINT chk_division CHECK (division IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Master'))
);

-- ============================================================================
-- Table: weekly_leaderboard
-- Purpose: Weekly leaderboard rankings
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.weekly_leaderboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    week_start_date DATE NOT NULL, -- Monday of the week
    week_end_date DATE NOT NULL, -- Sunday of the week
    rank INTEGER NOT NULL,
    problems_solved INTEGER DEFAULT 0,
    contests_participated INTEGER DEFAULT 0,
    points_earned INTEGER DEFAULT 0,
    rating_change INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_weekly_leaderboard_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rank CHECK (rank > 0),
    CONSTRAINT chk_week_dates CHECK (week_end_date >= week_start_date),
    CONSTRAINT uq_user_week UNIQUE (user_id, week_start_date)
);

-- ============================================================================
-- Table: monthly_leaderboard
-- Purpose: Monthly leaderboard rankings
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.monthly_leaderboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    year INTEGER NOT NULL,
    month INTEGER NOT NULL, -- 1-12
    rank INTEGER NOT NULL,
    problems_solved INTEGER DEFAULT 0,
    contests_participated INTEGER DEFAULT 0,
    points_earned INTEGER DEFAULT 0,
    rating_change INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_monthly_leaderboard_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rank CHECK (rank > 0),
    CONSTRAINT chk_month CHECK (month >= 1 AND month <= 12),
    CONSTRAINT chk_year CHECK (year >= 2020),
    CONSTRAINT uq_user_month UNIQUE (user_id, year, month)
);

-- ============================================================================
-- Table: topic_wise_leaderboard
-- Purpose: Topic-wise leaderboard (Arrays, Trees, DP, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.topic_wise_leaderboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    category_id UUID NOT NULL, -- Foreign key to problems.problem_categories.id
    rank INTEGER NOT NULL,
    problems_solved INTEGER DEFAULT 0,
    accuracy DECIMAL(5, 2) DEFAULT 0.00, -- Percentage
    average_time_minutes INTEGER,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_topic_leaderboard_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_topic_leaderboard_category FOREIGN KEY (category_id) 
        REFERENCES problems.problem_categories(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rank CHECK (rank > 0),
    CONSTRAINT chk_accuracy CHECK (accuracy >= 0.00 AND accuracy <= 100.00),
    CONSTRAINT uq_user_topic UNIQUE (user_id, category_id)
);

-- ============================================================================
-- Table: language_wise_leaderboard
-- Purpose: Language-wise leaderboard (Python, Java, C++, etc.)
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.language_wise_leaderboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    language VARCHAR(50) NOT NULL, -- Python, Java, C++, JavaScript, Go, Rust
    rank INTEGER NOT NULL,
    problems_solved INTEGER DEFAULT 0,
    submissions_count INTEGER DEFAULT 0,
    acceptance_rate DECIMAL(5, 2) DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_language_leaderboard_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_language CHECK (language IN ('Python', 'Java', 'C++', 'JavaScript', 'Go', 'Rust', 'C#')),
    CONSTRAINT chk_rank CHECK (rank > 0),
    CONSTRAINT chk_acceptance_rate CHECK (acceptance_rate >= 0.00 AND acceptance_rate <= 100.00),
    CONSTRAINT uq_user_language UNIQUE (user_id, language)
);

-- ============================================================================
-- Table: contest_rating_changes
-- Purpose: Contest-specific rating changes
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.contest_rating_changes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contest_id UUID NOT NULL,
    user_id UUID NOT NULL,
    old_rating INTEGER NOT NULL,
    new_rating INTEGER NOT NULL,
    rating_change INTEGER NOT NULL,
    rank_in_contest INTEGER,
    problems_solved INTEGER DEFAULT 0,
    penalty_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraints
    CONSTRAINT fk_contest_rating_contest FOREIGN KEY (contest_id) 
        REFERENCES contests.contests(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    CONSTRAINT fk_contest_rating_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rank CHECK (rank_in_contest IS NULL OR rank_in_contest > 0),
    CONSTRAINT uq_contest_user_rating UNIQUE (contest_id, user_id)
);

-- ============================================================================
-- Indexes for Ratings Schema
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_user_ratings_user ON ratings.user_ratings(user_id);
CREATE INDEX IF NOT EXISTS idx_user_ratings_rating ON ratings.user_ratings(current_rating DESC);
CREATE INDEX IF NOT EXISTS idx_user_ratings_division ON ratings.user_ratings(division);
CREATE INDEX IF NOT EXISTS idx_rating_history_user ON ratings.rating_history(user_id);
CREATE INDEX IF NOT EXISTS idx_rating_history_contest ON ratings.rating_history(contest_id) WHERE contest_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_rating_history_created_at ON ratings.rating_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_global_leaderboard_rank ON ratings.global_leaderboard(rank);
CREATE INDEX IF NOT EXISTS idx_global_leaderboard_rating ON ratings.global_leaderboard(rating DESC);
CREATE INDEX IF NOT EXISTS idx_weekly_leaderboard_week ON ratings.weekly_leaderboard(week_start_date DESC, rank);
CREATE INDEX IF NOT EXISTS idx_weekly_leaderboard_user ON ratings.weekly_leaderboard(user_id);
CREATE INDEX IF NOT EXISTS idx_monthly_leaderboard_month ON ratings.monthly_leaderboard(year DESC, month DESC, rank);
CREATE INDEX IF NOT EXISTS idx_monthly_leaderboard_user ON ratings.monthly_leaderboard(user_id);
CREATE INDEX IF NOT EXISTS idx_topic_leaderboard_category ON ratings.topic_wise_leaderboard(category_id, rank);
CREATE INDEX IF NOT EXISTS idx_topic_leaderboard_user ON ratings.topic_wise_leaderboard(user_id);
CREATE INDEX IF NOT EXISTS idx_language_leaderboard_language ON ratings.language_wise_leaderboard(language, rank);
CREATE INDEX IF NOT EXISTS idx_language_leaderboard_user ON ratings.language_wise_leaderboard(user_id);
CREATE INDEX IF NOT EXISTS idx_contest_rating_contest ON ratings.contest_rating_changes(contest_id);
CREATE INDEX IF NOT EXISTS idx_contest_rating_user ON ratings.contest_rating_changes(user_id);

-- ============================================================================
-- Triggers for Ratings Schema
-- ============================================================================

DROP TRIGGER IF EXISTS update_user_ratings_updated_at ON ratings.user_ratings;
CREATE TRIGGER update_user_ratings_updated_at
    BEFORE UPDATE ON ratings.user_ratings
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

DROP TRIGGER IF EXISTS update_weekly_leaderboard_updated_at ON ratings.weekly_leaderboard;
CREATE TRIGGER update_weekly_leaderboard_updated_at
    BEFORE UPDATE ON ratings.weekly_leaderboard
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

DROP TRIGGER IF EXISTS update_monthly_leaderboard_updated_at ON ratings.monthly_leaderboard;
CREATE TRIGGER update_monthly_leaderboard_updated_at
    BEFORE UPDATE ON ratings.monthly_leaderboard
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- ============================================================================
-- Grant Permissions for Ratings Schema
-- ============================================================================

GRANT ALL PRIVILEGES ON SCHEMA ratings TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ratings TO postgres;

-- ============================================================================
-- Comments for Ratings Tables
-- ============================================================================

COMMENT ON SCHEMA ratings IS 'User rating and ranking system (LeetCode-style)';
COMMENT ON TABLE ratings.user_ratings IS 'User rating system with ELO-based ratings and divisions';
COMMENT ON TABLE ratings.rating_history IS 'Rating changes tracking and history for graphs';
COMMENT ON TABLE ratings.global_leaderboard IS 'Global all-time leaderboard rankings';
COMMENT ON TABLE ratings.weekly_leaderboard IS 'Weekly leaderboard rankings';
COMMENT ON TABLE ratings.monthly_leaderboard IS 'Monthly leaderboard rankings';
COMMENT ON TABLE ratings.topic_wise_leaderboard IS 'Topic-wise leaderboard (Arrays, Trees, DP, etc.)';
COMMENT ON TABLE ratings.language_wise_leaderboard IS 'Language-wise leaderboard (Python, Java, C++, etc.)';
COMMENT ON TABLE ratings.contest_rating_changes IS 'Contest-specific rating changes';

-- ============================================================================
-- Table: country_leaderboard
-- Purpose: Country/region-wise leaderboard
-- ============================================================================
CREATE TABLE IF NOT EXISTS ratings.country_leaderboard (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    country VARCHAR(100) NOT NULL,
    rank INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    problems_solved INTEGER DEFAULT 0,
    contests_participated INTEGER DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_country_leaderboard_user FOREIGN KEY (user_id) 
        REFERENCES users.users_credentials(id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE,
    
    -- Constraints
    CONSTRAINT chk_rank CHECK (rank > 0),
    CONSTRAINT uq_user_country UNIQUE (user_id, country)
);

-- ============================================================================
-- Indexes for country_leaderboard
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_country_leaderboard_country ON ratings.country_leaderboard(country, rank);
CREATE INDEX IF NOT EXISTS idx_country_leaderboard_user ON ratings.country_leaderboard(user_id);

-- ============================================================================
-- Indexes for contest_announcements
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_contest_announcements_contest ON contests.contest_announcements(contest_id);
CREATE INDEX IF NOT EXISTS idx_contest_announcements_pinned ON contests.contest_announcements(contest_id, is_pinned) WHERE is_pinned = true;
CREATE INDEX IF NOT EXISTS idx_contest_announcements_created_at ON contests.contest_announcements(created_at DESC);

-- ============================================================================
-- Trigger for contest_announcements
-- ============================================================================
DROP TRIGGER IF EXISTS update_contest_announcements_updated_at ON contests.contest_announcements;
CREATE TRIGGER update_contest_announcements_updated_at
    BEFORE UPDATE ON contests.contest_announcements
    FOR EACH ROW
    EXECUTE FUNCTION users.update_updated_at_column();

-- ============================================================================
-- Grant Permissions for contest_announcements
-- ============================================================================
GRANT ALL PRIVILEGES ON contests.contest_announcements TO postgres;

-- ============================================================================
-- Comments for contest_announcements and country_leaderboard
-- ============================================================================
COMMENT ON TABLE contests.contest_announcements IS 'Contest announcements and updates';
COMMENT ON TABLE ratings.country_leaderboard IS 'Country/region-wise leaderboard rankings';





-- ============================================================================
-- AI-ERA TABLES (Feature Spec 2026+)
-- ============================================================================

-- 1. learning.hint_requests
CREATE TABLE IF NOT EXISTS learning.hint_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    problem_id UUID NOT NULL,
    level INT NOT NULL CHECK (level BETWEEN 1 AND 4),
    hint_text TEXT,
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    solved_after BOOLEAN DEFAULT FALSE
);
CREATE INDEX IF NOT EXISTS idx_hint_requests_user ON learning.hint_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_hint_requests_problem ON learning.hint_requests(problem_id);

-- 2. learning.explain_attempts
CREATE TABLE IF NOT EXISTS learning.explain_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    problem_id UUID NOT NULL,
    approach_text TEXT NOT NULL,
    data_structure VARCHAR(100),
    estimated_time VARCHAR(50),
    estimated_space VARCHAR(50),
    scores JSONB NOT NULL DEFAULT '{}',
    feedback TEXT,
    follow_up_questions JSONB NOT NULL DEFAULT '[]',
    follow_up_answers JSONB NOT NULL DEFAULT '[]',
    passed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_explain_attempts_user ON learning.explain_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_explain_attempts_problem ON learning.explain_attempts(problem_id);

-- 3. learning.bug_hunt_challenges
CREATE TABLE IF NOT EXISTS learning.bug_hunt_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    buggy_code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL DEFAULT 'JavaScript',
    bug_category VARCHAR(100) NOT NULL,
    reference_failing_input TEXT NOT NULL,
    sample_tests JSONB NOT NULL DEFAULT '[]',
    hidden_tests JSONB NOT NULL DEFAULT '[]',
    reference_solution TEXT,
    difficulty VARCHAR(20) DEFAULT 'Medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. learning.bug_hunt_attempts
CREATE TABLE IF NOT EXISTS learning.bug_hunt_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    challenge_id UUID NOT NULL REFERENCES learning.bug_hunt_challenges(id) ON DELETE CASCADE,
    adversarial_input TEXT NOT NULL,
    fixed_code TEXT NOT NULL,
    selected_category VARCHAR(100),
    explanation TEXT,
    score INT NOT NULL DEFAULT 0,
    is_successful BOOLEAN DEFAULT FALSE,
    test_results JSONB DEFAULT '{}',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_bug_hunt_attempts_user ON learning.bug_hunt_attempts(user_id);

-- 5. learning.adversarial_tests
CREATE TABLE IF NOT EXISTS learning.adversarial_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    problem_id UUID NOT NULL,
    test_input TEXT NOT NULL,
    failed_references JSONB NOT NULL DEFAULT '[]',
    passed_correct_solution BOOLEAN DEFAULT TRUE,
    is_valuable BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_adversarial_tests_problem ON learning.adversarial_tests(problem_id);

-- 6. submissions.complexity_measurements
CREATE TABLE IF NOT EXISTS submissions.complexity_measurements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID,
    user_id UUID,
    problem_id UUID,
    measured_class VARCHAR(50) NOT NULL,
    stated_class VARCHAR(50),
    sample_sizes JSONB NOT NULL DEFAULT '[]',
    verdict VARCHAR(50) NOT NULL DEFAULT 'matches',
    explanation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_complexity_measurements_user ON submissions.complexity_measurements(user_id);


-- ============================================================================
-- AI CONTENT PIPELINE SCHEMA ADDITIONS
-- Section 7 of docs/ai-content-pipeline.md
-- ============================================================================

-- 1. problems.content_generation_runs
CREATE TABLE IF NOT EXISTS problems.content_generation_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES problems.problem_categories(id) ON DELETE SET NULL,
    difficulty_level VARCHAR(20) NOT NULL,
    template VARCHAR(50) DEFAULT 'classic',
    status VARCHAR(20) NOT NULL DEFAULT 'queued',
    provider VARCHAR(50) DEFAULT 'gemini',
    model VARCHAR(100),
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    estimated_cost_usd DECIMAL(10,4) DEFAULT 0.0000,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);
CREATE INDEX IF NOT EXISTS idx_gen_runs_status ON problems.content_generation_runs(status);
CREATE INDEX IF NOT EXISTS idx_gen_runs_category ON problems.content_generation_runs(category_id);

-- 2. problems.content_reference_solutions
CREATE TABLE IF NOT EXISTS problems.content_reference_solutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL REFERENCES problems.problems(id) ON DELETE CASCADE,
    kind VARCHAR(20) NOT NULL,
    language VARCHAR(20) NOT NULL,
    source_code TEXT NOT NULL,
    verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ref_solutions_problem ON problems.content_reference_solutions(problem_id);

-- 3. problems.content_review_actions
CREATE TABLE IF NOT EXISTS problems.content_review_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    problem_id UUID NOT NULL REFERENCES problems.problems(id) ON DELETE CASCADE,
    reviewer_id UUID REFERENCES users.users_credentials(id) ON DELETE SET NULL,
    action VARCHAR(20) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_review_actions_problem ON problems.content_review_actions(problem_id);
