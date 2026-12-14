import { useEffect, useState } from "react"
import { errorMessage } from "@/lib/api"
import {
  getRemittanceMetric,
  listRemittances,
  type Remittance,
  type RemittanceFilters,
} from "@/lib/remittances"

const REFRESH_INTERVAL = 15000

interface TransactionList {
  loading: boolean
  error: string | null
  items: Remittance[]
  totalPages: number
  totalElements: number
  page: number
  size: number
}

export interface TransactionSummary {
  amount: number
  checkedCount: number
  pendingCount: number
}

const INITIAL_LIST: TransactionList = {
  loading: true,
  error: null,
  items: [],
  totalPages: 0,
  totalElements: 0,
  page: 0,
  size: 0,
}

async function fetchPage(filters: RemittanceFilters, requestedPage: number) {
  const firstPage = await listRemittances(filters, 0)
  const { totalPages } = firstPage

  const page = totalPages === 0 ? 0 : Math.min(requestedPage, totalPages - 1)
  const apiPage = totalPages === 0 ? 0 : totalPages - 1 - page
  const result =
    apiPage === 0 ? firstPage : await listRemittances(filters, apiPage)

  return {
    items: result.content,
    totalPages,
    totalElements: result.totalElements,
    page,
    size: result.size,
  }
}

async function fetchSummary(
  filters: RemittanceFilters,
): Promise<TransactionSummary> {
  const [all, checked, pending] = await Promise.all([
    getRemittanceMetric(filters),
    getRemittanceMetric({ ...filters, isChecked: true }),
    getRemittanceMetric({ ...filters, isChecked: false }),
  ])

  return {
    amount: all.totalAmount,
    checkedCount: checked.totalCount,
    pendingCount: pending.totalCount,
  }
}

export function useTransactionList(filters: RemittanceFilters, page: number) {
  const [list, setList] = useState(INITIAL_LIST)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const next = await fetchPage(filters, page)
        if (cancelled) return

        setList({ ...next, loading: false, error: null })
      } catch (error) {
        if (cancelled) return

        setList((prev) => ({
          ...prev,
          loading: false,
          error: errorMessage(error),
        }))
      }
    }

    setList((prev) => ({ ...prev, loading: true, error: null }))
    load()
    const interval = window.setInterval(load, REFRESH_INTERVAL)

    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [filters, page])

  return list
}

export function useTransactionSummary(filters: RemittanceFilters) {
  const [summary, setSummary] = useState<TransactionSummary | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const next = await fetchSummary(filters)
        if (!cancelled) setSummary(next)
      } catch {
        if (!cancelled) setSummary(null)
      }
    }

    load()
    const interval = window.setInterval(load, REFRESH_INTERVAL)

    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [filters])

  return summary
}
