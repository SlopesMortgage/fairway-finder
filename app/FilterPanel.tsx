'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useState, useCallback, useMemo } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { formatCounty } from '@/lib/formatters'
import type { County } from '@/lib/types'
import type { CourseInfo } from '@/lib/feed'

const COUNTIES: County[] = [
  'utah_county',
  'salt_lake_county',
  'davis_county',
  'washington_county',
  'wasatch_county',
  'weber_county',
]

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}
function maxDateStr() {
  const d = new Date()
  d.setDate(d.getDate() + 10)
  return d.toISOString().slice(0, 10)
}

interface Props {
  allCourses: CourseInfo[]
  placement: 'sidebar' | 'mobile'
}

export default function FilterPanel({ allCourses, placement }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const date = searchParams.get('date') ?? todayStr()
  const county = (searchParams.get('county') ?? '') as County | ''
  const coursesParam = searchParams.get('courses') // null=all, ''=none, 'id,id'=explicit
  const holes = searchParams.get('holes') ?? ''
  const players = searchParams.get('players') ?? '1'
  const time = searchParams.get('time') ?? ''

  // null = all selected; Set = explicit selection
  const checkedIds: Set<string> | null = useMemo(() => {
    if (coursesParam === null) return null
    return new Set(coursesParam.split(',').filter(Boolean))
  }, [coursesParam])

  const isCourseChecked = (id: string) => checkedIds === null || checkedIds.has(id)
  const hasActiveFilters = !!(county || holes || time || coursesParam !== null)

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(Array.from(searchParams.entries()))
      for (const [k, v] of Object.entries(updates)) {
        if (v === null) {
          next.delete(k)
        } else {
          next.set(k, v)
        }
      }
      const qs = next.toString()
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [router, pathname, searchParams]
  )

  const toggleCourse = useCallback(
    (courseId: string) => {
      const allIds = allCourses.map((c) => c.id)
      const current = checkedIds ?? new Set(allIds)
      const next = new Set(current)
      if (next.has(courseId)) {
        next.delete(courseId)
      } else {
        next.add(courseId)
      }
      // If all are checked, remove param (back to default "all")
      const isAll = allIds.every((id) => next.has(id))
      updateParams({ courses: isAll ? null : Array.from(next).join(',') })
    },
    [checkedIds, allCourses, updateParams]
  )

  const form = (
    <div className="space-y-6">
      {/* ── Date ── */}
      <div>
        <p className="text-eyebrow mb-2">Date</p>
        <input
          type="date"
          value={date}
          min={todayStr()}
          max={maxDateStr()}
          onChange={(e) => updateParams({ date: e.target.value, courses: null })}
          className="w-full rounded-lg border px-3 h-11 text-sm"
          style={{
            borderColor: 'var(--color-border-strong)',
            fontFamily: 'var(--font-ui)',
            color: 'var(--color-deep-green)',
            background: 'var(--color-white)',
          }}
        />
      </div>

      {/* ── County ── */}
      <div>
        <p className="text-eyebrow mb-2">County</p>
        <div className="space-y-0.5">
          {(['', ...COUNTIES] as (County | '')[]).map((c) => (
            <label
              key={c}
              className="flex items-center gap-2.5 cursor-pointer rounded-md px-2 py-1.5 hover:bg-pale-green transition-colors"
              style={{ minHeight: '36px' }}
            >
              <input
                type="radio"
                name="county-filter"
                value={c}
                checked={county === c}
                onChange={() =>
                  updateParams({
                    county: c || null,
                    courses: null,
                  })
                }
                className="w-4 h-4 shrink-0"
                style={{ accentColor: 'var(--color-brand-green)' }}
              />
              <span className="text-sm" style={{ color: 'var(--color-text-body)' }}>
                {c ? formatCounty(c) : 'All Counties'}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* ── Course checkboxes (county must be selected) ── */}
      {county && allCourses.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <p className="text-eyebrow">Courses</p>
            <div className="flex gap-2 text-xs font-semibold" style={{ color: 'var(--color-brand-green)' }}>
              <button
                onClick={() => updateParams({ courses: null })}
                style={{ minHeight: 'auto', fontFamily: 'var(--font-ui)', textDecoration: 'underline' }}
              >
                All
              </button>
              <span style={{ color: 'var(--color-text-muted)' }}>·</span>
              <button
                onClick={() => updateParams({ courses: '' })}
                style={{ minHeight: 'auto', fontFamily: 'var(--font-ui)', textDecoration: 'underline' }}
              >
                None
              </button>
            </div>
          </div>
          <div className="space-y-0.5">
            {allCourses.map((course) => (
              <label
                key={course.id}
                className="flex items-start gap-2.5 cursor-pointer rounded-md px-2 py-1.5 hover:bg-pale-green transition-colors"
                style={{ minHeight: '36px' }}
              >
                <input
                  type="checkbox"
                  checked={isCourseChecked(course.id)}
                  onChange={() => toggleCourse(course.id)}
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ accentColor: 'var(--color-brand-green)' }}
                />
                <span
                  className="text-sm leading-snug"
                  style={{ color: 'var(--color-text-body)' }}
                >
                  {course.name}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* ── Holes ── */}
      <div>
        <p className="text-eyebrow mb-2">Holes</p>
        <div className="flex gap-2">
          {(['', '9', '18'] as const).map((v) => (
            <button
              key={v}
              onClick={() => updateParams({ holes: v || null })}
              className={holes === v ? 'filter-pill-active' : 'filter-pill-inactive'}
              style={{ minHeight: '36px', fontFamily: 'var(--font-ui)', fontWeight: 600 }}
            >
              {v || 'Any'}
            </button>
          ))}
        </div>
      </div>

      {/* ── Players ── */}
      <div>
        <p className="text-eyebrow mb-2">Players</p>
        <div className="flex gap-2">
          {(['1', '2', '3', '4'] as const).map((v) => (
            <button
              key={v}
              onClick={() => updateParams({ players: v === '1' ? null : v })}
              className={
                (v === '1' && players === '1') || players === v
                  ? 'filter-pill-active'
                  : 'filter-pill-inactive'
              }
              style={{ minHeight: '36px', fontFamily: 'var(--font-ui)', fontWeight: 600 }}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* ── Time of day ── */}
      <div>
        <p className="text-eyebrow mb-2">Time of Day</p>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['', 'Any'],
              ['morning', 'Morning'],
              ['afternoon', 'Afternoon'],
              ['evening', 'Evening'],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              onClick={() => updateParams({ time: v || null })}
              className={time === v ? 'filter-pill-active' : 'filter-pill-inactive'}
              style={{ minHeight: '36px', fontFamily: 'var(--font-ui)', fontWeight: 600 }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  // ── Desktop sidebar ──────────────────────────────────────────────────────
  if (placement === 'sidebar') {
    return (
      <div className="h-full overflow-y-auto py-6 px-5">
        <h2 className="text-display-sm mb-5">Filters</h2>
        {form}
      </div>
    )
  }

  // ── Mobile trigger + bottom drawer ──────────────────────────────────────
  return (
    <>
      <button
        onClick={() => setDrawerOpen(true)}
        className="inline-flex items-center gap-2 px-4 rounded-full border font-semibold text-sm"
        style={{
          minHeight: '44px',
          borderColor: 'var(--color-brand-green)',
          color: 'var(--color-brand-green)',
          fontFamily: 'var(--font-ui)',
          background: 'transparent',
        }}
        aria-label="Open filters"
      >
        <SlidersHorizontal size={15} />
        Filters
        {hasActiveFilters && (
          <span
            className="w-2 h-2 rounded-full"
            style={{ background: 'var(--color-gold)', display: 'inline-block' }}
          />
        )}
      </button>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50"
          aria-modal="true"
          role="dialog"
          aria-label="Filter options"
        >
          {/* backdrop */}
          <div
            className="absolute inset-0"
            style={{ background: 'rgba(15, 45, 26, 0.35)' }}
            onClick={() => setDrawerOpen(false)}
          />
          {/* panel */}
          <div
            className="absolute bottom-0 left-0 right-0 flex flex-col"
            style={{
              background: 'var(--color-cream)',
              borderRadius: '20px 20px 0 0',
              maxHeight: '88vh',
              boxShadow: 'var(--shadow-drawer)',
            }}
          >
            {/* handle + header */}
            <div
              className="shrink-0 flex items-center justify-between px-5 pt-4 pb-3"
              style={{ borderBottom: '1px solid var(--color-border)' }}
            >
              <div
                className="absolute left-1/2 -translate-x-1/2 top-2 w-10 h-1 rounded-full"
                style={{ background: 'var(--color-gray-400)' }}
              />
              <h2 className="text-display-sm mt-2">Filters</h2>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="flex items-center justify-center rounded-full"
                style={{
                  minHeight: '44px',
                  minWidth: '44px',
                  color: 'var(--color-slate)',
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* scrollable form */}
            <div className="overflow-y-auto px-5 pt-4 pb-4 flex-1">
              {form}
            </div>

            {/* footer */}
            <div
              className="shrink-0 px-5 pt-3 pb-6"
              style={{ borderTop: '1px solid var(--color-border)' }}
            >
              <button
                onClick={() => setDrawerOpen(false)}
                className="btn-primary w-full"
                style={{ fontSize: '18px', minHeight: '52px' }}
              >
                SHOW RESULTS
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
