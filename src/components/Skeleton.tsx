export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={[
        'animate-pulse bg-surface-alt rounded-[var(--radius-control)]',
        className,
      ].join(' ')}
    />
  );
}

export function SongRowSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="divide-y divide-edge" role="status" aria-label="Loading songs">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="flex items-center justify-between gap-3 px-3 sm:px-4 py-3 min-h-[60px]"
        >
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <Skeleton className="w-10 h-10 shrink-0" />
            <div className="flex flex-col gap-2 min-w-0 flex-1 max-w-xs">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="w-9 h-9" />
          </div>
        </div>
      ))}
    </div>
  );
}
