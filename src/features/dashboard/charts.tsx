import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts"
import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { won } from "@/lib/format"

import type { DashboardState } from "./use-dashboard"
import { CARD_CLASS } from "./card-class"

const barConfig = {
  confirmed: { label: "확인", color: "#2563eb" },
  pending: { label: "대기", color: "#bfdbfe" },
} satisfies ChartConfig

const lineConfig = {
  cumulative: { label: "누적", color: "#2563eb" },
  total: { label: "당일", color: "#93c5fd" },
} satisfies ChartConfig

const axisTick = { fontSize: 11, fill: "#94a3b8" }

function formatAxis(v: unknown) {
  if (typeof v !== "number") return String(v)
  if (v >= 10000) return `${Math.round(v / 10000)}만`
  return String(v)
}

interface DashboardChartsProps {
  loading: boolean
  daily: DashboardState["daily"]
  dayCount: number
}

export const DashboardCharts: React.FC<DashboardChartsProps> = ({ loading, daily, dayCount }) => (
  <div className="grid gap-4 lg:grid-cols-2">
    <Card className={CARD_CLASS}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold">{dayCount}일 입금액</h2>
        <div className="flex gap-3.5 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="size-[7px] rounded-full bg-blue-600" />
            확인
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-[7px] rounded-full bg-blue-200" />
            대기
          </span>
        </div>
      </div>
      {loading ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : (
        <ChartContainer config={barConfig} className="aspect-auto h-48 w-full">
          <BarChart data={daily} margin={{ top: 8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={axisTick}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              tick={axisTick}
              tickFormatter={formatAxis}
            />
            <ChartTooltip
              cursor={{ fill: "#f8fafc" }}
              content={
                <ChartTooltipContent
                  formatter={(value, name) => (
                    <span className="flex w-full justify-between gap-4">
                      <span className="text-muted-foreground">
                        {name === "confirmed" ? "확인" : "대기"}
                      </span>
                      <span className="font-medium tabular-nums">
                        {won(Number(value))}
                      </span>
                    </span>
                  )}
                />
              }
            />
            <Bar
              dataKey="confirmed"
              fill="var(--color-confirmed)"
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
            />
            <Bar
              dataKey="pending"
              fill="var(--color-pending)"
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
            />
          </BarChart>
        </ChartContainer>
      )}
    </Card>

    <Card className={CARD_CLASS}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold">입금 추이</h2>
        <div className="flex gap-3.5 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="size-[7px] rounded-full bg-blue-600" />
            누적
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-[7px] rounded-full bg-blue-300" />
            당일
          </span>
        </div>
      </div>
      {loading ? (
        <Skeleton className="h-48 w-full rounded-xl" />
      ) : (
        <ChartContainer config={lineConfig} className="aspect-auto h-48 w-full">
          <LineChart data={daily} margin={{ top: 8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={axisTick}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              tick={axisTick}
              tickFormatter={formatAxis}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name) => (
                    <span className="flex w-full justify-between gap-4">
                      <span className="text-muted-foreground">
                        {name === "cumulative" ? "누적" : "당일"}
                      </span>
                      <span className="font-medium tabular-nums">
                        {won(Number(value))}
                      </span>
                    </span>
                  )}
                />
              }
            />
            <Line
              type="monotone"
              dataKey="cumulative"
              stroke="var(--color-cumulative)"
              strokeWidth={2.5}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke="var(--color-total)"
              strokeWidth={2.5}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      )}
    </Card>
  </div>
)
