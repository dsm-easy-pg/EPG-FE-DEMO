import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRight,
  CircleDollarSign,
  Clock,
  ListFilter,
  Rows3,
  Sigma,
  TriangleAlert,
} from "lucide-react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"
import { DateRangePicker } from "@/components/date-range-picker"
import { DepositTable } from "@/components/deposit-table"
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { errorMessage } from "@/lib/api"
import { won } from "@/lib/format"
import {
  dateParamLabel,
  daysAgoParam,
  formatDateParam,
  getRemittanceMetric,
  listRemittances,
  sortByLatest,
  useRemittanceRows,
  type Remittance,
} from "@/lib/remittances"

const barConfig = {
  confirmed: { label: "확인", color: "#2563eb" },
  pending: { label: "대기", color: "#bfdbfe" },
} satisfies ChartConfig

const lineConfig = {
  cumulative: { label: "누적", color: "#2563eb" },
  total: { label: "당일", color: "#93c5fd" },
} satisfies ChartConfig

const MAX_DAYS = 31

const cardClass =
  "gap-0 rounded-2xl px-5 py-5 shadow-none ring-slate-200 transition-shadow hover:shadow-lg"
const axisTick = { fontSize: 11, fill: "#94a3b8" }

function formatAxis(v: unknown) {
  if (typeof v !== "number") return String(v)
  if (v >= 10000) return `${Math.round(v / 10000)}만`
  return String(v)
}

interface DashboardState {
  loading: boolean
  error: string | null
  totalAmount: number
  totalCount: number
  pendingAmount: number
  pendingCount: number
  daily: {
    date: string
    total: number
    count: number
    confirmed: number
    pending: number
    cumulative: number
  }[]
  recent: Remittance[]
}

function emptyDaily() {
  return Array.from({ length: 7 }, (_, index) => ({
    date: dateParamLabel(daysAgoParam(6 - index)),
    total: 0,
    count: 0,
    confirmed: 0,
    pending: 0,
    cumulative: 0,
  }))
}

function initialiseState(): DashboardState {
  return {
    loading: true,
    error: null,
    totalAmount: 0,
    totalCount: 0,
    pendingAmount: 0,
    pendingCount: 0,
    daily: emptyDaily(),
    recent: [],
  }
}

async function loadRecent() {
  const firstPage = await listRemittances({}, 0)
  if (firstPage.totalPages <= 1) {
    return [...firstPage.content].reverse().slice(0, 6)
  }

  const lastPage = await listRemittances({}, firstPage.totalPages - 1)
  const pages = [lastPage]
  if (lastPage.content.length < 6 && firstPage.totalPages > 2) {
    const previousPage = await listRemittances({}, firstPage.totalPages - 2)
    pages.unshift(previousPage)
  }
  return pages.flatMap((page) => page.content).reverse().slice(0, 6)
}

export default function Dashboard() {
  const [state, setState] = useState<DashboardState>(initialiseState)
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

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const [total, pending, daily, dailyPending, recent] = await Promise.all([
          getRemittanceMetric({}),
          getRemittanceMetric({ isChecked: false }),
          Promise.all(
            days.map((day) =>
              getRemittanceMetric({ startDate: day, endDate: day }),
            ),
          ),
          Promise.all(
            days.map((day) =>
              getRemittanceMetric({
                startDate: day,
                endDate: day,
                isChecked: false,
              }),
            ),
          ),
          loadRecent(),
        ])
        if (cancelled) return

        setState({
          loading: false,
          error: null,
          totalAmount: total.totalAmount,
          totalCount: total.totalCount,
          pendingAmount: pending.totalAmount,
          pendingCount: pending.totalCount,
          daily: days.map((day, index) => ({
            date: dateParamLabel(day),
            total: daily[index].totalAmount,
            count: daily[index].totalCount,
            pending: dailyPending[index].totalAmount,
            confirmed:
              daily[index].totalAmount - dailyPending[index].totalAmount,
            cumulative: daily
              .slice(0, index + 1)
              .reduce((sum, item) => sum + item.totalAmount, 0),
          })),
          recent,
        })
      } catch (error) {
        if (cancelled) return
        setState((prev) => ({
          ...prev,
          loading: false,
          error: errorMessage(error),
        }))
      }
    }

    load()
    const interval = window.setInterval(load, 15000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [days])

  const { rows } = useRemittanceRows(state.recent)
  const recentRows = useMemo(() => {
    return sortByLatest(rows)
      .filter((row) => !pendingOnly || !row.checked)
      .slice(0, 6)
  }, [rows, pendingOnly])
  const average =
    state.totalCount > 0 ? Math.round(state.totalAmount / state.totalCount) : 0
  const periodAmount = state.daily.reduce((sum, d) => sum + d.total, 0)
  const periodCount = state.daily.reduce((sum, d) => sum + d.count, 0)

  return (
    <div className="space-y-5">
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

      {state.error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>데이터를 불러오지 못했습니다</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className={`${cardClass} bg-blue-600 text-white ring-0`}>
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

        <Card className={cardClass}>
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

        <Card className={cardClass}>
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

        <Card className={cardClass}>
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

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className={cardClass}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold">{days.length}일 입금액</h2>
            <div className="flex gap-3.5 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="size-[7px] rounded-full bg-blue-600" />
                확인
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-[7px] rounded-full bg-blue-200" />
                대기
              </span>
            </div>
          </div>
          {state.loading ? (
            <Skeleton className="h-48 w-full rounded-xl" />
          ) : (
            <ChartContainer config={barConfig} className="aspect-auto h-48 w-full">
              <BarChart data={state.daily} margin={{ top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={axisTick}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tick={axisTick}
                  tickFormatter={formatAxis}
                />
                <ChartTooltip
                  cursor={{ fill: "#f8fafc" }}
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => (
                        <span className="flex w-full justify-between gap-4">
                          <span className="text-muted-foreground">
                            {name === "confirmed" ? "확인" : "대기"}
                          </span>
                          <span className="font-medium tabular-nums">
                            {won(Number(value))}
                          </span>
                        </span>
                      )}
                    />
                  }
                />
                <Bar
                  dataKey="confirmed"
                  fill="var(--color-confirmed)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey="pending"
                  fill="var(--color-pending)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ChartContainer>
          )}
        </Card>

        <Card className={cardClass}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold">입금 추이</h2>
            <div className="flex gap-3.5 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="size-[7px] rounded-full bg-blue-600" />
                누적
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-[7px] rounded-full bg-blue-300" />
                당일
              </span>
            </div>
          </div>
          {state.loading ? (
            <Skeleton className="h-48 w-full rounded-xl" />
          ) : (
            <ChartContainer config={lineConfig} className="aspect-auto h-48 w-full">
              <LineChart data={state.daily} margin={{ top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={axisTick}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  tick={axisTick}
                  tickFormatter={formatAxis}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => (
                        <span className="flex w-full justify-between gap-4">
                          <span className="text-muted-foreground">
                            {name === "cumulative" ? "누적" : "당일"}
                          </span>
                          <span className="font-medium tabular-nums">
                            {won(Number(value))}
                          </span>
                        </span>
                      )}
                    />
                  }
                />
                <Line
                  type="monotone"
                  dataKey="cumulative"
                  stroke="var(--color-cumulative)"
                  strokeWidth={2.5}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="var(--color-total)"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ChartContainer>
          )}
        </Card>
      </div>

      <Card className={`${cardClass} px-0`}>
        <div className="mb-3 flex items-center justify-between px-5">
          <h2 className="text-[15px] font-bold">최근 입금 내역</h2>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1.5 font-normal">
              <span className="size-1.5 animate-pulse rounded-full bg-blue-600" />
              실시간
            </Badge>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/app/transactions">
                전체 보기
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
        {state.loading && state.recent.length === 0 ? (
          <TableSkeleton />
        ) : (
          <DepositTable deposits={recentRows} time="relative" />
        )}
      </Card>
    </div>
  )
}
