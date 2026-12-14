import { Button } from "@/components/ui/button"

import { formatCount } from "./format-count"

const PAGE_BUTTON_CLASS =
  "rounded-[10px] border-slate-200 text-[13px] font-semibold"

interface PaginationProps {
  loading: boolean
  page: number
  size: number
  count: number
  totalPages: number
  totalElements: number
  onPageChange: (page: number) => void
}

export const Pagination: React.FC<PaginationProps> = ({ loading, page, size, count, totalPages, totalElements, onPageChange }) => {
  const rangeStart = page * size
  const rangeText =
    count === 0
      ? "0건"
      : `${(rangeStart + 1).toLocaleString("ko-KR")}-${formatCount(rangeStart + count)}`

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 px-5">
      <p className="text-[13px] text-slate-400">
        총 {totalElements.toLocaleString("ko-KR")}건 중 {rangeText}
        {totalPages > 1 && ` · ${page + 1} / ${totalPages} 페이지`}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          onClick={() => onPageChange(page - 1)}
          disabled={loading || page <= 0}
          className={PAGE_BUTTON_CLASS}
        >
          이전
        </Button>
        <Button
          variant="outline"
          onClick={() => onPageChange(page + 1)}
          disabled={loading || page >= totalPages - 1}
          className={PAGE_BUTTON_CLASS}
        >
          다음
        </Button>
      </div>
    </div>
  )
}
