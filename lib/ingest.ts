import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { adapters } from '@/lib/adapters'
import type { CourseRef } from '@/lib/adapters/types'
import coursesData from '@/lib/data/courses.json'

interface CourseEntry {
  id: string
  name: string
  platform: string
  ids: Record<string, string>
  status: string
}

export interface CourseRunResult {
  slug: string
  name: string
  date: string
  ok: boolean
  rowsUpserted: number
  httpStatus: number | null
  error?: string
}

export interface IngestionSummary {
  coursesProcessed: number
  totalRowsUpserted: number
  runs: CourseRunResult[]
  errors: string[]
  durationMs: number
}

function getDates(windowDays = 10): string[] {
  const dates: string[] = []
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  for (let i = 0; i < windowDays; i++) {
    const d = new Date(today)
    d.setUTCDate(d.getUTCDate() + i)
    dates.push(d.toISOString().slice(0, 10))
  }
  return dates
}

// Load all courses from Supabase and build a name→{uuid, bookingUrl} map.
async function buildCourseMap(
  admin: ReturnType<typeof createAdminClient>
): Promise<Map<string, { uuid: string; bookingUrl: string | null }>> {
  const { data, error } = await admin
    .from('courses')
    .select('id, name, booking_url')

  if (error || !data) throw new Error(`Failed to load courses: ${error?.message}`)

  const map = new Map<string, { uuid: string; bookingUrl: string | null }>()
  for (const row of data) {
    map.set((row.name as string).toLowerCase().trim(), {
      uuid: row.id as string,
      bookingUrl: row.booking_url as string | null,
    })
  }
  return map
}

// Process one (course, date) pair: fetch, upsert, reconcile, log.
async function processCourseDate(
  admin: ReturnType<typeof createAdminClient>,
  courseRef: CourseRef,
  supabaseUuid: string,
  bookingUrl: string | null,
  date: string
): Promise<CourseRunResult> {
  const runStart = new Date()

  const adapter = adapters[courseRef.platform]
  if (!adapter) {
    return {
      slug: courseRef.id,
      name: courseRef.name,
      date,
      ok: false,
      rowsUpserted: 0,
      httpStatus: null,
      error: `No adapter for platform: ${courseRef.platform}`,
    }
  }

  const result = await adapter(courseRef, { date })

  let rowsUpserted = 0

  if (result.ok) {
    const now = new Date().toISOString()
    const rows = result.teeTimes.map((t) => ({
      course_id: supabaseUuid,
      tee_date: t.tee_date,
      tee_time: t.tee_time,
      holes: t.holes,
      spots_available: t.spots_available,
      spots_total: t.spots_total,
      price_per_player: t.price_per_player,
      booking_url: t.booking_url ?? bookingUrl,
      source_tier: t.source_tier,
      fetched_at: now,
    }))

    if (rows.length > 0) {
      const { error: upsertErr } = await admin
        .from('tee_times')
        .upsert(rows, { onConflict: 'course_id,tee_date,tee_time,holes' })
      if (upsertErr) {
        return {
          slug: courseRef.id,
          name: courseRef.name,
          date,
          ok: false,
          rowsUpserted: 0,
          httpStatus: result.httpStatus,
          error: `Upsert failed: ${upsertErr.message}`,
        }
      }
      rowsUpserted = rows.length
    }

    // Reconcile: delete any rows for this course+date not refreshed in this run.
    await admin
      .from('tee_times')
      .delete()
      .eq('course_id', supabaseUuid)
      .eq('tee_date', date)
      .lt('fetched_at', runStart.toISOString())
  }

  // Log to fetch_runs.
  await admin.from('fetch_runs').insert({
    course_id: supabaseUuid,
    http_status: result.httpStatus,
    rows_upserted: rowsUpserted,
    ok: result.ok,
    error: result.error ?? null,
  })

  return {
    slug: courseRef.id,
    name: courseRef.name,
    date,
    ok: result.ok,
    rowsUpserted,
    httpStatus: result.httpStatus,
    error: result.error,
  }
}

export async function runIngestion(): Promise<IngestionSummary> {
  const startMs = Date.now()
  const admin = createAdminClient()

  const eligible = (coursesData as unknown as CourseEntry[]).filter((c) => {
    if (c.platform === 'foreup') return !!(c.ids.courseId && c.ids.scheduleId)
    if (c.platform === 'membersports') return !!(c.ids.clubId && c.ids.courseId)
    return false
  })

  if (eligible.length === 0) {
    return {
      coursesProcessed: 0,
      totalRowsUpserted: 0,
      runs: [],
      errors: ['No courses with adapters and complete IDs found in courses.json'],
      durationMs: Date.now() - startMs,
    }
  }

  const courseMap = await buildCourseMap(admin)
  const dates = getDates(10)
  const allRuns: CourseRunResult[] = []
  const errors: string[] = []

  // Process each course concurrently; dates are sequential within each course.
  await Promise.all(
    eligible.map(async (entry) => {
      const lookup = courseMap.get(entry.name.toLowerCase().trim())
      if (!lookup) {
        errors.push(`Course not found in Supabase: "${entry.name}"`)
        return
      }

      const courseRef: CourseRef = {
        id: lookup.uuid,
        name: entry.name,
        platform: entry.platform,
        ids: entry.ids,
        bookingUrl: lookup.bookingUrl ?? undefined,
      }

      for (const date of dates) {
        const run = await processCourseDate(
          admin,
          courseRef,
          lookup.uuid,
          lookup.bookingUrl,
          date
        )
        allRuns.push(run)
      }
    })
  )

  const totalRowsUpserted = allRuns.reduce((sum, r) => sum + r.rowsUpserted, 0)

  return {
    coursesProcessed: eligible.length,
    totalRowsUpserted,
    runs: allRuns,
    errors,
    durationMs: Date.now() - startMs,
  }
}
