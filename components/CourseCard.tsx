import Link from 'next/link'
import { formatCounty, formatCourseType } from '@/lib/formatters'
import type { Course } from '@/lib/types'

interface Props {
  course: Course
}

export default function CourseCard({ course }: Props) {
  const isLive = course.data_tier === 1 || course.data_tier === 2
  const ctaUrl = course.booking_url ?? course.website ?? null

  return (
    <article className="card p-5 flex flex-col gap-3">
      {/* Tier indicator */}
      <div>
        {isLive ? (
          <span className="text-eyebrow" style={{ color: 'var(--color-brand-green)' }}>
            LIVE TIMES
          </span>
        ) : (
          <span className="text-eyebrow">LINK ONLY</span>
        )}
      </div>

      {/* Course name */}
      <h3 className="font-bold text-sm text-deep-green leading-snug">{course.name}</h3>

      {/* Location */}
      <p className="text-sm text-muted">
        {course.city}, {formatCounty(course.county)}
      </p>

      {/* Meta row */}
      <p className="text-eyebrow">
        {formatCourseType(course.type)} · {course.holes} holes
      </p>

      {/* CTA */}
      <div className="mt-auto pt-1">
        {isLive ? (
          <Link
            href={`/?county=${course.county}&course=${course.slug}`}
            className="btn-primary block text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: 'var(--color-brand-green)' }}
          >
            VIEW TEE TIMES
          </Link>
        ) : ctaUrl ? (
          <a
            href={ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline block text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: 'var(--color-brand-green)' }}
          >
            CHECK AVAILABILITY
          </a>
        ) : (
          <span className="btn-outline block text-center opacity-50 cursor-not-allowed">
            No booking link
          </span>
        )}
      </div>
    </article>
  )
}
