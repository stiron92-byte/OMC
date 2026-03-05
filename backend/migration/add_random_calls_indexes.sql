-- Add helpful indexes for random_calls lookups and status queries
CREATE INDEX IF NOT EXISTS idx_random_calls_user1 ON random_calls (user1_code);
CREATE INDEX IF NOT EXISTS idx_random_calls_user2 ON random_calls (user2_code);
CREATE INDEX IF NOT EXISTS idx_random_calls_status ON random_calls (call_status);
CREATE INDEX IF NOT EXISTS idx_random_calls_created_at ON random_calls (created_at);


