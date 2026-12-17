-- Run once as the application role, in a transaction with SET LOCAL TIME ZONE 'Asia/Hong_Kong'.
-- Supply :cutoff as the server activation time and :target_display_name as the
-- exact display name of the one student receiving the conditional daily bonus.
-- The script never emits names or identifiers. Never amend score evidence.
CREATE TABLE IF NOT EXISTS reading_credit_20261217 (
  owner_id varchar(64) PRIMARY KEY,
  completed_on date NOT NULL,
  all_four_on date,
  reward_days text[] NOT NULL,
  bonus_daily smallint NOT NULL DEFAULT 0 CHECK (bonus_daily BETWEEN 0 AND 1),
  claimed_before smallint,
  through_at timestamptz NOT NULL,
  CHECK (all_four_on IS NULL OR all_four_on>=completed_on),
  CHECK ((cardinality(reward_days)=0 AND bonus_daily=0) OR all_four_on IS NOT NULL)
);
WITH cohort AS (
  SELECT document->>'epoch' ep, (document->>'resetAt')::timestamptz reset_at FROM school_auth_objects WHERE object_key='learning/student-cohort'
), pupils AS (
  SELECT 'v_'||left(encode(sha256(convert_to((a->>'id')||':'||ep,'UTF8')),'hex'),28) sid,
         reset_at,a->>'id' actor_id,a->>'researchId' rid,a->>'cls' cls,a->>'displayName' display_name
  FROM cohort,school_auth_objects d CROSS JOIN LATERAL jsonb_array_elements(d.document->'accounts') a
  WHERE d.object_key='directory/current' AND a->>'active'='true' AND a->>'role'='student' AND a->>'grade'='6'
    AND a->>'trial' IS DISTINCT FROM 'true' AND a->>'isTest' IS DISTINCT FROM 'true' AND a->>'learningScope' IS DISTINCT FROM 'all-grades'
), readings AS MATERIALIZED (
  SELECT p.sid,s.poem_id po,s.payload->>'lineIdx' li,s.updated_at::date d
  FROM pupils p JOIN student_data s ON s.student_id=p.sid AND s.cls=p.cls
  WHERE s.updated_at < :'cutoff'::timestamptz AND s.grade=6 AND s.section='reading'
    AND s.payload->>'lineScore' ~ '^-?[0-9]' AND s.payload->>'lineIdx' ~ '^[0-7]$'
    AND (s.poem_id=24 OR (s.poem_id=18 AND s.payload->>'lineIdx'<'6')
        OR (s.poem_id IN (6,12) AND s.payload->>'lineIdx'<'4'))
), first_pass AS (
  SELECT sid,po,li,min(d) d FROM readings GROUP BY sid,po,li
), blocked AS MATERIALIZED (
  SELECT DISTINCT p.sid,r.received_at::date d
  FROM research_events r JOIN pupils p ON r.research_id=p.rid
  WHERE r.received_at >= p.reset_at AND r.received_at < :'cutoff'::timestamptz AND r.poem_id=24 AND r.source='server_verified'
    AND r.record#>>'{event,operation}'='reading' AND r.record#>>'{event,type}'='provider_result'
    AND r.record#>>'{event,itemId}'='p24.l6' AND r.record#>>'{event,service,providerCode}'='4104'
), eligible AS (
  SELECT sid,max(d) FILTER (WHERE po=24) completed_on,
         CASE WHEN count(*)=21 THEN max(d) END all_four_on
  FROM first_pass GROUP BY sid HAVING count(*) FILTER (WHERE po=24)=7
    AND count(*) FILTER (WHERE po=24 AND li='6')=0
    AND EXISTS (SELECT 1 FROM blocked b WHERE b.sid=first_pass.sid)
), days AS (
  SELECT sid,d FROM readings
  UNION
  -- A pupil who actually recorded the blocked line again also practised that day.
  SELECT sid,d FROM blocked
), target AS (
  SELECT min(sid) sid FROM pupils WHERE display_name=:'target_display_name'
  HAVING count(*)=1
), entitlements AS (
  SELECT e.*,ps.claimed,
    ARRAY(SELECT d.d::text FROM days d
          WHERE d.sid=e.sid AND d.d>e.all_four_on AND d.d>=ps.chosen_at::date ORDER BY d.d) reward_days
  FROM eligible e JOIN pupils pupil USING(sid)
  LEFT JOIN pet_state ps ON ps.owner_id=e.sid AND ps.actor_id=pupil.actor_id
    AND ps.role='student' AND ps.grade=6 AND NOT ps.test_complete
    AND ps.hatched_at IS NULL AND ps.chosen_at < :'cutoff'::timestamptz
), grants AS (
  INSERT INTO reading_credit_20261217(owner_id,completed_on,all_four_on,reward_days,bonus_daily,claimed_before,through_at)
  SELECT sid,completed_on,all_four_on,reward_days,
    CASE WHEN all_four_on IS NOT NULL AND cardinality(reward_days)=0
      AND sid=(SELECT sid FROM target) AND claimed IN (0,1) THEN 1 ELSE 0 END,
    claimed,:'cutoff'::timestamptz
  FROM entitlements
  ON CONFLICT(owner_id) DO NOTHING RETURNING *
), payments AS (
  UPDATE pet_state p SET claimed=least(1+cardinality(g.reward_days)+g.bonus_daily,CASE WHEN p.choice='mystery' THEN 6 ELSE 4 END),
    updated_at=CURRENT_TIMESTAMP
  FROM grants g WHERE p.owner_id=g.owner_id AND p.role='student' AND p.grade=6 AND NOT p.test_complete
    AND p.hatched_at IS NULL AND p.claimed=g.claimed_before AND g.all_four_on IS NOT NULL
    AND p.claimed<least(1+cardinality(g.reward_days)+g.bonus_daily,CASE WHEN p.choice='mystery' THEN 6 ELSE 4 END)
  RETURNING p.claimed-g.claimed_before AS paid
)
SELECT count(*) AS credits,count(all_four_on) AS four_done,coalesce(sum(cardinality(reward_days)),0) AS daily_days,
       coalesce(sum(bonus_daily),0) AS bonus_daily,
       (SELECT count(*) FROM payments) AS pets_paid, (SELECT coalesce(sum(paid),0) FROM payments) AS awards_paid FROM grants;
