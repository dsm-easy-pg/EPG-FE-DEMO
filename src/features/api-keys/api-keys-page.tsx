import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { errorMessage } from "@/lib/api"
import { deleteKey, getKeys, type ApiKey } from "@/features/api-keys/api"

import { DeleteKeyDialog } from "./delete-key-dialog"
import { IssueKeyDialog } from "./issue-key-dialog"
import { KeyTable } from "./key-table"

const ApiKeysPage: React.FC = () => {
  const [keys, setKeys] = useState<ApiKey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [issueOpen, setIssueOpen] = useState(false)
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

  const handleDeleteOpenChange = (open: boolean) => {
    if (!open && !deleting) setDeleteTarget(null)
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

  const renderHeader = () => (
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
  )

  return (
    <div className="space-y-5">
      {renderHeader()}

      {error && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>API 키를 불러오지 못했습니다</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <KeyTable keys={keys} loading={loading} onDelete={setDeleteTarget} />

      <IssueKeyDialog
        open={issueOpen}
        onOpenChange={setIssueOpen}
        onIssued={refresh}
      />

      <DeleteKeyDialog
        target={deleteTarget}
        deleting={deleting}
        onOpenChange={handleDeleteOpenChange}
        onConfirm={handleDelete}
      />
    </div>
  )
}

export default ApiKeysPage
