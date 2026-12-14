import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  Check,
  CircleDollarSign,
  Clock,
  Download,
  TriangleAlert,
} from "lucide-react"
import { toast } from "sonner"
import { DateRangePicker } from "@/components/date-range-picker"
import { DepositTable } from "@/components/deposit-table"
import { Skeleton, TableSkeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { errorMessage } from "@/lib/api"
import { formatDateTime, won } from "@/lib/format"
import {
  getRemittanceCached,
  getRemittanceMetric,
  listRemittances,
  normalizeDateRange,
  parseDateTime,
  sortByLatest,
  todayParam,
  useRemittanceRows,
  type Remittance,
  type RemittanceFilters,
  type RemittanceRow,
} from "@/lib/remittances"

interface TransactionsState {
  loading: boolean
  error: string | null
  items: Remittance[]
  totalPages: number
  totalElements: number
  page: number
  size: number
}

interface Summary {
  amount: number
  checkedCount: number
  pendingCount: number
}

const fieldClass = "h-11 rounded-[10px] border-slate-200 bg-white text-sm"
const labelClass = "text-xs font-semibold text-slate-500"

function exportCsv(rows: RemittanceRow[]) {
  const header = ["거래 ID", "입금자명", "금액", "상태", "입금 시각"]
  const body = rows.map((row) => [
    row.uuid,
    row.name,
    String(row.amount),
    row.checked ? "확인" : "대기",
    row.at === null ? "" : formatDateTime(row.at),
  ])
  const csv = [header, ...body]
    .map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(","))
    .join("\r\n")
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `deposits-${todayParam()}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

export default function Transactions() {
  const [searchParams, setSearchParams] = useSearchParams()

  const from = searchParams.get("from") ?? ""
  const to = searchParams.get("to") ?? ""
  const minAmountParam = searchParams.get("minAmount") ?? ""
  const checkedParam = searchParams.get("checked") ?? "all"
  const pageParam = Math.max(0, Number(searchParams.get("page") ?? "0") || 0)

  const filters = useMemo<RemittanceFilters>(() => {
    const minAmount = Number(minAmountParam)
    return {
      ...normalizeDateRange(from || undefined, to || undefined),
      minAmount:
        minAmountParam && Number.isFinite(minAmount) && minAmount > 0
          ? minAmount
          : undefined,
      isChecked:
        checkedParam === "checked"
          ? true
          : checkedParam === "unchecked"
            ? false
            : undefined,
    }
  }, [from, to, minAmountParam, checkedParam])

  const [state, setState] = useState<TransactionsState>({
    loading: true,
    error: null,
    items: [],
    totalPages: 0,
    totalElements: 0,
    page: 0,
    size: 0,
  })
  const [summary, setSummary] = useState<Summary | null>(null)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const firstPage = await listRemittances(filters, 0)
        const totalPages = firstPage.totalPages
        const safePage =
          totalPages === 0 ? 0 : Math.min(pageParam, totalPages - 1)

        const apiPage = totalPages === 0 ? 0 : totalPages - 1 - safePage
        const result =
          apiPage === 0
            ? firstPage
            : await listRemittances(filters, apiPage)

        if (cancelled) return
        setState({
          loading: false,
          error: null,
          items: result.content,
          totalPages,
          totalElements: result.totalElements,
          page: safePage,
          size: result.size,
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

    setState((prev) => ({ ...prev, loading: true, error: null }))
    load()
    const interval = window.setInterval(load, 15000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [filters, pageParam])

  useEffect(() => {
    let cancelled = false
    const loadSummary = async () => {
      try {
        const [all, checked, pending] = await Promise.all([
          getRemittanceMetric(filters),
          getRemittanceMetric({ ...filters, isChecked: true }),
          getRemittanceMetric({ ...filters, isChecked: false }),
        ])
        if (cancelled) return
        setSummary({
          amount: all.totalAmount,
          checkedCount: checked.totalCount,
          pendingCount: pending.totalCount,
        })
      } catch {
        if (!cancelled) setSummary(null)
      }
    }
    loadSummary()
    const interval = window.setInterval(loadSummary, 15000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [filters])

  const { rows } = useRemittanceRows(state.items)
  const displayRows = useMemo(() => sortByLatest([...rows].reverse()), [rows])
  const rangeStart = state.page * state.size
  const rangeText =
    state.items.length === 0
      ? "0건"
      : `${(rangeStart + 1).toLocaleString("ko-KR")}-${(rangeStart + state.items.length).toLocaleString("ko-KR")}건`

  const pendingValue = state.error ? "—" : <Skeleton className="my-1 h-6 w-28" />

  const exportAllCsv = async () => {
    if (exporting || state.totalElements === 0) return
    setExporting(true)
    try {
      const firstPage = await listRemittances(filters, 0)
      if (firstPage.totalPages === 0) {
        toast("내보낼 내역이 없습니다")
        return
      }

      const pages = await Promise.all(
        Array.from({ length: firstPage.totalPages }, (_, index) =>
          index === 0 ? Promise.resolve(firstPage) : listRemittances(filters, index),
        ),
      )
      const items = pages.flatMap((page) => page.content)
      const rowsWithTime = await Promise.all(
        items.map(async (item) => {
          try {
            const detail = await getRemittanceCached(item.uuid)
            return { ...item, at: parseDateTime(detail.created_date) }
          } catch {
            return { ...item, at: null }
          }
        }),
      )

      exportCsv(sortByLatest([...rowsWithTime].reverse()))
      toast.success(`CSV 파일을 내보냈습니다 (${rowsWithTime.length}건)`)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setExporting(false)
    }
  }

  const setFilter = (key: string, value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value && value !== "all") {
          next.set(key, value)
        } else {
          next.delete(key)
        }
        next.delete("page")
        return next
      },
      { replace: true },
    )
  }

  const setDateRange = (nextFrom: string, nextTo: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of [
          ["from", nextFrom],
          ["to", nextTo],
        ]) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        next.delete("page")
        return next
      },
      { replace: true },
    )
  }

  const setPage = (page: number) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (page > 0) {
          next.set("page", String(page))
        } else {
          next.delete("page")
        }
        return next
      },
      { replace: true },
    )
  }

  const clearFilters = () => {
    setSearchParams({}, { replace: true })
  }

  const hasFilters =
    Boolean(from) ||
    Boolean(to) ||
    Boolean(minAmountParam) ||
    checkedParam !== "all"


  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-heading text-xl font-bold whitespace-nowrap">
          입금 내역
        </h1>
        <Button
          onClick={exportAllCsv}
          disabled={exporting || state.totalElements === 0}
          className="ml-auto h-10 rounded-xl bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700"
        >
          <Download className="size-4" />
          {exporting ? "내보내는 중…" : "CSV 내보내기"}
        </Button>
      </div>

      {state.error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>입금 내역을 불러오지 못했습니다</AlertTitle>
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[
          {
            label: "조회된 거래 금액",
            value: summary ? won(summary.amount) : pendingValue,
            icon: CircleDollarSign,
            tone: "bg-blue-50 text-blue-600",
          },
          {
            label: "확인 완료",
            value: summary
              ? `${summary.checkedCount.toLocaleString("ko-KR")}건`
              : pendingValue,
            icon: Check,
            tone: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "확인 대기",
            value: summary
              ? `${summary.pendingCount.toLocaleString("ko-KR")}건`
              : pendingValue,
            icon: Clock,
            tone: "bg-amber-50 text-amber-700",
          },
        ].map((item) => (
          <Card
            key={item.label}
            className="gap-0 rounded-2xl px-5 py-5 shadow-none ring-slate-200 transition-shadow hover:shadow-lg"
          >
            <span
              className={`mb-4 grid size-9 place-items-center rounded-[10px] ${item.tone}`}
            >
              <item.icon className="size-[17px]" />
            </span>
            <div className="mb-1 text-[13px] text-slate-500">{item.label}</div>
            <div className="text-[22px] font-bold tabular-nums">
              {item.value}
            </div>
          </Card>
        ))}
      </div>

      <Card className="gap-0 rounded-2xl py-5 shadow-none ring-slate-200">
        <div className="mb-5 flex flex-wrap items-end gap-3.5 border-b border-slate-100 px-5 pb-5">
          <div className="space-y-1.5">
            <Label className={labelClass}>기간</Label>
            <DateRangePicker
              from={from}
              to={to}
              onChange={(nextFrom, nextTo) => setDateRange(nextFrom, nextTo)}
              className="w-[270px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="minAmount" className={labelClass}>
              최소 금액
            </Label>
            <Input
              id="minAmount"
              type="number"
              min={1}
              step={1000}
              inputMode="numeric"
              placeholder="0"
              value={minAmountParam}
              onChange={(event) => setFilter("minAmount", event.target.value)}
              className={`${fieldClass} w-36`}
            />
          </div>
          <div className="space-y-1.5">
            <Label className={labelClass}>확인 상태</Label>
            <Select
              value={checkedParam}
              onValueChange={(value) => setFilter("checked", value)}
            >
              <SelectTrigger className={`${fieldClass} w-36`}>
                <SelectValue placeholder="전체" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="checked">확인</SelectItem>
                <SelectItem value="unchecked">대기</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {hasFilters && (
            <Button
              variant="outline"
              onClick={clearFilters}
              className="h-11 rounded-[10px] border-slate-200 px-4 text-[13px] font-semibold text-slate-600"
            >
              필터 초기화
            </Button>
          )}
        </div>

        {state.loading && state.items.length === 0 ? (
          <TableSkeleton rows={8} columns={5} />
        ) : (
          <DepositTable deposits={displayRows} showId />
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 px-5">
          <p className="text-[13px] text-slate-400">
            총 {state.totalElements.toLocaleString("ko-KR")}건 중 {rangeText}
            {state.totalPages > 1 && ` · ${state.page + 1} / ${state.totalPages} 페이지`}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => setPage(state.page - 1)}
              disabled={state.loading || state.page <= 0}
              className="rounded-[10px] border-slate-200 text-[13px] font-semibold"
            >
              이전
            </Button>
            <Button
              variant="outline"
              onClick={() => setPage(state.page + 1)}
              disabled={
                state.loading ||
                state.totalPages === 0 ||
                state.page >= state.totalPages - 1
              }
              className="rounded-[10px] border-slate-200 text-[13px] font-semibold"
            >
              다음
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
