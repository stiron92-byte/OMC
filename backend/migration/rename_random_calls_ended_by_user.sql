-- Rename column ended_by_user_id -> ended_by_user_code (VARCHAR(8))
-- MySQL/MariaDB syntax
ALTER TABLE random_calls
  CHANGE COLUMN ended_by_user_id ended_by_user_code VARCHAR(8) NULL;

-- Optional: update any indexes or constraints if needed (kept same FK target users.user_code)
