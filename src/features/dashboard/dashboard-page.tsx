import { useMemo, useState } from "react"
import { ListFilter, TriangleAlert } from "lucide-react"
import { DateRangePicker } from "@/components/date-range-picker"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  daysAgoParam,
  formatDateParam,
  sortByLatest,
  useRemittanceRows,
} from "@/lib/remittances"

const MAX_DAYS = 31

import { DashboardCharts } from "./charts"
import { RecentDeposits } from "./recent-deposits"
import { SummaryCards } from "./summary-cards"
import { useDashboard } from "./use-dashboard"

const DashboardPage: React.FC = () => {
  const [range, setRange] = useState(() => ({
    from: daysAgoParam(6),
    to: daysAgoParam(0),
  }))
  const [pendingOnly, setPendingOnly] = useState(false)

  const days = useMemo(() => {
    const [fy, fm, fd] = range.from.split("-").map(Number)
    const [ty, tm, td] = range.to.split("-").map(Number)
    const start = new Date(fy, fm - 1, fd)
    const end = new Date(ty, tm - 1, td)
    const list: string[] = []
    for (
      const day = new Date(start);
      day <= end && list.length < MAX_DAYS;
      day.setDate(day.getDate() + 1)
    ) {
      list.push(formatDateParam(day))
    }
    return list
  }, [range])

  const handleRangeChange = (from: string, to: string) => {
    const [ty, tm, td] = to.split("-").map(Number)
    const [fy, fm, fd] = from.split("-").map(Number)
    const end = new Date(ty, tm - 1, td)
    const earliest = new Date(end)
    earliest.setDate(earliest.getDate() - (MAX_DAYS - 1))
    const start = new Date(fy, fm - 1, fd)
    setRange({
      from: formatDateParam(start < earliest ? earliest : start),
      to,
    })
  }

  const state = useDashboard(days)
  const { rows } = useRemittanceRows(state.recent)
  const recentRows = useMemo(() => {
    return sortByLatest(rows)
      .filter((row) => !pendingOnly || !row.checked)
      .slice(0, 6)
  }, [rows, pendingOnly])

  const renderToolbar = () => (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2.5">
        <span className="text-[13px] font-semibold whitespace-nowrap text-slate-500">
          조회 기간
        </span>
        <DateRangePicker
          from={range.from}
          to={range.to}
          onChange={handleRangeChange}
          allowAll={false}
          className="w-[270px] rounded-xl"
        />
      </div>

      <button
        type="button"
        onClick={() => setPendingOnly((value) => !value)}
        aria-pressed={pendingOnly}
        className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${
          pendingOnly
            ? "border-blue-600 bg-blue-50 text-blue-600"
            : "border-slate-200 bg-white text-slate-900"
        }`}
      >
        <ListFilter className="size-4" />
        {pendingOnly ? "대기만" : "필터"}
      </button>
    </div>
  )

  return (
    <div className="space-y-5">
      {renderToolbar()}

      {state.error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>데이터를 불러오지 못했습니다</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <SummaryCards state={state} />

      <DashboardCharts
        loading={state.loading}
        daily={state.daily}
        dayCount={days.length}
      />

      <RecentDeposits
        loading={state.loading && state.recent.length === 0}
        deposits={recentRows}
      />
    </div>
  )
}

export default DashboardPage
