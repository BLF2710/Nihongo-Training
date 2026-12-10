-- FSRS memory per review card (learning/fsrs.ts): stability in days and difficulty from 1 to 10. Both stay NULL until
-- FSRS schedules the card (SRS_ALGORITHM=fsrs); SM-2 clears them, and FSRS rebuilds them from the interval.
ALTER TABLE srs_cards ADD COLUMN IF NOT EXISTS stability NUMERIC(10, 4);
ALTER TABLE srs_cards ADD COLUMN IF NOT EXISTS difficulty NUMERIC(6, 4);
