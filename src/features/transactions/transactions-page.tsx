import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Download, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { DepositTable } from "@/components/deposit-table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { TableSkeleton } from "@/components/ui/skeleton"
import { errorMessage } from "@/lib/api"
import {
  normalizeDateRange,
  sortByLatest,
  useRemittanceRows,
  type RemittanceFilters,
} from "@/lib/remittances"

import { exportTransactions } from "./export-csv"
import { TransactionFilters } from "./filters"
import { Pagination } from "./pagination"
import { SummaryCards } from "./summary-cards"
import { useTransactionList, useTransactionSummary } from "./use-transactions"

const CHECKED_FILTER: Record<string, boolean | undefined> = {
  checked: true,
  unchecked: false,
}

const TransactionsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()

  const from = searchParams.get("from") ?? ""
  const to = searchParams.get("to") ?? ""
  const minAmount = searchParams.get("minAmount") ?? ""
  const checked = searchParams.get("checked") ?? "all"
  const requestedPage = Math.max(0, Number(searchParams.get("page")) || 0)

  const filters = useMemo<RemittanceFilters>(() => {
    const amount = Number(minAmount)

    return {
      ...normalizeDateRange(from || undefined, to || undefined),
      minAmount: Number.isFinite(amount) && amount > 0 ? amount : undefined,
      isChecked: CHECKED_FILTER[checked],
    }
  }, [from, to, minAmount, checked])

  const list = useTransactionList(filters, requestedPage)
  const summary = useTransactionSummary(filters)
  const [exporting, setExporting] = useState(false)

  const { rows } = useRemittanceRows(list.items)
  const displayRows = useMemo(() => sortByLatest([...rows].reverse()), [rows])

  const hasFilters = Boolean(from || to || minAmount) || checked !== "all"
  const updateParams = (changes: Record<string, string>) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete("page")

        for (const [key, value] of Object.entries(changes)) {
          if (value && value !== "all") next.set(key, value)
          else next.delete(key)
        }

        return next
      },
      { replace: true },
    )
  }

  const handleDateRangeChange = (nextFrom: string, nextTo: string) =>
    updateParams({ from: nextFrom, to: nextTo })

  const handlePageChange = (page: number) =>
    updateParams({ page: page > 0 ? String(page) : "" })

  const handleClearFilters = () => setSearchParams({}, { replace: true })

  const handleExport = async () => {
    if (exporting || list.totalElements === 0) return

    setExporting(true)

    try {
      const count = await exportTransactions(filters)

      if (count === 0) toast("내보낼 내역이 없습니다")
      else toast.success(`CSV 파일을 내보냈습니다 (${count}건)`)
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setExporting(false)
    }
  }

  const renderHeader = () => (
    <div className="flex flex-wrap items-center gap-4">
      <h1 className="font-heading text-xl font-bold whitespace-nowrap">
        입금 내역
      </h1>
      <Button
        onClick={handleExport}
        disabled={exporting || list.totalElements === 0}
        className="ml-auto h-10 rounded-xl bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700"
      >
        <Download className="size-4" />
        {exporting ? "내보내는 중…" : "CSV 내보내기"}
      </Button>
    </div>
  )

  return (
    <div className="space-y-4">
      {renderHeader()}

      {list.error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>입금 내역을 불러오지 못했습니다</AlertTitle>
          <AlertDescription>{list.error}</AlertDescription>
        </Alert>
      )}

      <SummaryCards summary={summary} error={list.error} />

      <Card className="gap-0 rounded-2xl py-5 shadow-none ring-slate-200">
        <TransactionFilters
          from={from}
          to={to}
          minAmount={minAmount}
          checked={checked}
          hasFilters={hasFilters}
          onChange={updateParams}
          onDateRangeChange={handleDateRangeChange}
          onClear={handleClearFilters}
        />

        {list.loading && list.items.length === 0 ? (
          <TableSkeleton rows={8} columns={5} />
        ) : (
          <DepositTable deposits={displayRows} showId />
        )}

        <Pagination
          loading={list.loading}
          page={list.page}
          size={list.size}
          count={list.items.length}
          totalPages={list.totalPages}
          totalElements={list.totalElements}
          onPageChange={handlePageChange}
        />
      </Card>
    </div>
  )
}

export default TransactionsPage
