import { cn } from "cn"

interface BrandProps {
  className?: string
}

export const Brand: React.FC<BrandProps> = ({ className }) => {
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
