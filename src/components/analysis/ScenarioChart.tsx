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
import type { ScenarioResult } from "@/types";

type ScenarioChartProps = {
  scenarios: ScenarioResult[];
};

export function ScenarioChart({ scenarios }: ScenarioChartProps) {
  const data = [
    {
      name: "Cap Rate",
      비관: scenarios.find((s) => s.type === "bear")
        ? +(
            scenarios.find((s) => s.type === "bear")!.output.cap_rate * 100
          ).toFixed(2)
        : 0,
      기준: scenarios.find((s) => s.type === "base")
        ? +(
            scenarios.find((s) => s.type === "base")!.output.cap_rate * 100
          ).toFixed(2)
        : 0,
      낙관: scenarios.find((s) => s.type === "bull")
        ? +(
            scenarios.find((s) => s.type === "bull")!.output.cap_rate * 100
          ).toFixed(2)
        : 0,
    },
    {
      name: "IRR",
      비관: (() => {
        const v = scenarios.find((s) => s.type === "bear")?.output.irr ?? -1;
        return v < 0 ? 0 : +(v * 100).toFixed(2);
      })(),
      기준: (() => {
        const v = scenarios.find((s) => s.type === "base")?.output.irr ?? -1;
        return v < 0 ? 0 : +(v * 100).toFixed(2);
      })(),
      낙관: (() => {
        const v = scenarios.find((s) => s.type === "bull")?.output.irr ?? -1;
        return v < 0 ? 0 : +(v * 100).toFixed(2);
      })(),
    },
    {
      name: "Cash-on-Cash",
      비관: scenarios.find((s) => s.type === "bear")
        ? +(
            scenarios.find((s) => s.type === "bear")!.output
              .cash_on_cash_return * 100
          ).toFixed(2)
        : 0,
      기준: scenarios.find((s) => s.type === "base")
        ? +(
            scenarios.find((s) => s.type === "base")!.output
              .cash_on_cash_return * 100
          ).toFixed(2)
        : 0,
      낙관: scenarios.find((s) => s.type === "bull")
        ? +(
            scenarios.find((s) => s.type === "bull")!.output
              .cash_on_cash_return * 100
          ).toFixed(2)
        : 0,
    },
  ];

  return (
    <div
      className="border border-(--color-border) bg-white p-6"
      role="img"
      aria-label="비관/기준/낙관 시나리오 지표 비교 차트"
    >
      <h3 className="mb-4 text-sm font-semibold text-(--color-foreground)">
        시나리오별 수익률 비교
      </h3>
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} barGap={4} barCategoryGap="30%">
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-chart-neutral)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `${v}%`}
            tick={{ fontSize: 10, fill: "var(--color-muted)" }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip
            formatter={(value) => [`${value}%`, ""]}
            contentStyle={{
              borderRadius: 0,
              border: "1px solid var(--color-border)",
              boxShadow: "none",
              background: "#fff",
              fontSize: "12px",
            }}
            labelStyle={{ fontWeight: 600, marginBottom: 4 }}
          />
          <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "12px" }} />
          <Bar dataKey="비관" fill="var(--color-chart-tertiary)" radius={0} />
          <Bar dataKey="기준" fill="var(--color-chart-neutral)" radius={0} />
          <Bar dataKey="낙관" fill="var(--color-chart-primary)" radius={0} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
