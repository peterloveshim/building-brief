"use client";

import {
  BarChart,
  Bar,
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
      className="w-full"
      role="img"
      aria-label="연도별 현금흐름 막대 차트 — NOI, 원리금 상환, 순현금흐름 비교"
    >
      <ResponsiveContainer width="100%" height={240}>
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
            contentStyle={{
              borderRadius: 0,
              border: "1px solid var(--color-border)",
              boxShadow: "none",
              background: "#fff",
              fontSize: "12px",
            }}
            labelStyle={{ fontWeight: 600, marginBottom: 4 }}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          <Bar dataKey="NOI" fill="var(--color-chart-primary)" radius={0} />
          <Bar
            dataKey="원리금"
            fill="var(--color-chart-secondary)"
            radius={0}
          />
          <Bar
            dataKey="순현금흐름"
            fill="var(--color-chart-tertiary)"
            radius={0}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
