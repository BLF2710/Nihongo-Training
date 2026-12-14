-- What the traveller wears (plain clothes, the rogue's outfit or a kimono) as a part of their look. Looks saved before
-- it wear plain clothes: the rogue's outfit and the kimono are unlocked by a first lesson (traveller.service.ts).
ALTER TABLE traveller_looks ADD COLUMN IF NOT EXISTS clothes VARCHAR(20) NOT NULL DEFAULT 'plain';
