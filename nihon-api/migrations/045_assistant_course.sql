-- The study assistant keeps each course's chats apart: a chat belongs to the course it was started on. Direct and
-- support conversations belong to none. Chats from before courses were split were all about Japanese.
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS course VARCHAR(10) CHECK (course IN ('japanese', 'english'));
UPDATE conversations SET course = 'japanese' WHERE kind = 'assistant' AND course IS NULL;
