import { useMemo, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { cn } from "cn"
import { formatDateValue } from "@/lib/format"
import { formatDateParam } from "@/lib/remittances"

interface DateRangePickerProps {
  from: string
  to: string
  onChange: (from: string, to: string) => void
  className?: string
  allowAll?: boolean
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"]

function parse(value: string) {
  if (!value) return null
  const [y, m, d] = value.split("-").map(Number)
  return new Date(y, m - 1, d)
}

function addDays(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date: Date, months: number) {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

const PRESETS: { label: string; range: () => [Date, Date] | null }[] = [
  { label: "오늘", range: () => [new Date(), new Date()] },
  { label: "어제", range: () => [addDays(new Date(), -1), addDays(new Date(), -1)] },
  { label: "최근 7일", range: () => [addDays(new Date(), -6), new Date()] },
  { label: "최근 30일", range: () => [addDays(new Date(), -29), new Date()] },
  {
    label: "이번 달",
    range: () => [startOfMonth(new Date()), new Date()],
  },
  {
    label: "지난 달",
    range: () => {
      const first = addMonths(new Date(), -1)
      return [first, new Date(first.getFullYear(), first.getMonth() + 1, 0)]
    },
  },
  { label: "전체 기간", range: () => null },
]

function MonthGrid({
  month,
  start,
  end,
  hover,
  onPick,
  onHover,
}: {
  month: Date
  start: string
  end: string
  hover: string
  onPick: (value: string) => void
  onHover: (value: string) => void
}) {
  const [todayValue] = useState(() => formatDateParam(new Date()))
  const first = startOfMonth(month)
  const lead = first.getDay()
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ]

  let rangeA = start
  let rangeB = end
  if (start && !end && hover) {
    rangeA = hover < start ? hover : start
    rangeB = hover < start ? start : hover
  } else if (start && !end) {
    rangeB = start
  }

  return (
    <div className="w-[252px]">
      <div className="grid grid-cols-7 pb-1">
        {WEEKDAYS.map((day, index) => (
          <span
            key={day}
            className={cn(
              "grid h-8 place-items-center text-[11px] font-semibold text-slate-400",
              index === 0 && "text-rose-400",
            )}
          >
            {day}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {cells.map((day, index) => {
          if (day === null) return <span key={`blank-${index}`} />
          const value = formatDateParam(
            new Date(month.getFullYear(), month.getMonth(), day),
          )
          const isStart = value === rangeA
          const isEnd = value === rangeB
          const inRange = rangeA && rangeB && value > rangeA && value < rangeB
          const edge = isStart || isEnd
          const single = isStart && isEnd
          return (
            <span
              key={value}
              className={cn(
                "relative grid place-items-center",
                inRange && "bg-blue-50",
                isStart && !single && rangeB && "rounded-l-lg bg-blue-50",
                isEnd && !single && "rounded-r-lg bg-blue-50",
              )}
            >
              <button
                type="button"
                onClick={() => onPick(value)}
                onMouseEnter={() => onHover(value)}
                aria-label={formatDateValue(value)}
                aria-pressed={edge}
                className={cn(
                  "grid size-9 place-items-center rounded-lg text-[13px] tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-600/40",
                  edge
                    ? "bg-blue-600 font-semibold text-white"
                    : "text-slate-700 hover:bg-slate-100",
                  inRange && "hover:bg-blue-100",
                  value === todayValue &&
                    !edge &&
                    "font-bold text-blue-600",
                )}
              >
                {day}
              </button>
            </span>
          )
        })}
      </div>
    </div>
  )
}

export function DateRangePicker({
  from,
  to,
  onChange,
  className,
  allowAll = true,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const [start, setStart] = useState(from)
  const [end, setEnd] = useState(to)
  const [hover, setHover] = useState("")
  const [month, setMonth] = useState(() =>
    startOfMonth(parse(from) ?? new Date()),
  )

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setStart(from)
      setEnd(to)
      setHover("")
      setMonth(startOfMonth(parse(from) ?? new Date()))
    }
    setOpen(next)
  }

  const pick = (value: string) => {
    if (!start || end) {
      setStart(value)
      setEnd("")
    } else if (value < start) {
      setStart(value)
    } else {
      setEnd(value)
    }
  }

  const applyPreset = (range: [Date, Date] | null) => {
    if (!range) {
      setStart("")
      setEnd("")
      return
    }
    const [a, b] = range
    setStart(formatDateParam(a))
    setEnd(formatDateParam(b))
    setMonth(startOfMonth(a))
  }

  const activePreset = useMemo(() => {
    if (!start && !end) return "전체 기간"
    return PRESETS.find((preset) => {
      const range = preset.range()
      return (
        range &&
        formatDateParam(range[0]) === start &&
        formatDateParam(range[1]) === end
      )
    })?.label
  }, [start, end])

  const apply = () => {
    if (!allowAll && !start && !end) return
    const a = start || end
    const b = end || start
    onChange(a, b)
    setOpen(false)
  }

  const hasValue = Boolean(from || to)
  const label = hasValue
    ? `${formatDateValue(from || to)} – ${formatDateValue(to || from)}`
    : "전체 기간"

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <div
        className={cn(
          "flex h-11 items-center rounded-[10px] border border-slate-200 bg-white transition-colors focus-within:border-blue-600 data-[open=true]:border-blue-600",
          className,
        )}
        data-open={open}
      >
        <PopoverPrimitive.Trigger asChild>
          <button
            type="button"
            className="flex h-full flex-1 items-center gap-2.5 rounded-[10px] pr-2 pl-3.5 text-sm outline-none"
          >
            <CalendarDays
              className={cn(
                "size-4 shrink-0",
                hasValue ? "text-blue-600" : "text-slate-500",
              )}
              aria-hidden
            />
            <span
              className={cn(
                "whitespace-nowrap tabular-nums",
                "font-medium text-slate-900",
              )}
            >
              {label}
            </span>
          </button>
        </PopoverPrimitive.Trigger>
        {hasValue && allowAll && (
          <button
            type="button"
            onClick={() => onChange("", "")}
            aria-label="기간 초기화"
            className="mr-2 grid size-6 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-0 shadow-xl outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0"
        >
          <div className="flex flex-col md:flex-row">
            <div className="flex gap-1.5 overflow-x-auto border-b border-slate-100 p-3 md:w-36 md:flex-col md:gap-0.5 md:overflow-visible md:border-r md:border-b-0">
              {PRESETS.filter((preset) => allowAll || preset.range()).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyPreset(preset.range())}
                  className={cn(
                    "shrink-0 rounded-lg px-3 py-2 text-left text-[13px] font-medium whitespace-nowrap text-slate-600 hover:bg-slate-50",
                    activePreset === preset.label &&
                      "bg-blue-50 font-semibold text-blue-600 hover:bg-blue-50",
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="p-4" onMouseLeave={() => setHover("")}>
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setMonth((m) => addMonths(m, -1))}
                  aria-label="이전 달"
                  className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <div className="flex flex-1 justify-around text-sm font-bold">
                  <span>
                    {month.getFullYear()}년 {month.getMonth() + 1}월
                  </span>
                  <span className="hidden md:inline">
                    {addMonths(month, 1).getFullYear()}년{" "}
                    {addMonths(month, 1).getMonth() + 1}월
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMonth((m) => addMonths(m, 1))}
                  aria-label="다음 달"
                  className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
              <div className="flex gap-6">
                <MonthGrid
                  month={month}
                  start={start}
                  end={end}
                  hover={hover}
                  onPick={pick}
                  onHover={setHover}
                />
                <div className="hidden md:block">
                  <MonthGrid
                    month={addMonths(month, 1)}
                    start={start}
                    end={end}
                    hover={hover}
                    onPick={pick}
                    onHover={setHover}
                  />
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <span className="text-[13px] text-slate-500 tabular-nums">
                  {start
                    ? `${formatDateValue(start)} – ${end ? formatDateValue(end) : "종료일 선택"}`
                    : "시작일을 선택하세요"}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="h-9 rounded-[10px] border border-slate-200 px-3.5 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    onClick={apply}
                    disabled={!allowAll && !start && !end}
                    className="h-9 rounded-[10px] bg-blue-600 px-4 text-[13px] font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                  >
                    적용
                  </button>
                </div>
              </div>
            </div>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}
