"use client";

import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { CashFlow } from "@/types";

function formatKrwShort(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 100_000_000) return `${sign}${(abs / 100_000_000).toFixed(0)}억`;
  if (abs >= 10_000)
    return `${sign}${Math.floor(abs / 10_000).toLocaleString()}만`;
  return `${sign}${abs.toLocaleString()}`;
}

const tooltipStyle = {
  contentStyle: {
    borderRadius: 0,
    border: "1px solid var(--color-border)",
    boxShadow: "none",
    background: "#fff",
    fontSize: "12px",
  },
  labelStyle: { fontWeight: 600, marginBottom: 4 },
};

type CashFlowChartProps = {
  cashFlows: CashFlow[];
};

export function CashFlowChart({ cashFlows }: CashFlowChartProps) {
  const data = cashFlows.map((cf) => ({
    year: `${cf.year}년`,
    NOI: cf.net_operating_income,
    원리금: cf.debt_service,
    순현금흐름: cf.net_cash_flow,
  }));

  return (
    <div
      className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      role="img"
      aria-label="연도별 현금흐름 차트 — NOI·원리금 막대, 순현금흐름 추세선"
    >
      {/* 좌: NOI · 원리금 바 차트 */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-(--color-muted)">
          NOI · 원리금
        </p>
        <ResponsiveContainer width="100%" height={288}>
          <BarChart data={data} barSize={18} barGap={2}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-chart-neutral)"
              vertical={false}
            />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatKrwShort}
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip
              formatter={(value, name) => [
                formatKrwShort(typeof value === "number" ? value : 0),
                String(name),
              ]}
              {...tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar dataKey="NOI" fill="var(--color-chart-primary)" radius={0} />
            <Bar
              dataKey="원리금"
              fill="var(--color-chart-secondary)"
              radius={0}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 우: 순현금흐름 선 차트 */}
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-(--color-muted)">
          순현금흐름 추세
        </p>
        <ResponsiveContainer width="100%" height={288}>
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-chart-neutral)"
              vertical={false}
            />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatKrwShort}
              tick={{ fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip
              formatter={(value, name) => [
                formatKrwShort(typeof value === "number" ? value : 0),
                String(name),
              ]}
              {...tooltipStyle}
            />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            {/* 기준선 (0) */}
            <Line
              type="monotone"
              dataKey={() => 0}
              name="기준선"
              stroke="var(--color-chart-neutral)"
              strokeWidth={1}
              strokeDasharray="4 4"
              dot={false}
              legendType="none"
            />
            <Line
              type="monotone"
              dataKey="순현금흐름"
              stroke="var(--color-accent)"
              strokeWidth={2}
              dot={{ r: 3, fill: "var(--color-accent)", strokeWidth: 0 }}
              activeDot={{ r: 5, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
