import { Check, CircleDollarSign, Clock } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { won } from "@/lib/format"

import { formatCount } from "./format-count"
import type { TransactionSummary } from "./use-transactions"

interface SummaryCardsProps {
  summary: TransactionSummary | null
  error: string | null
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ summary, error }) => {
  const renderSummaryValue = (value: string | undefined) => {
    if (value !== undefined) return value
    if (error) return "—"

    return <Skeleton className="my-1 h-6 w-28" />
  }

  const cards = [
    {
      label: "조회된 거래 금액",
      value: summary && won(summary.amount),
      icon: CircleDollarSign,
      tone: "bg-blue-50 text-blue-600",
    },
    {
      label: "확인 완료",
      value: summary && formatCount(summary.checkedCount),
      icon: Check,
      tone: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "확인 대기",
      value: summary && formatCount(summary.pendingCount),
      icon: Clock,
      tone: "bg-amber-50 text-amber-700",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <Card
          key={label}
          className="gap-0 rounded-2xl px-5 py-5 shadow-none ring-slate-200 transition-shadow hover:shadow-lg"
        >
          <span
            className={`mb-4 grid size-9 place-items-center rounded-[10px] ${tone}`}
          >
            <Icon className="size-[17px]" />
          </span>
          <div className="mb-1 text-[13px] text-slate-500">{label}</div>
          <div className="text-[22px] font-bold tabular-nums">
            {renderSummaryValue(value ?? undefined)}
          </div>
        </Card>
      ))}
    </div>
  )
}
