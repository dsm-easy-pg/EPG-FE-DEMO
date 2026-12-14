import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDateTime, timeAgo, won } from "@/lib/format"
import type { RemittanceRow } from "@/lib/remittances"

interface DepositTableProps {
  deposits: RemittanceRow[]
  showId?: boolean
  time?: "relative" | "absolute"
}

export const DepositTable: React.FC<DepositTableProps> = ({
  deposits,
  showId = false,
  time = "absolute",
}) => {
  if (deposits.length === 0) {
    return (
      <div className="px-6 py-12 text-center text-sm text-muted-foreground">
        조건에 맞는 입금 내역이 없습니다.
      </div>
    )
  }

  return (
    <Table className="min-w-[560px]">
      <TableHeader>
        <TableRow>
          {showId && <TableHead className="pl-5 text-xs font-semibold text-slate-500">거래 ID</TableHead>}
          <TableHead className={showId ? "px-4" : "pl-6"}>입금자명</TableHead>
          <TableHead className="px-4 text-right">입금액</TableHead>
          <TableHead className="px-4">상태</TableHead>
          <TableHead className="pr-6 text-right">입금 시각</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {deposits.map((d) => (
          <TableRow key={d.uuid}>
            {showId && (
              <TableCell
                className="max-w-32 truncate py-3 pl-6 font-mono text-xs text-muted-foreground"
                title={d.uuid}
              >
                {d.uuid}
              </TableCell>
            )}
            <TableCell className={showId ? "px-4 py-3 font-mono" : "py-3 pl-6 font-mono"}>
              {d.name}
            </TableCell>
            <TableCell className="px-4 py-3 text-right font-medium tabular-nums">
              {won(d.amount)}
            </TableCell>
            <TableCell className="px-4 py-3">
              {d.checked ? (
                <span className="rounded-[10px] bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                  확인
                </span>
              ) : (
                <span className="rounded-[10px] bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  대기
                </span>
              )}
            </TableCell>
            <TableCell className="py-3 pr-6 text-right tabular-nums text-muted-foreground">
              {d.at === null
                ? "—"
                : time === "relative"
                  ? timeAgo(d.at)
                  : formatDateTime(d.at)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
