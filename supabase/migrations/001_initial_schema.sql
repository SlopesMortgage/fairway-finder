CREATE TABLE courses (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT NOT NULL,
  slug                TEXT UNIQUE NOT NULL,
  county              TEXT NOT NULL CHECK (county IN (
                        'utah_county','salt_lake_county',
                        'davis_county','washington_county')),
  city                TEXT NOT NULL,
  type                TEXT NOT NULL CHECK (type IN (
                        'public','municipal','semi_private','private')),
  holes               INTEGER NOT NULL DEFAULT 18,
  par                 INTEGER,
  yardage             INTEGER,
  address             TEXT,
  booking_platform    TEXT,
  booking_url         TEXT,
  tee_time_feed_url   TEXT,
  phone               TEXT,
  website             TEXT,
  logo_url            TEXT,
  cover_image_url     TEXT,
  is_active           BOOLEAN DEFAULT true,
  data_tier           INTEGER DEFAULT 3 CHECK (data_tier IN (1,2,3)),
  created_at          TIMESTAMPTZ DEFAULT now(),
  updated_at          TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE tee_times (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id           UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  tee_date            DATE NOT NULL,
  tee_time            TIME NOT NULL,
  holes               INTEGER NOT NULL DEFAULT 18,
  spots_available     INTEGER NOT NULL DEFAULT 0,
  spots_total         INTEGER NOT NULL DEFAULT 4,
  price_per_player    NUMERIC(8,2),
  booking_url         TEXT,
  source_tier         INTEGER NOT NULL DEFAULT 3 CHECK (source_tier IN (1,2,3)),
  fetched_at          TIMESTAMPTZ DEFAULT now(),
  UNIQUE(course_id, tee_date, tee_time, holes)
);

CREATE INDEX idx_tee_times_date ON tee_times(tee_date);
CREATE INDEX idx_tee_times_course_date ON tee_times(course_id, tee_date);
CREATE INDEX idx_tee_times_fetched_at ON tee_times(fetched_at);
CREATE INDEX idx_courses_county ON courses(county);
CREATE INDEX idx_courses_active ON courses(is_active);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE tee_times ENABLE ROW LEVEL SECURITY;

-- Public read only. There is intentionally NO write policy: the anon key
-- cannot write. In Phase 2 the cron/refresh writer uses the service-role
-- key (which bypasses RLS) server-side only. Never add an anon write policy.
CREATE POLICY "Public read courses"
  ON courses FOR SELECT USING (true);

CREATE POLICY "Public read tee_times"
  ON tee_times FOR SELECT USING (true);
