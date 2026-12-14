import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, Copy, Trash2, TriangleAlert } from "lucide-react"
import QRCode from "react-qr-code"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { errorMessage } from "@/lib/api"
import {
  createKey,
  deleteKey,
  EXP_DAY_OPTIONS,
  getKeys,
  isExpired,
  type ApiKey,
  type CreatedApiKey,
  type ExpDay,
} from "@/features/api-keys/api"
import { formatDateValue } from "@/lib/format"
import { ANDROID_RELEASE_URL, ANDROID_RELEASE_VERSION } from "@/lib/links"

const fieldClass = "h-11 rounded-[10px] border-slate-200 bg-white text-sm"
const labelClass = "text-xs font-semibold text-slate-500"
const primaryClass =
  "h-10 rounded-[10px] bg-blue-600 px-4 font-semibold text-white hover:bg-blue-700"
const outlineClass =
  "h-10 rounded-[10px] border-slate-200 px-4 font-semibold text-slate-700"
const headClass = "text-xs font-semibold text-slate-500"

export default function ApiKeys() {
  const [keys, setKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [issueOpen, setIssueOpen] = useState(false)
  const [name, setName] = useState("")
  const [expDay, setExpDay] = useState<ExpDay>("DAY_90")
  const [issuing, setIssuing] = useState(false)
  const [issued, setIssued] = useState<CreatedApiKey | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ApiKey | null>(null)
  const [deleting, setDeleting] = useState(false)

  const refresh = async () => {
    try {
      const next = await getKeys()
      setKeys(next)
      setError(null)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleIssueOpenChange = (open: boolean) => {
    if (issuing) return
    setIssueOpen(open)
    if (!open) {
      setIssued(null)
      setName("")
      setExpDay("DAY_90")
    }
  }

  const handleIssue = async () => {
    const trimmed = name.trim()
    if (!trimmed || issuing) return

    setIssuing(true)
    try {
      const created = await createKey(trimmed, expDay)
      setIssued(created)
      toast.success("API 키를 발급했습니다")
      await refresh()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setIssuing(false)
    }
  }

  const copySecret = async (secret: string) => {
    try {
      await navigator.clipboard.writeText(secret)
      toast.success("API 키를 복사했습니다")
    } catch {
      toast.error("클립보드 복사에 실패했습니다")
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return

    setDeleting(true)
    try {
      await deleteKey(deleteTarget.id)
      setKeys((prev) => prev.filter((key) => key.id !== deleteTarget.id))
      toast("API 키를 삭제했습니다")
      setDeleteTarget(null)
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-xl font-bold">API 키 관리</h1>
          <Link
            to="/docs"
            className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-semibold text-blue-600 hover:underline"
          >
            API 문서 보기
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <Button
          onClick={() => setIssueOpen(true)}
          className="h-10 rounded-xl bg-blue-600 px-[18px] font-semibold text-white hover:bg-blue-700"
        >
          키 발급
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>API 키를 불러오지 못했습니다</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid items-start gap-6">
        <Card className="gap-0 rounded-2xl py-2 shadow-none ring-slate-200">
          <div>
            {loading || keys.length > 0 ? (
              <Table className="min-w-[560px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className={`w-[17%] pl-5 ${headClass}`}>이름</TableHead>
                    <TableHead className={`w-[16%] px-4 ${headClass}`}>ID</TableHead>
                    <TableHead className={`w-[36%] px-4 ${headClass}`}>만료일</TableHead>
                    <TableHead className={`w-[24%] px-4 ${headClass}`}>상태</TableHead>
                    <TableHead className={`w-16 pr-5 text-right ${headClass}`}>삭제</TableHead>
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
                            onClick={() => setDeleteTarget(key)}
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

      <Dialog open={issueOpen} onOpenChange={handleIssueOpenChange}>
        <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto overscroll-contain rounded-2xl sm:max-w-[400px]">
          {!issued ? (
            <>
              <DialogHeader>
                <DialogTitle>API 키 발급</DialogTitle>
                <DialogDescription>
                  이름과 유효기간을 입력해 키를 발급합니다.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="keyName" className={labelClass}>
                    이름
                  </Label>
                  <Input
                    id="keyName"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="예: 운영 서버"
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="validity" className={labelClass}>
                    유효기간
                  </Label>
                  <Select
                    value={expDay}
                    onValueChange={(value) => setExpDay(value as ExpDay)}
                  >
                    <SelectTrigger id="validity" className={`${fieldClass} w-full`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EXP_DAY_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => handleIssueOpenChange(false)}
                  disabled={issuing}
                  className={outlineClass}
                >
                  취소
                </Button>
                <Button
                  onClick={handleIssue}
                  disabled={!name.trim() || issuing}
                  className={primaryClass}
                >
                  {issuing ? "발급 중…" : "발급"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>발급 완료</DialogTitle>
                <DialogDescription>
                  QR 코드를 Android 앱에서 스캔해 기기를 연결하세요.
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-center">
                <div className="rounded-xl border border-slate-200 bg-white p-3">
                  <QRCode value={issued.key} size={168} />
                </div>
              </div>
              <p className="text-center text-xs text-slate-400">
                앱이 없다면{" "}
                <a
                  href={ANDROID_RELEASE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  EPG-ANDROID {ANDROID_RELEASE_VERSION} 설치
                </a>
              </p>
              <div className="space-y-1.5">
                <Label className={labelClass}>API 키</Label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 break-all rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-[13px]">
                    {issued.key}
                  </code>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => copySecret(issued.key)}
                    className="rounded-[10px] border-slate-200"
                    aria-label="API 키 복사"
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>
              <Alert>
                <TriangleAlert />
                <AlertTitle>이 키는 다시 확인할 수 없습니다</AlertTitle>
                <AlertDescription>
                  창을 닫기 전에 안전한 곳에 복사해 두세요. 분실 시 키를 삭제하고
                  다시 발급해야 합니다.
                </AlertDescription>
              </Alert>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => handleIssueOpenChange(false)}
                  className={`${outlineClass} w-full sm:w-auto`}
                >
                  완료
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>API 키를 삭제할까요?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.name} 키가 삭제되면 이 키로 연결된 기기와 API 요청이
              즉시 중단됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className={outlineClass}>취소</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "삭제 중…" : "삭제"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
