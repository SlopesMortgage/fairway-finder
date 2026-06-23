CREATE TABLE fetch_runs (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id    UUID NOT NULL REFERENCES courses(id),
  ran_at       TIMESTAMPTZ DEFAULT now(),
  http_status  INTEGER,
  rows_upserted INTEGER NOT NULL DEFAULT 0,
  ok           BOOLEAN NOT NULL,
  error        TEXT
);

CREATE INDEX idx_fetch_runs_course_ran ON fetch_runs(course_id, ran_at DESC);

ALTER TABLE fetch_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read fetch_runs" ON fetch_runs FOR SELECT USING (true);
