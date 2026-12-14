import { CircleDollarSign, Clock, Rows3, Sigma } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"
import { won } from "@/lib/format"

import type { DashboardState } from "./use-dashboard"
import { CARD_CLASS } from "./card-class"

interface SummaryCardsProps {
  state: DashboardState
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ state }) => {
  const average =
    state.totalCount > 0 ? Math.round(state.totalAmount / state.totalCount) : 0
  const periodAmount = state.daily.reduce((sum, d) => sum + d.total, 0)
  const periodCount = state.daily.reduce((sum, d) => sum + d.count, 0)

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card className={`${CARD_CLASS} bg-blue-600 text-white ring-0`}>
        <div className="mb-5 flex items-center justify-between">
          <span className="grid size-9 place-items-center rounded-[10px] bg-white/20">
            <CircleDollarSign className="size-[17px]" />
          </span>
          <span className="rounded-lg bg-white/20 px-2 py-0.5 text-xs font-semibold tabular-nums">
            {state.loading ? <Skeleton className="my-0.5 h-3 w-16 bg-white/30" /> : `기간 ${won(periodAmount)}`}
          </span>
        </div>
        <div className="mb-1 text-[13px] text-white/80">총 입금액</div>
        <div className="text-2xl font-bold tabular-nums">
          {state.loading ? <Skeleton className="my-1 h-6 w-32 bg-white/30" /> : won(state.totalAmount)}
        </div>
      </Card>

      <Card className={CARD_CLASS}>
        <div className="mb-5 flex items-center justify-between">
          <span className="grid size-9 place-items-center rounded-[10px] bg-blue-50 text-blue-600">
            <Rows3 className="size-[17px]" />
          </span>
          <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600 tabular-nums">
            {state.loading ? <Skeleton className="my-0.5 h-3 w-12" /> : `기간 ${periodCount.toLocaleString("ko-KR")}건`}
          </span>
        </div>
        <div className="mb-1 text-[13px] text-slate-500">입금 건수</div>
        <div className="text-2xl font-bold tabular-nums">
          {state.loading ? <Skeleton className="my-1 h-6 w-20" /> : `${state.totalCount.toLocaleString("ko-KR")}건`}
        </div>
      </Card>

      <Card className={CARD_CLASS}>
        <div className="mb-5 flex items-center justify-between">
          <span className="grid size-9 place-items-center rounded-[10px] bg-amber-50 text-amber-700">
            <Clock className="size-[17px]" />
          </span>
          <span className="rounded-lg bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 tabular-nums">
            {state.loading ? <Skeleton className="my-0.5 h-3 w-8" /> : `${state.pendingCount.toLocaleString("ko-KR")}건`}
          </span>
        </div>
        <div className="mb-1 text-[13px] text-slate-500">확인 대기</div>
        <div className="text-2xl font-bold tabular-nums">
          {state.loading ? <Skeleton className="my-1 h-6 w-28" /> : won(state.pendingAmount)}
        </div>
      </Card>

      <Card className={CARD_CLASS}>
        <div className="mb-5 flex items-center justify-between">
          <span className="grid size-9 place-items-center rounded-[10px] bg-slate-100 text-slate-600">
            <Sigma className="size-[17px]" />
          </span>
        </div>
        <div className="mb-1 text-[13px] text-slate-500">평균 입금액</div>
        <div className="text-2xl font-bold tabular-nums">
          {state.loading ? <Skeleton className="my-1 h-6 w-28" /> : won(average)}
        </div>
      </Card>
    </div>
  )
}
