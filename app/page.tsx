import { Suspense } from 'react'
import { getFeedData, parseFeedParams } from '@/lib/feed'
import type { CourseGroup, CourseInfo, TeeTimeRow } from '@/lib/feed'
import { formatTeeTime, formatPrice, formatTimeSince, formatDateLabel } from '@/lib/formatters'
import FilterPanel from './FilterPanel'

// ── Tee-time row ─────────────────────────────────────────────────────────────

function TeeTimeRowItem({
  tt,
  fallbackUrl,
}: {
  tt: TeeTimeRow
  fallbackUrl: string | null
}) {
  const bookUrl = tt.booking_url ?? fallbackUrl
  const spots = tt.spots_available
  const badgeClass = spots <= 1 ? 'badge-limited' : 'badge-available'
  const spotsLabel = spots === 1 ? '1 spot' : `${spots} spots`

  return (
    <div
      className="flex items-center gap-3 py-3 border-b last:border-0"
      style={{ borderColor: 'var(--color-border)' }}
    >
      <span className="text-tee-time shrink-0">{formatTeeTime(tt.tee_time)}</span>

      <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
        <span className="text-xs text-muted">{tt.holes}h</span>
        <span className={badgeClass}>{spotsLabel}</span>
        {tt.price_per_player != null && (
          <span className="text-sm font-semibold text-deep-green">
            {formatPrice(tt.price_per_player)}
            <span className="text-xs font-normal text-muted"> /player</span>
          </span>
        )}
      </div>

      <div className="shrink-0">
        {bookUrl ? (
          <a
            href={bookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center justify-center no-underline"
            style={{ fontSize: '16px', padding: '8px 18px', minHeight: '44px' }}
          >
            BOOK
          </a>
        ) : (
          <span className="text-xs text-muted italic">No link</span>
        )}
      </div>
    </div>
  )
}

// ── Course group with live times ──────────────────────────────────────────────

function CourseGroupCard({ group }: { group: CourseGroup }) {
  const { course, teeTimes, lastFetchedAt } = group
  return (
    <div className="card p-5 mb-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h2 className="text-display-sm" style={{ color: 'var(--color-deep-green)' }}>
            {course.name}
          </h2>
          <p className="text-sm text-muted mt-0.5">{course.city}</p>
        </div>
        {lastFetchedAt && (
          <p className="text-xs text-muted shrink-0 ml-3 mt-0.5">
            Updated {formatTimeSince(lastFetchedAt)}
          </p>
        )}
      </div>
      <div className="divider mb-1" />
      {teeTimes.map((tt) => (
        <TeeTimeRowItem key={tt.id} tt={tt} fallbackUrl={course.booking_url} />
      ))}
    </div>
  )
}

// ── Course with no live times ─────────────────────────────────────────────────

function NoDataCard({ course }: { course: CourseInfo }) {
  const checkUrl = course.booking_url ?? course.website
  return (
    <div className="card p-5 mb-4" style={{ opacity: 0.72 }}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-display-sm" style={{ color: 'var(--color-deep-green)' }}>
            {course.name}
          </h2>
          <p className="text-sm text-muted mt-0.5">{course.city}</p>
        </div>
        {checkUrl && (
          <a
            href={checkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold no-underline shrink-0 ml-3 inline-flex items-center"
            style={{
              color: 'var(--color-brand-green)',
              textDecoration: 'underline',
              minHeight: '44px',
            }}
          >
            Check availability&nbsp;→
          </a>
        )}
      </div>
      <p className="text-sm italic text-muted mt-3">No live times for this date</p>
    </div>
  )
}

// ── Global empty state ────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <p className="text-display-md mb-3" style={{ color: 'var(--color-deep-green)' }}>
        Nothing open.
      </p>
      <p className="text-muted max-w-xs leading-relaxed">
        Try a different day or loosen your filters.
      </p>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

interface Props {
  searchParams: Record<string, string | string[] | undefined>
}

export default async function HomePage({ searchParams }: Props) {
  const params = parseFeedParams(searchParams)
  const { groups, selectedCourses, totalSlots } = await getFeedData(params)

  const groupIds = new Set(groups.map((g) => g.course.id))
  const emptyStateCourses = selectedCourses.filter((c) => !groupIds.has(c.id))
  const hasResults = groups.length > 0 || emptyStateCourses.length > 0

  const dateLabel = formatDateLabel(params.date)

  return (
    <div className="flex" style={{ minHeight: 'calc(100vh - 64px)' }}>
      {/* ── Desktop sidebar ──────────────────────────────────────────── */}
      <aside
        className="hidden md:block w-[300px] shrink-0"
        style={{
          borderRight: '1px solid var(--color-border)',
          position: 'sticky',
          top: '64px',
          height: 'calc(100vh - 64px)',
          overflowY: 'auto',
        }}
      >
        <Suspense fallback={null}>
          <FilterPanel allCourses={selectedCourses} placement="sidebar" />
        </Suspense>
      </aside>

      {/* ── Main feed ───────────────────────────────────────────────── */}
      <main className="flex-1">
        {/* Mobile filter bar */}
        <div
          className="md:hidden flex items-center gap-3 px-4 py-3"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <Suspense fallback={null}>
            <FilterPanel allCourses={selectedCourses} placement="mobile" />
          </Suspense>
          {hasResults && (
            <span className="text-xs text-muted ml-auto">
              {totalSlots} slot{totalSlots !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Header row */}
        <div className="px-4 pt-4 pb-2 md:px-6 md:pt-5 flex items-baseline gap-2 flex-wrap">
          <h1 className="text-display-sm" style={{ color: 'var(--color-deep-green)' }}>
            {dateLabel}
          </h1>
          {hasResults && (
            <span className="text-sm text-muted hidden md:inline">
              — {totalSlots} slot{totalSlots !== 1 ? 's' : ''} available
            </span>
          )}
        </div>

        {/* Results */}
        <div className="px-4 pb-10 md:px-6">
          {!hasResults ? (
            <EmptyState />
          ) : (
            <>
              {groups.map((group) => (
                <CourseGroupCard key={group.course.id} group={group} />
              ))}
              {emptyStateCourses.map((course) => (
                <NoDataCard key={course.id} course={course} />
              ))}
            </>
          )}
        </div>
      </main>
    </div>
  )
}
