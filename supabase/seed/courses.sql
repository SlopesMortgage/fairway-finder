-- ============================================================
-- Fairway Finder — Course Seed Data
-- Run this against your Supabase project after migrations
-- ============================================================

-- Schema: create this table first if not already created via migration
-- (Claude Code should run the migration file, not this block)
-- Included here for reference only:
--
-- CREATE TABLE courses (
--   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--   name TEXT NOT NULL,
--   slug TEXT UNIQUE NOT NULL,
--   county TEXT NOT NULL CHECK (county IN ('utah_county','salt_lake_county','davis_county','washington_county')),
--   city TEXT NOT NULL,
--   type TEXT NOT NULL CHECK (type IN ('public','municipal','semi_private','private')),
--   holes INTEGER NOT NULL DEFAULT 18,
--   par INTEGER,
--   booking_platform TEXT,
--   booking_url TEXT,
--   tee_time_feed_url TEXT,
--   phone TEXT,
--   website TEXT,
--   logo_url TEXT,
--   cover_image_url TEXT,
--   is_active BOOLEAN DEFAULT true,
--   data_tier INTEGER DEFAULT 3 CHECK (data_tier IN (1,2,3)),
--   created_at TIMESTAMPTZ DEFAULT now(),
--   updated_at TIMESTAMPTZ DEFAULT now()
-- );

-- ============================================================
-- UTAH COUNTY
-- ============================================================

INSERT INTO courses (name, slug, county, city, type, holes, booking_platform, booking_url, website, phone, is_active, data_tier) VALUES
(
  'Thanksgiving Point Golf Club',
  'thanksgiving-point',
  'utah_county', 'Lehi', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/10783',
  'https://www.thanksgivingpoint.com/golf',
  '801-768-7400',
  true, 1
),
(
  'The Ranches Golf Club',
  'the-ranches',
  'utah_county', 'Eagle Mountain', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/2756',
  'https://www.theranchesgolf.com',
  '801-789-7100',
  true, 1
),
(
  'Sleepy Ridge Golf Course',
  'sleepy-ridge',
  'utah_county', 'Orem', 'public', 18,
  'own_site',
  'https://www.sleepyridgegolf.com/tee-times',
  'https://www.sleepyridgegolf.com',
  '801-227-9563',
  true, 2
),
(
  'Hobble Creek Golf Course',
  'hobble-creek',
  'utah_county', 'Springville', 'municipal', 18,
  'own_site',
  'https://springvillecity.com/recreation/golf',
  'https://springvillecity.com/recreation/golf',
  '801-489-6297',
  true, 2
),
(
  'The Oaks at Spanish Fork',
  'the-oaks-spanish-fork',
  'utah_county', 'Spanish Fork', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/2757',
  'https://www.theoaksgolf.com',
  '801-798-9816',
  true, 1
),
(
  'Fox Hollow Golf Club',
  'fox-hollow',
  'utah_county', 'American Fork', 'municipal', 18,
  'own_site',
  'https://www.foxhollowgolf.net/tee-times',
  'https://www.foxhollowgolf.net',
  '801-763-7275',
  true, 2
),
(
  'Cedar Hills Golf Club',
  'cedar-hills',
  'utah_county', 'Cedar Hills', 'public', 9,
  'own_site',
  'https://cedarhillscity.org/golf',
  'https://cedarhillscity.org/golf',
  '801-785-9706',
  true, 2
),
(
  'Gladstan Golf Course',
  'gladstan',
  'utah_county', 'Payson', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/2755',
  'https://www.gladstangolf.com',
  '801-465-2549',
  true, 1
),
(
  'Saratoga Springs Golf Course',
  'saratoga-springs',
  'utah_county', 'Saratoga Springs', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/9131',
  'https://www.saratogaspringsgolf.com',
  '801-766-6100',
  true, 1
),
(
  'Provo Golf Course',
  'provo-golf',
  'utah_county', 'Provo', 'municipal', 18,
  'own_site',
  'https://www.provo.org/departments/parks-recreation/golf',
  'https://www.provo.org/golf',
  '801-852-6990',
  true, 2
),
(
  'East Bay Golf Course',
  'east-bay',
  'utah_county', 'Provo', 'municipal', 18,
  'own_site',
  'https://www.provo.org/departments/parks-recreation/golf',
  'https://www.provo.org/golf',
  '801-373-6262',
  true, 2
)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- SALT LAKE COUNTY
-- ============================================================

INSERT INTO courses (name, slug, county, city, type, holes, booking_platform, booking_url, website, phone, is_active, data_tier) VALUES
(
  'Bonneville Golf Course',
  'bonneville',
  'salt_lake_county', 'Salt Lake City', 'municipal', 18,
  'own_site',
  'https://slcgolf.com/bonneville',
  'https://slcgolf.com/bonneville',
  '801-583-9513',
  true, 2
),
(
  'Mountain Dell Golf Course',
  'mountain-dell',
  'salt_lake_county', 'Salt Lake City', 'municipal', 36,
  'own_site',
  'https://slcgolf.com/mountain-dell',
  'https://slcgolf.com/mountain-dell',
  '801-582-3812',
  true, 2
),
(
  'Nibley Park Golf Course',
  'nibley-park',
  'salt_lake_county', 'Salt Lake City', 'municipal', 9,
  'own_site',
  'https://slcgolf.com/nibley-park',
  'https://slcgolf.com/nibley-park',
  '801-483-5418',
  true, 2
),
(
  'Rose Park Golf Course',
  'rose-park',
  'salt_lake_county', 'Salt Lake City', 'municipal', 18,
  'own_site',
  'https://slcgolf.com/rose-park',
  'https://slcgolf.com/rose-park',
  '801-596-5030',
  true, 2
),
(
  'Glendale Golf Course',
  'glendale',
  'salt_lake_county', 'Salt Lake City', 'municipal', 18,
  'own_site',
  'https://slcgolf.com/glendale',
  'https://slcgolf.com/glendale',
  '801-974-2403',
  true, 2
),
(
  'Meadowbrook Golf Course',
  'meadowbrook',
  'salt_lake_county', 'Taylorsville', 'municipal', 18,
  'own_site',
  'https://www.meadowbrookgolfcourse.com/tee-times',
  'https://www.meadowbrookgolfcourse.com',
  '801-266-0097',
  true, 2
),
(
  'Murray Parkway Golf Course',
  'murray-parkway',
  'salt_lake_county', 'Murray', 'municipal', 18,
  'own_site',
  'https://www.murraycity.org/golf',
  'https://www.murraycity.org/golf',
  '801-262-4653',
  true, 2
),
(
  'Mick Riley Golf Course',
  'mick-riley',
  'salt_lake_county', 'Murray', 'municipal', 18,
  'own_site',
  'https://www.murraycity.org/golf',
  'https://www.murraycity.org/golf',
  '801-264-4653',
  true, 2
),
(
  'Riverbend Golf Course',
  'riverbend',
  'salt_lake_county', 'Sandy', 'municipal', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/2760',
  'https://www.riverbendgolfcourse.com',
  '801-253-3673',
  true, 1
),
(
  'Old Mill Golf Course',
  'old-mill',
  'salt_lake_county', 'Sandy', 'public', 9,
  'own_site',
  'https://www.oldmillgolf.com/tee-times',
  'https://www.oldmillgolf.com',
  '801-424-0653',
  true, 2
),
(
  'Stonebridge Golf Club',
  'stonebridge',
  'salt_lake_county', 'West Jordan', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/10784',
  'https://www.stonebridgegolfclub.com',
  '801-254-1200',
  true, 1
),
(
  'West Ridge Golf Course',
  'west-ridge',
  'salt_lake_county', 'West Valley City', 'municipal', 18,
  'own_site',
  'https://www.westvalleycity.org/golf',
  'https://www.westvalleycity.org/golf',
  '801-966-4653',
  true, 2
),
(
  'Birch Creek Golf Course',
  'birch-creek',
  'salt_lake_county', 'Riverton', 'public', 9,
  'own_site',
  'https://www.birchcreekgolf.com/tee-times',
  'https://www.birchcreekgolf.com',
  '801-254-0230',
  true, 2
),
(
  'Glenmoor Golf Course',
  'glenmoor',
  'salt_lake_county', 'South Jordan', 'municipal', 9,
  'own_site',
  'https://www.southjordanglenmoor.com',
  'https://www.southjordanglenmoor.com',
  '801-253-3476',
  true, 2
),
(
  'Eaglewood Golf Course',
  'eaglewood',
  'salt_lake_county', 'North Salt Lake', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/2758',
  'https://www.eaglewoodgolf.com',
  '801-299-0088',
  true, 1
),
(
  'Soldier Hollow Golf Course',
  'soldier-hollow',
  'salt_lake_county', 'Midway', 'public', 36,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/2754',
  'https://www.soldierhollow.com/golf',
  '435-654-7442',
  true, 1
)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- DAVIS COUNTY
-- ============================================================

INSERT INTO courses (name, slug, county, city, type, holes, booking_platform, booking_url, website, phone, is_active, data_tier) VALUES
(
  'Bountiful Ridge Golf Club',
  'bountiful-ridge',
  'davis_county', 'Bountiful', 'municipal', 18,
  'own_site',
  'https://www.bountifulcity.com/golf',
  'https://www.bountifulcity.com/golf',
  '801-298-6324',
  true, 2
),
(
  'Davis Park Golf Course',
  'davis-park',
  'davis_county', 'Fruit Heights', 'public', 18,
  'own_site',
  'https://www.davisparkgolf.com/tee-times',
  'https://www.davisparkgolf.com',
  '801-546-4154',
  true, 2
),
(
  'Lakeside Golf Course',
  'lakeside',
  'davis_county', 'West Bountiful', 'public', 18,
  'own_site',
  'https://www.lakesidegolfutah.com/tee-times',
  'https://www.lakesidegolfutah.com',
  '801-295-1019',
  true, 2
),
(
  'Glen Eagle Golf Course',
  'glen-eagle',
  'davis_county', 'Syracuse', 'public', 18,
  'own_site',
  'https://www.gleneaglegolfclub.com/tee-times',
  'https://www.gleneaglegolfclub.com',
  '801-825-4765',
  true, 2
),
(
  'Schneiter''s Bluff Golf Course',
  'schneiters-bluff',
  'davis_county', 'West Point', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/2762',
  'https://www.schneitersbluff.com',
  '801-773-3030',
  true, 1
),
(
  'Valley View Golf Course',
  'valley-view',
  'davis_county', 'Layton', 'municipal', 27,
  'own_site',
  'https://www.valleyviewgolfcourse.com/tee-times',
  'https://www.valleyviewgolfcourse.com',
  '801-546-1630',
  true, 2
),
(
  'Sun Hills Golf Course',
  'sun-hills',
  'davis_county', 'Layton', 'public', 18,
  'own_site',
  'https://www.sunhillsgolf.com/tee-times',
  'https://www.sunhillsgolf.com',
  '801-544-4060',
  true, 2
),
(
  'Schneiter''s Riverside Golf Course',
  'schneiters-riverside',
  'davis_county', 'West Point', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/2763',
  'https://www.schneitersriverside.com',
  '801-773-3030',
  true, 1
)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- WASHINGTON COUNTY
-- ============================================================

INSERT INTO courses (name, slug, county, city, type, holes, booking_platform, booking_url, website, phone, is_active, data_tier) VALUES
(
  'Sunbrook Golf Club',
  'sunbrook',
  'washington_county', 'St. George', 'municipal', 27,
  'own_site',
  'https://www.stgeorgecitygolf.com/sunbrook',
  'https://www.stgeorgecitygolf.com',
  '435-627-4400',
  true, 2
),
(
  'Dixie Red Hills Golf Course',
  'dixie-red-hills',
  'washington_county', 'St. George', 'municipal', 9,
  'own_site',
  'https://www.stgeorgecitygolf.com/dixie-red-hills',
  'https://www.stgeorgecitygolf.com',
  '435-627-4444',
  true, 2
),
(
  'Southgate Golf Club',
  'southgate',
  'washington_county', 'St. George', 'municipal', 18,
  'own_site',
  'https://www.stgeorgecitygolf.com/southgate',
  'https://www.stgeorgecitygolf.com',
  '435-627-4440',
  true, 2
),
(
  'St. George Golf Club',
  'st-george-golf-club',
  'washington_county', 'St. George', 'municipal', 18,
  'own_site',
  'https://www.stgeorgecitygolf.com/st-george-golf-club',
  'https://www.stgeorgecitygolf.com',
  '435-627-4404',
  true, 2
),
(
  'Coral Canyon Golf Course',
  'coral-canyon',
  'washington_county', 'Washington', 'public', 18,
  'own_site',
  'https://www.coralcanyongolf.com/tee-times',
  'https://www.coralcanyongolf.com',
  '435-688-1700',
  true, 2
),
(
  'Sand Hollow Resort',
  'sand-hollow',
  'washington_county', 'Hurricane', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/26566',
  'https://www.sandhollowresorts.com/golf',
  '435-656-4653',
  true, 1
),
(
  'Sky Mountain Golf Course',
  'sky-mountain',
  'washington_county', 'Hurricane', 'municipal', 18,
  'own_site',
  'https://www.skymountaingolf.com/tee-times',
  'https://www.skymountaingolf.com',
  '435-635-7888',
  true, 2
),
(
  'The Ledges Golf Club',
  'the-ledges',
  'washington_county', 'St. George', 'public', 18,
  'golfnow',
  'https://www.golfnow.com/tee-times/facility/13371',
  'https://www.ledgesgolfclub.com',
  '435-634-4640',
  true, 1
),
(
  'Falcon Ridge Golf Course',
  'falcon-ridge',
  'washington_county', 'St. George', 'public', 18,
  'own_site',
  'https://www.falconridgegolf.com/tee-times',
  'https://www.falconridgegolf.com',
  '435-879-2580',
  true, 2
),
(
  'Sun River Golf Course',
  'sun-river',
  'washington_county', 'St. George', 'public', 18,
  'own_site',
  'https://www.sunrivergolf.com/tee-times',
  'https://www.sunrivergolf.com',
  '435-986-2830',
  true, 2
)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- Create tee_times table for caching live availability
-- ============================================================

-- CREATE TABLE tee_times (
--   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--   course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
--   tee_date DATE NOT NULL,
--   tee_time TIME NOT NULL,
--   holes INTEGER NOT NULL DEFAULT 18,
--   spots_available INTEGER NOT NULL DEFAULT 0,
--   spots_total INTEGER NOT NULL DEFAULT 4,
--   price_per_player NUMERIC(8,2),
--   booking_url TEXT,
--   source_tier INTEGER NOT NULL DEFAULT 3,
--   fetched_at TIMESTAMPTZ DEFAULT now(),
--   UNIQUE(course_id, tee_date, tee_time, holes)
-- );

-- Indexes for common query patterns
-- CREATE INDEX idx_tee_times_date ON tee_times(tee_date);
-- CREATE INDEX idx_tee_times_course_date ON tee_times(course_id, tee_date);
-- CREATE INDEX idx_courses_county ON courses(county);
-- CREATE INDEX idx_courses_active ON courses(is_active);

-- Enable Row Level Security (all reads are public for MVP)
-- ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE tee_times ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Public read courses" ON courses FOR SELECT USING (true);
-- CREATE POLICY "Public read tee_times" ON tee_times FOR SELECT USING (true);

-- ============================================================
-- Verify seed
-- ============================================================
-- SELECT county, count(*) FROM courses GROUP BY county ORDER BY county;
-- Expected:
--   davis_county      | 8
--   salt_lake_county  | 16
--   utah_county       | 11
--   washington_county | 10
