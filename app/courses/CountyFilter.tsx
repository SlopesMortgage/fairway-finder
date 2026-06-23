'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { formatCounty } from '@/lib/formatters'
import type { County } from '@/lib/types'

const COUNTIES: County[] = [
  'utah_county',
  'salt_lake_county',
  'davis_county',
  'washington_county',
  'wasatch_county',
  'weber_county',
]

export default function CountyFilter() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const current = searchParams.get('county') ?? ''

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set('county', value)
    } else {
      params.delete('county')
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-3">
      <label
        htmlFor="county-filter"
        className="text-eyebrow"
      >
        Filter by county
      </label>
      <select
        id="county-filter"
        value={current}
        onChange={handleChange}
        className="border rounded px-3 py-1.5 text-sm text-deep-green bg-white focus:outline-none focus:ring-2"
        style={{
          borderColor: 'var(--color-border-strong)',
          fontFamily: 'var(--font-ui)',
        }}
      >
        <option value="">All Counties</option>
        {COUNTIES.map((c) => (
          <option key={c} value={c}>
            {formatCounty(c)}
          </option>
        ))}
      </select>
    </div>
  )
}
