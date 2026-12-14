import { formatDateTime } from "@/lib/format"
import {
  getRemittanceCached,
  listRemittances,
  parseDateTime,
  sortByLatest,
  todayParam,
  type RemittanceFilters,
  type RemittanceRow,
} from "@/lib/remittances"

const CSV_HEADER = ["거래 ID", "입금자명", "금액", "상태", "입금 시각"]

async function fetchAllRows(filters: RemittanceFilters) {
  const firstPage = await listRemittances(filters, 0)
  if (firstPage.totalPages === 0) return []

  const restPages = await Promise.all(
    Array.from({ length: firstPage.totalPages - 1 }, (_, index) =>
      listRemittances(filters, index + 1),
    ),
  )
  const items = [firstPage, ...restPages].flatMap((page) => page.content)

  const rows = await Promise.all(
    items.map(async (item): Promise<RemittanceRow> => {
      try {
        const detail = await getRemittanceCached(item.uuid)
        return { ...item, at: parseDateTime(detail.created_date) }
      } catch {
        return { ...item, at: null }
      }
    }),
  )

  return sortByLatest(rows.reverse())
}

function toCsvLine(values: string[]) {
  return values.map((value) => `"${value.replaceAll('"', '""')}"`).join(",")
}

function downloadCsv(rows: RemittanceRow[]) {
  const body = rows.map((row) => [
    row.uuid,
    row.name,
    String(row.amount),
    row.checked ? "확인" : "대기",
    row.at === null ? "" : formatDateTime(row.at),
  ])
  const csv = [CSV_HEADER, ...body].map(toCsvLine).join("\r\n")
  const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)

  const link = document.createElement("a")
  link.href = url
  link.download = `deposits-${todayParam()}.csv`
  link.click()

  URL.revokeObjectURL(url)
}

export async function exportTransactions(filters: RemittanceFilters) {
  const rows = await fetchAllRows(filters)
  if (rows.length > 0) downloadCsv(rows)

  return rows.length
}
