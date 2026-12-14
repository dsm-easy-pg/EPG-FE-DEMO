import { DateRangePicker } from "@/components/date-range-picker"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const FIELD_CLASS = "h-11 rounded-[10px] border-slate-200 bg-white text-sm"
const LABEL_CLASS = "text-xs font-semibold text-slate-500"

const CHECKED_OPTIONS = [
  { value: "all", label: "전체" },
  { value: "checked", label: "확인" },
  { value: "unchecked", label: "대기" },
]

interface TransactionFiltersProps {
  from: string
  to: string
  minAmount: string
  checked: string
  hasFilters: boolean
  onChange: (changes: Record<string, string>) => void
  onDateRangeChange: (from: string, to: string) => void
  onClear: () => void
}

export const TransactionFilters: React.FC<TransactionFiltersProps> = ({ from, to, minAmount, checked, hasFilters, onChange, onDateRangeChange, onClear }) => (
  <div className="mb-5 flex flex-wrap items-end gap-3.5 border-b border-slate-100 px-5 pb-5">
    <div className="space-y-1.5">
      <Label className={LABEL_CLASS}>기간</Label>
      <DateRangePicker
        from={from}
        to={to}
        onChange={onDateRangeChange}
        className="w-[270px]"
      />
    </div>
    <div className="space-y-1.5">
      <Label htmlFor="minAmount" className={LABEL_CLASS}>
        최소 금액
      </Label>
      <Input
        id="minAmount"
        type="number"
        min={1}
        step={1000}
        inputMode="numeric"
        placeholder="0"
        value={minAmount}
        onChange={(e) => onChange({ minAmount: e.target.value })}
        className={`${FIELD_CLASS} w-36`}
      />
    </div>
    <div className="space-y-1.5">
      <Label className={LABEL_CLASS}>확인 상태</Label>
      <Select
        value={checked}
        onValueChange={(value) => onChange({ checked: value })}
      >
        <SelectTrigger className={`${FIELD_CLASS} w-36`}>
          <SelectValue placeholder="전체" />
        </SelectTrigger>
        <SelectContent>
          {CHECKED_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
    {hasFilters && (
      <Button
        variant="outline"
        onClick={onClear}
        className="h-11 rounded-[10px] border-slate-200 px-4 text-[13px] font-semibold text-slate-600"
      >
        필터 초기화
      </Button>
    )}
  </div>
)
