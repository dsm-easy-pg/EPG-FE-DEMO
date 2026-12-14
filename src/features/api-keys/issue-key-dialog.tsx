import { useState } from "react"
import { Copy, TriangleAlert } from "lucide-react"
import QRCode from "react-qr-code"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { errorMessage } from "@/lib/api"
import {
  createKey,
  EXP_DAY_OPTIONS,
  type CreatedApiKey,
  type ExpDay,
} from "@/features/api-keys/api"
import { ANDROID_RELEASE_URL, ANDROID_RELEASE_VERSION } from "@/lib/links"

import {
  FIELD_CLASS,
  LABEL_CLASS,
  OUTLINE_CLASS,
  PRIMARY_CLASS,
} from "./styles"

interface IssueKeyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onIssued: () => Promise<void>
}

export const IssueKeyDialog: React.FC<IssueKeyDialogProps> = ({
  open,
  onOpenChange,
  onIssued,
}) => {
  const [name, setName] = useState("")
  const [expDay, setExpDay] = useState<ExpDay>("DAY_90")
  const [issuing, setIssuing] = useState(false)
  const [issued, setIssued] = useState<CreatedApiKey | null>(null)

  const handleIssueOpenChange = (open: boolean) => {
    if (issuing) return
    onOpenChange(open)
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
      await onIssued()
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setIssuing(false)
    }
  }

  const handleCopy = async (secret: string) => {
    try {
      await navigator.clipboard.writeText(secret)
      toast.success("API 키를 복사했습니다")
    } catch {
      toast.error("클립보드 복사에 실패했습니다")
    }
  }

  const renderIssueForm = () => (
    <>
      <DialogHeader>
        <DialogTitle>API 키 발급</DialogTitle>
        <DialogDescription>
          이름과 유효기간을 입력해 키를 발급합니다.
        </DialogDescription>
      </DialogHeader>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="keyName" className={LABEL_CLASS}>
            이름
          </Label>
          <Input
            id="keyName"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="예: 운영 서버"
            className={FIELD_CLASS}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="validity" className={LABEL_CLASS}>
            유효기간
          </Label>
          <Select
            value={expDay}
            onValueChange={(value) => setExpDay(value as ExpDay)}
          >
            <SelectTrigger id="validity" className={`${FIELD_CLASS} w-full`}>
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
          className={OUTLINE_CLASS}
        >
          취소
        </Button>
        <Button
          onClick={handleIssue}
          disabled={!name.trim() || issuing}
          className={PRIMARY_CLASS}
        >
          {issuing ? "발급 중…" : "발급"}
        </Button>
      </DialogFooter>
    </>
  )

  const renderIssued = (created: CreatedApiKey) => (
    <>
      <DialogHeader>
        <DialogTitle>발급 완료</DialogTitle>
        <DialogDescription>
          QR 코드를 Android 앱에서 스캔해 기기를 연결하세요.
        </DialogDescription>
      </DialogHeader>
      <div className="flex justify-center">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <QRCode value={created.key} size={168} />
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
        <Label className={LABEL_CLASS}>API 키</Label>
        <div className="flex items-center gap-2">
          <code className="flex-1 break-all rounded-[10px] border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-[13px]">
            {created.key}
          </code>
          <Button
            variant="outline"
            size="icon"
            onClick={() => handleCopy(created.key)}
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
          className={`${OUTLINE_CLASS} w-full sm:w-auto`}
        >
          완료
        </Button>
      </DialogFooter>
    </>
  )

  return (
    <Dialog open={open} onOpenChange={handleIssueOpenChange}>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto overscroll-contain rounded-2xl sm:max-w-[400px]">
        {issued ? renderIssued(issued) : renderIssueForm()}
      </DialogContent>
    </Dialog>
  )
}
