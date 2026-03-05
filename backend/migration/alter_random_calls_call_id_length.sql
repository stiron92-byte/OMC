-- Alter random_calls.call_id length to VARCHAR(64)
-- MySQL / MariaDB syntax assumed

ALTER TABLE `random_calls`
  MODIFY COLUMN `call_id` VARCHAR(64) NOT NULL;


