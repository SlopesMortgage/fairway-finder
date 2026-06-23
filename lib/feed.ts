import 'server-only'
import { createClient } from '@/lib/supabase/server'
import type { County } from '@/lib/types'

export interface FeedParams {
  date: string
  county: County | null
  courseIds: string[] | null // null = no explicit selection; [] = none selected
  holes: 9 | 18 | null
  players: number
  timeOfDay: 'morning' | 'afternoon' | 'evening' | null
}

export interface CourseInfo {
  id: string
  name: string
  city: string
  county: County
  booking_url: string | null
  website: string | null
}

export interface TeeTimeRow {
  id: string
  course_id: string
  tee_date: string
  tee_time: string
  holes: number
  spots_available: number
  spots_total: number
  price_per_player: number | null
  booking_url: string | null
  fetched_at: string
}

export interface CourseGroup {
  course: CourseInfo
  teeTimes: TeeTimeRow[]
  lastFetchedAt: string | null
}

export interface FeedResult {
  groups: CourseGroup[]
  selectedCourses: CourseInfo[] // all "in-scope" courses, including those with no data
  totalSlots: number
}

const VALID_COUNTIES: County[] = [
  'utah_county',
  'salt_lake_county',
  'davis_county',
  'washington_county',
  'wasatch_county',
  'weber_county',
]

export function parseFeedParams(
  searchParams: Record<string, string | string[] | undefined>
): FeedParams {
  const todayUtc = new Date().toISOString().slice(0, 10)
  const maxDate = new Date()
  maxDate.setDate(maxDate.getDate() + 10)
  const maxDateStr = maxDate.toISOString().slice(0, 10)

  const rawDate = typeof searchParams.date === 'string' ? searchParams.date : todayUtc
  const date = rawDate >= todayUtc && rawDate <= maxDateStr ? rawDate : todayUtc

  const rawCounty = typeof searchParams.county === 'string' ? searchParams.county : null
  const county =
    rawCounty && (VALID_COUNTIES as string[]).includes(rawCounty)
      ? (rawCounty as County)
      : null

  // undefined = param absent (all); '' = param present but empty (none); 'id1,id2' = explicit
  const rawCourses =
    typeof searchParams.courses === 'string' ? searchParams.courses : undefined
  const courseIds =
    rawCourses === undefined ? null : rawCourses.split(',').filter(Boolean)

  const rawHoles = typeof searchParams.holes === 'string' ? searchParams.holes : null
  const holes = rawHoles === '9' ? 9 : rawHoles === '18' ? 18 : null

  const rawPlayers =
    typeof searchParams.players === 'string' ? parseInt(searchParams.players, 10) : 1
  const players = [1, 2, 3, 4].includes(rawPlayers) ? rawPlayers : 1

  const rawTime = typeof searchParams.time === 'string' ? searchParams.time : null
  const timeOfDay =
    rawTime === 'morning' || rawTime === 'afternoon' || rawTime === 'evening'
      ? rawTime
      : null

  return { date, county, courseIds, holes, players, timeOfDay }
}

async function queryCourses(
  supabase: ReturnType<typeof createClient>,
  filter: { county?: County; ids?: string[] }
): Promise<CourseInfo[]> {
  let q = supabase
    .from('courses')
    .select('id, name, city, county, booking_url, website')
    .eq('is_active', true)
    .order('name')
  if (filter.county) q = q.eq('county', filter.county)
  if (filter.ids) q = q.in('id', filter.ids)
  const { data } = await q
  return (data ?? []) as CourseInfo[]
}

export async function getFeedData(params: FeedParams): Promise<FeedResult> {
  const supabase = createClient()

  // ── Determine which courses are "in scope" ──────────────────────────────
  let selectedCourses: CourseInfo[] = []
  let activeIds: string[] | null = null // null = no course filter (show all)

  if (params.courseIds !== null && params.courseIds.length === 0) {
    // Explicitly none: get county courses for per-course empty states, bail early
    if (params.county) {
      selectedCourses = await queryCourses(supabase, { county: params.county })
    }
    return { groups: [], selectedCourses, totalSlots: 0 }
  }

  if (params.courseIds && params.courseIds.length > 0) {
    selectedCourses = await queryCourses(supabase, { ids: params.courseIds })
    activeIds = params.courseIds
  } else if (params.county) {
    selectedCourses = await queryCourses(supabase, { county: params.county })
    activeIds = selectedCourses.map((c) => c.id)
    if (activeIds.length === 0) return { groups: [], selectedCourses, totalSlots: 0 }
  }

  // ── Query tee_times ──────────────────────────────────────────────────────
  let query = supabase
    .from('tee_times')
    .select(
      'id, course_id, tee_date, tee_time, holes, spots_available, spots_total, price_per_player, booking_url, fetched_at'
    )
    .eq('tee_date', params.date)
    .order('tee_time', { ascending: true })

  if (activeIds !== null) query = query.in('course_id', activeIds)
  if (params.holes) query = query.eq('holes', params.holes)
  if (params.players > 1) query = query.gte('spots_available', params.players)
  if (params.timeOfDay === 'morning') query = query.lt('tee_time', '12:00:00')
  else if (params.timeOfDay === 'afternoon')
    query = query.gte('tee_time', '12:00:00').lt('tee_time', '16:00:00')
  else if (params.timeOfDay === 'evening') query = query.gte('tee_time', '16:00:00')

  const { data: rows } = await query
  if (!rows || rows.length === 0) return { groups: [], selectedCourses, totalSlots: 0 }

  // ── Build course lookup ──────────────────────────────────────────────────
  const resultCourseIds = Array.from(new Set(rows.map((r) => r.course_id as string)))
  let courseLookup: Map<string, CourseInfo>

  if (selectedCourses.length > 0) {
    courseLookup = new Map(selectedCourses.map((c) => [c.id, c]))
  } else {
    const courses = await queryCourses(supabase, { ids: resultCourseIds })
    courseLookup = new Map(courses.map((c) => [c.id, c]))
  }

  // ── Group by course ──────────────────────────────────────────────────────
  const groupMap = new Map<string, CourseGroup>()

  for (const row of rows) {
    const courseId = row.course_id as string
    const course = courseLookup.get(courseId)
    if (!course) continue

    if (!groupMap.has(courseId)) {
      groupMap.set(courseId, { course, teeTimes: [], lastFetchedAt: null })
    }

    const group = groupMap.get(courseId)!
    group.teeTimes.push(row as unknown as TeeTimeRow)

    const fa = row.fetched_at as string
    if (!group.lastFetchedAt || fa > group.lastFetchedAt) group.lastFetchedAt = fa
  }

  const groups = Array.from(groupMap.values()).sort((a, b) => {
    const at = a.teeTimes[0]?.tee_time ?? '99:99'
    const bt = b.teeTimes[0]?.tee_time ?? '99:99'
    return at.localeCompare(bt)
  })

  return { groups, selectedCourses, totalSlots: rows.length }
}
