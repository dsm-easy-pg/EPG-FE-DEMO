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
import { type ApiKey } from "@/features/api-keys/api"

import { OUTLINE_CLASS } from "./styles"

interface DeleteKeyDialogProps {
  target: ApiKey | null
  deleting: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export const DeleteKeyDialog: React.FC<DeleteKeyDialogProps> = ({ target, deleting, onOpenChange, onConfirm }) => (
  <AlertDialog
    open={target !== null}
    onOpenChange={onOpenChange}
  >
    <AlertDialogContent className="rounded-2xl">
      <AlertDialogHeader>
        <AlertDialogTitle>API 키를 삭제할까요?</AlertDialogTitle>
        <AlertDialogDescription>
          {target?.name} 키가 삭제되면 이 키로 연결된 기기와 API 요청이
          즉시 중단됩니다.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel disabled={deleting} className={OUTLINE_CLASS}>취소</AlertDialogCancel>
        <AlertDialogAction
          variant="destructive"
          onClick={onConfirm}
          disabled={deleting}
        >
          {deleting ? "삭제 중…" : "삭제"}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
)
