import { Link } from "react-router-dom"
import { ArrowRight } from "lucide-react"
import { DepositTable } from "@/components/deposit-table"
import { TableSkeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { type RemittanceRow } from "@/lib/remittances"

import { CARD_CLASS } from "./card-class"

interface RecentDepositsProps {
  loading: boolean
  deposits: RemittanceRow[]
}

export const RecentDeposits: React.FC<RecentDepositsProps> = ({ loading, deposits }) => (
  <Card className={`${CARD_CLASS} px-0`}>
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
    {loading ? (
      <TableSkeleton />
    ) : (
      <DepositTable deposits={deposits} time="relative" />
    )}
  </Card>
)
