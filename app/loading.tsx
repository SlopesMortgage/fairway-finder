import FeedSkeleton from './FeedSkeleton'

export default function Loading() {
  return (
    <div className="flex min-h-[calc(100vh-64px)]">
      <aside
        className="hidden md:block w-[300px] shrink-0 p-6"
        style={{ borderRight: '1px solid var(--color-border)' }}
      >
        <div className="space-y-5">
          <div className="skeleton h-8 w-24" style={{ borderRadius: 'var(--radius-md)' }} />
          <div className="skeleton h-10 w-full" style={{ borderRadius: 'var(--radius-md)' }} />
          <div className="skeleton h-8 w-24 mt-4" style={{ borderRadius: 'var(--radius-md)' }} />
          <div className="space-y-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton h-8 w-full" style={{ borderRadius: 'var(--radius-md)' }} />
            ))}
          </div>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-6">
        <FeedSkeleton />
      </main>
    </div>
  )
}
