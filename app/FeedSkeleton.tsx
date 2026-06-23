export default function FeedSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="card p-5">
          <div className="skeleton h-7 w-56 mb-1" style={{ borderRadius: 'var(--radius-md)' }} />
          <div className="skeleton h-4 w-32 mb-5" style={{ borderRadius: 'var(--radius-md)' }} />
          {[0, 1, 2, 3].map((j) => (
            <div
              key={j}
              className="flex items-center gap-4 py-3 border-b border-brand last:border-0"
            >
              <div className="skeleton h-10 w-28" style={{ borderRadius: 'var(--radius-md)' }} />
              <div className="skeleton h-5 w-14" style={{ borderRadius: 'var(--radius-md)' }} />
              <div className="skeleton h-5 w-20" style={{ borderRadius: 'var(--radius-md)' }} />
              <div className="ml-auto skeleton h-10 w-16" style={{ borderRadius: 'var(--radius-md)' }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
