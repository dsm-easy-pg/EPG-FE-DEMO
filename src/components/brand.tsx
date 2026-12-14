import { cn } from "cn"

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <img
        src="/logo.png"
        alt=""
        className="size-8 shrink-0 object-contain"
      />
      <span className="text-[15px] font-semibold tracking-tight">EASY-PG</span>
    </span>
  )
}
