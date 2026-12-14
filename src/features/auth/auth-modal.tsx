import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { login, signup } from "@/features/auth/api"

export type AuthMode = "login" | "signup"

const USERNAME_REGX = /^[A-Za-z0-9]*$/
const PASSWORD_REGX = /^[A-Za-z0-9!@#$%^&*]*$/

const INPUT_REGX = {
  username: USERNAME_REGX,
  password: PASSWORD_REGX,
  passwordCheck: PASSWORD_REGX,
}

interface AuthModalProps {
  mode: AuthMode | null
  onModeChange: (mode: AuthMode) => void
  onClose: () => void
}

interface AuthFormProps {
  mode: AuthMode
  onModeChange: (mode: AuthMode) => void
  onClose: () => void
}

const AuthForm: React.FC<AuthFormProps> = ({ mode, onModeChange, onClose }) => {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: "",
    password: "",
    passwordCheck: "",
  })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const isSignup = mode === "signup"

  const handleChange =
    (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target

      if (!INPUT_REGX[key].test(value)) return

      setForm((prev) => ({ ...prev, [key]: value }))
    }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (submitting) return

    setError(null)

    if (isSignup && form.password !== form.passwordCheck) {
      setError("비밀번호가 일치하지 않습니다.")
      return
    }

    setSubmitting(true)

    const submit = isSignup ? signup : login
    const result = await submit(form.username, form.password)

    if (!result.ok) {
      setError(result.error)
      setSubmitting(false)
      return
    }

    toast.success(isSignup ? "회원가입이 완료되었습니다" : "로그인되었습니다")
    onClose()
    navigate("/app")
    setSubmitting(false)
  }

  const renderHeader = () => (
    <DialogHeader>
      <DialogTitle className="text-[28px] leading-[1.08] font-medium tracking-[-0.045em]">
        {isSignup ? "계정을 만들어 시작하세요." : "다시 만나서 반가워요."}
      </DialogTitle>
      <DialogDescription>
        {isSignup
          ? "API 키를 발급하고 Android 앱을 연결하면 바로 입금 확인을 테스트할 수 있습니다."
          : "로그인하고 입금 현황과 API 키를 관리하세요."}
      </DialogDescription>
    </DialogHeader>
  )

  const renderModeSwitch = () => (
    <div className="rounded-2xl bg-background px-4 py-3 text-center text-[13px] text-muted-foreground">
      {isSignup ? (
        <>
          이미 계정이 있나요?{" "}
          <button
            type="button"
            className="font-medium text-foreground underline-offset-4 hover:underline"
            onClick={() => onModeChange("login")}
          >
            로그인
          </button>
        </>
      ) : (
        <>
          계정이 없나요?{" "}
          <button
            type="button"
            className="font-medium text-foreground underline-offset-4 hover:underline"
            onClick={() => onModeChange("signup")}
          >
            회원가입
          </button>
        </>
      )}
    </div>
  )

  return (
    <>
      {renderHeader()}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="auth-username">아이디</Label>
          <Input
            id="auth-username"
            autoComplete="username"
            spellCheck={false}
            value={form.username}
            onChange={handleChange("username")}
            disabled={submitting}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="auth-password">비밀번호</Label>
          <Input
            id="auth-password"
            type="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            value={form.password}
            onChange={handleChange("password")}
            disabled={submitting}
            required
          />
        </div>
        {isSignup && (
          <div className="space-y-2">
            <Label htmlFor="auth-confirm">비밀번호 확인</Label>
            <Input
              id="auth-confirm"
              type="password"
              autoComplete="new-password"
              value={form.passwordCheck}
              onChange={handleChange("passwordCheck")}
              disabled={submitting}
              required
            />
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          아이디는 영문·숫자만, 비밀번호는 특수문자(! @ # $ % ^ &amp; *)도 쓸 수 있습니다.
        </p>
        {error && (
          <p className="rounded-2xl bg-destructive/8 px-3.5 py-2.5 text-[13px] text-destructive">
            {error}
          </p>
        )}
        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={submitting}
        >
          {submitting
            ? "처리 중…"
            : isSignup
              ? "가입하기"
              : "로그인"}
        </Button>
      </form>
      {renderModeSwitch()}

    </>
  )
}

export const AuthModal: React.FC<AuthModalProps> = ({
  mode,
  onModeChange,
  onClose,
}) => {
  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        {mode && (
          <AuthForm key={mode} mode={mode} onModeChange={onModeChange} onClose={onClose} />
        )}
      </DialogContent>
    </Dialog>
  )
}
