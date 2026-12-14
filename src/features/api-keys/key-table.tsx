import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { isExpired, type ApiKey } from "@/features/api-keys/api"
import { formatDateValue } from "@/lib/format"

import { HEAD_CLASS } from "./styles"

interface KeyTableProps {
  keys: ApiKey[]
  loading: boolean
  onDelete: (key: ApiKey) => void
}

export const KeyTable: React.FC<KeyTableProps> = ({ keys, loading, onDelete }) => (
  <div className="grid items-start gap-6">
    <Card className="gap-0 rounded-2xl py-2 shadow-none ring-slate-200">
      <div>
        {loading || keys.length > 0 ? (
          <Table className="min-w-[560px]">
            <TableHeader>
              <TableRow>
                <TableHead className={`w-[17%] pl-5 ${HEAD_CLASS}`}>이름</TableHead>
                <TableHead className={`w-[16%] px-4 ${HEAD_CLASS}`}>ID</TableHead>
                <TableHead className={`w-[36%] px-4 ${HEAD_CLASS}`}>만료일</TableHead>
                <TableHead className={`w-[24%] px-4 ${HEAD_CLASS}`}>상태</TableHead>
                <TableHead className={`w-16 pr-5 text-right ${HEAD_CLASS}`}>삭제</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading &&
                [0, 1, 2].map((row) => (
                  <TableRow key={row}>
                    <TableCell className="py-4 pl-5">
                      <Skeleton className="h-5 w-24" />
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <Skeleton className="h-5 w-8" />
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <Skeleton className="h-5 w-20" />
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      <Skeleton className="h-5 w-10 rounded-[10px]" />
                    </TableCell>
                    <TableCell className="py-4 pr-4 text-right">
                      <Button variant="ghost" size="icon-sm" asChild>
                        <span>
                          <Skeleton className="size-4" />
                        </span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              {keys.map((key) => {
                const expired = isExpired(key)
                return (
                  <TableRow key={key.id}>
                    <TableCell
                      className={
                        expired
                          ? "py-4 pl-5 font-semibold text-slate-400"
                          : "py-4 pl-5 font-semibold"
                      }
                    >
                      {key.name}
                    </TableCell>
                    <TableCell className="px-4 py-4 font-mono text-slate-400">
                      #{key.id}
                    </TableCell>
                    <TableCell
                      className={
                        expired
                          ? "px-4 py-4 tabular-nums text-slate-400"
                          : "px-4 py-4 tabular-nums text-slate-500"
                      }
                    >
                      {formatDateValue(key.expDate)}
                    </TableCell>
                    <TableCell className="px-4 py-4">
                      {expired ? (
                        <span className="rounded-[10px] bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                          만료
                        </span>
                      ) : (
                        <span className="rounded-[10px] bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                          활성
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="py-4 pr-4 text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onDelete(key)}
                        aria-label={`${key.name} 키 삭제`}
                      >
                        <Trash2 className="size-4 text-slate-400" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        ) : (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            발급된 API 키가 없습니다.
          </div>
        )}
        <p className="border-t border-slate-100 px-5 pt-3 pb-2 text-xs leading-relaxed text-slate-400">
          {loading ? "" : `총 ${keys.length}개 · `}API 키 원문은 발급 시에만 확인할 수 있습니다.
          유출된 키는 삭제 후 다시 발급하세요.
        </p>
      </div>
    </Card>
  </div>
)
