-- Administrative migration (round three, 2026-10-30): poem ids 13-24.
-- Widens every poem_id CHECK from 1..12 to 1..24. It only relaxes limits, so it
-- is backward compatible: rows and code for poems 1-12 are unaffected, and the
-- current release keeps working before and after it runs.
--
-- Run it on the Guangzhou database BEFORE deploying the round-three release
-- (otherwise saves for poems 13-24 fail the old CHECK and return 503):
--   sudo -u postgres psql -X -v ON_ERROR_STOP=1 -d <DB_NAME from app.env> -f deploy/round3-poem-ids.sql
-- Safe to run more than once. Never executed by an HTTP handler.
--
-- Tables with a poem_id CHECK (found in deploy/research-schema.sql and in the
-- lazily created schemas in api/):
--   research_events   (deploy/research-schema.sql)        research_events_poem_id_check
--   school_recordings (api/_lib/school-recordings.cjs)    school_recordings_poem_id_check
-- student_data.poem_id (api/_lib/db.js) has no CHECK; chat_topics, chat quota,
-- weekly_reports, teacher_* and speech_input_usage have no poem_id column.
--
-- Any older CHECK on poem_id (whatever it was named when 1..6 became 1..12) is
-- dropped first. The new CHECK is added NOT VALID and validated separately, so
-- the scan of existing rows does not block pupils' writes.
BEGIN;
DO $$
DECLARE t text; c record;
BEGIN
  FOREACH t IN ARRAY ARRAY['research_events','school_recordings'] LOOP
    IF to_regclass(t) IS NULL THEN CONTINUE; END IF;
    FOR c IN SELECT conname FROM pg_constraint
        WHERE conrelid = to_regclass(t) AND contype = 'c' AND pg_get_constraintdef(oid) ~ '\mpoem_id\M' LOOP
      EXECUTE format('ALTER TABLE %I DROP CONSTRAINT IF EXISTS %I', t, c.conname);
    END LOOP;
    EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I CHECK (poem_id BETWEEN 1 AND 24) NOT VALID', t, t || '_poem_id_check');
  END LOOP;
END $$;
COMMIT;

DO $$
BEGIN
  IF to_regclass('research_events') IS NOT NULL THEN ALTER TABLE research_events VALIDATE CONSTRAINT research_events_poem_id_check; END IF;
  IF to_regclass('school_recordings') IS NOT NULL THEN ALTER TABLE school_recordings VALIDATE CONSTRAINT school_recordings_poem_id_check; END IF;
END $$;

-- Check: both lines should read CHECK (((poem_id >= 1) AND (poem_id <= 24))).
SELECT conrelid::regclass AS table_name, conname, pg_get_constraintdef(oid) AS definition, convalidated
  FROM pg_constraint WHERE contype = 'c' AND pg_get_constraintdef(oid) ~ '\mpoem_id\M'
  ORDER BY 1, 2;
