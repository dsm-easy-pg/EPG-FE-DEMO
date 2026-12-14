import { useEffect, useState } from "react"
import { Navigate, NavLink, Outlet, useNavigate } from "react-router-dom"
import {
  ArrowDownLeft,
  ChevronUp,
  Download,
  KeyRound,
  LayoutDashboard,
  LogOut,
  UserX,
} from "lucide-react"
import { DropdownMenu } from "radix-ui"
import { toast } from "sonner"
import { cn } from "cn"
import { Brand } from "@/components/brand"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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
import { UNAUTHORIZED_EVENT, errorMessage } from "@/lib/api"
import { getCurrentUser, logout, withdraw } from "@/features/auth/api"
import { ANDROID_RELEASE_URL } from "@/lib/links"

const NAV_ITEMS = [
  { to: "/app", label: "대시보드", icon: LayoutDashboard, end: true },
  { to: "/app/transactions", label: "입금 내역", icon: ArrowDownLeft, end: false },
  { to: "/app/keys", label: "API 키", icon: KeyRound, end: false },
]

interface ProfileMenuProps {
  username: string
  trigger: React.ReactNode
  side: "top" | "bottom"
  onLogout: () => void
  onWithdraw: () => void
}

function ProfileMenu({
  username,
  trigger,
  side,
  onLogout,
  onWithdraw,
}: ProfileMenuProps) {
  const itemClass =
    "flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium outline-none select-none data-highlighted:bg-slate-100"
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side={side}
          align={side === "top" ? "start" : "end"}
          sideOffset={8}
          collisionPadding={12}
          className="z-50 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95"
        >
          <div className="px-3 py-2 text-xs text-slate-400">
            <span className="block truncate font-semibold text-slate-700">
              {username}
            </span>
            개발자 계정
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-slate-100" />
          <DropdownMenu.Item className={itemClass} asChild>
            <a href={ANDROID_RELEASE_URL} target="_blank" rel="noreferrer">
              <Download className="size-4 text-slate-500" />
              Android 앱 다운로드
            </a>
          </DropdownMenu.Item>
          <DropdownMenu.Item className={itemClass} onSelect={onLogout}>
            <LogOut className="size-4 text-slate-500" />
            로그아웃
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className={`${itemClass} text-red-600 data-highlighted:bg-red-50`}
            onSelect={onWithdraw}
          >
            <UserX className="size-4" />
            회원 탈퇴
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

export function AppShell() {
  const [user] = useState(() => getCurrentUser())
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const [withdrawing, setWithdrawing] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const handleUnauthorized = () => navigate("/", { replace: true })
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () =>
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [navigate])

  if (!user) {
    return <Navigate to="/" replace />
  }

  const handleLogout = async () => {
    await logout()
    navigate("/")
  }

  const handleWithdraw = async () => {
    if (withdrawing) return
    setWithdrawing(true)
    try {
      await withdraw()
      toast.success("회원 탈퇴가 완료되었습니다")
      navigate("/")
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setWithdrawing(false)
      setWithdrawOpen(false)
    }
  }

  return (
    <div className="min-h-svh bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r bg-background md:flex">
        <div className="flex h-14 items-center border-b px-5">
          <NavLink to="/app">
            <Brand />
          </NavLink>
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-slate-50 hover:text-foreground",
                  isActive && "bg-blue-50 text-blue-600 hover:bg-blue-50 hover:text-blue-600",
                )
              }
            >
              <item.icon className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto border-t p-3">
          <ProfileMenu
            username={user.username}
            onLogout={handleLogout}
            onWithdraw={() => setWithdrawOpen(true)}
            side="top"
            trigger={
              <button
                type="button"
                className="flex w-full items-center gap-2.5 rounded-[10px] p-2 text-left outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-600/40 data-[state=open]:bg-slate-50"
              >
                <Avatar className="size-8">
                  <AvatarFallback className="text-xs font-medium">
                    {user.username.slice(0, 2).toLowerCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {user.username}
                  </span>
                  <span className="block text-xs text-slate-400">
                    개발자 계정
                  </span>
                </span>
                <ChevronUp className="size-4 text-slate-400" aria-hidden />
              </button>
            }
          />
        </div>
      </aside>

      <div className="md:pl-60">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-background px-4 md:hidden">
          <NavLink to="/app">
            <Brand />
          </NavLink>
          <nav className="ml-auto flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-muted-foreground",
                    isActive && "bg-blue-50 text-blue-600",
                  )
                }
              >
                <item.icon className="size-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </NavLink>
            ))}
            <ProfileMenu
              username={user.username}
              onLogout={handleLogout}
              onWithdraw={() => setWithdrawOpen(true)}
              side="bottom"
              trigger={
                <button
                  type="button"
                  aria-label="프로필 메뉴"
                  className="ml-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40"
                >
                  <Avatar className="size-8">
                    <AvatarFallback className="text-xs font-medium">
                      {user.username.slice(0, 2).toLowerCase()}
                    </AvatarFallback>
                  </Avatar>
                </button>
              }
            />
          </nav>
        </header>
        <main className="mx-auto w-full max-w-7xl px-4 py-7 md:px-9">
          <Outlet />
        </main>
      </div>

      <AlertDialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>회원 탈퇴를 진행할까요?</AlertDialogTitle>
            <AlertDialogDescription>
              계정과 발급한 API 키, 입금 내역이 더 이상 조회되지 않습니다. 이
              작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={withdrawing}>취소</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleWithdraw}
              disabled={withdrawing}
            >
              {withdrawing ? "처리 중…" : "탈퇴"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
