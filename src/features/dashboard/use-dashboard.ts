import { useEffect, useState } from "react"
import { errorMessage } from "@/lib/api"
import {
  dateParamLabel,
  daysAgoParam,
  getRemittanceMetric,
  listRemittances,
  type Remittance,
} from "@/lib/remittances"

export interface DashboardState {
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

export function useDashboard(days: string[]) {
  const [state, setState] = useState<DashboardState>(initialiseState)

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

  return state
}
