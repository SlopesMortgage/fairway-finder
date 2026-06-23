import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import CourseCard from '@/components/CourseCard'
import CountyFilter from './CountyFilter'
import type { Course, County } from '@/lib/types'

const VALID_COUNTIES: County[] = [
  'utah_county',
  'salt_lake_county',
  'davis_county',
  'washington_county',
  'wasatch_county',
  'weber_county',
]

interface Props {
  searchParams: { [key: string]: string | string[] | undefined }
}

export default async function CoursesPage({ searchParams }: Props) {
  const rawCounty = typeof searchParams.county === 'string' ? searchParams.county : undefined
  const county = rawCounty && (VALID_COUNTIES as string[]).includes(rawCounty)
    ? (rawCounty as County)
    : undefined

  const supabase = createClient()

  let query = supabase
    .from('courses')
    .select('*')
    .eq('is_active', true)
    .order('name')

  if (county) {
    query = query.eq('county', county)
  }

  const { data, error } = await query

  const courses: Course[] = (data ?? []) as Course[]

  return (
    <div className="bg-cream min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-display-md">UTAH GOLF COURSES</h1>
          <Suspense fallback={<div className="text-sm text-muted">Loading filter...</div>}>
            <CountyFilter />
          </Suspense>
        </div>

        {error && (
          <p className="text-sm" style={{ color: 'var(--color-gold-dark)' }}>
            Could not load courses. Please try again.
          </p>
        )}

        {!error && courses.length === 0 && (
          <div className="text-center py-20">
            <p className="text-display-sm" style={{ color: 'var(--color-text-muted)' }}>
              No courses found in that county
            </p>
            <p className="text-sm text-muted mt-2">
              Try a different county — the grass is always greener somewhere else.
            </p>
          </div>
        )}

        {courses.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
