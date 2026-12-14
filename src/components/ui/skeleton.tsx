import { cn } from "cn"

interface SkeletonProps {
  className?: string
}

interface TableSkeletonProps {
  rows?: number
  columns?: number
}

export const Skeleton: React.FC<SkeletonProps> = ({ className }) => {
  return (
    <span
      aria-hidden="true"
      className={cn("block animate-pulse rounded-md bg-slate-200/70", className)}
    />
  )
}

export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 6,
  columns = 4,
}) => {
  return (
    <div role="status" aria-label="불러오는 중" className="px-5">
      {Array.from({ length: rows }, (_, row) => (
        <div
          key={row}
          className="flex items-center gap-6 border-b border-slate-100 py-4 last:border-0"
        >
          {Array.from({ length: columns }, (_, column) => (
            <Skeleton key={column} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  )
}
