import type { ScenarioResult } from "@/types";
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";

type ScenarioComparisonProps = {
  scenarios: ScenarioResult[];
};

function krw(value: number): string {
  if (Math.abs(value) >= 1_0000_0000) {
    return `${(value / 1_0000_0000).toFixed(1)}억`;
  }
  if (Math.abs(value) >= 10000) {
    return `${(value / 10000).toFixed(0)}만`;
  }
  return value.toLocaleString("ko-KR");
}

function pct(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

type ChangeIndicatorProps = {
  value: number;
  baseValue: number;
  formatter: (v: number) => string;
};

function ChangeIndicator({
  value,
  baseValue,
  formatter,
}: ChangeIndicatorProps) {
  const diff = value - baseValue;
  if (Math.abs(diff) < 0.00001) return null;
  const isUp = diff > 0;

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[10px] font-medium tabular-nums ${
        isUp ? "text-(--color-positive)" : "text-(--color-negative)"
      }`}
    >
      {isUp ? (
        <ArrowUpIcon className="h-2.5 w-2.5" aria-hidden="true" />
      ) : (
        <ArrowDownIcon className="h-2.5 w-2.5" aria-hidden="true" />
      )}
      {isUp ? "+" : ""}
      {formatter(diff)}
    </span>
  );
}

type MetricRowProps = {
  label: string;
  value: string;
  change?: React.ReactNode;
};

function MetricRow({ label, value, change }: MetricRowProps) {
  return (
    <div className="flex items-start justify-between py-2.5">
      <span className="text-xs text-(--color-muted)">{label}</span>
      <div className="flex flex-col items-end">
        <span className="text-sm font-semibold tabular-nums">{value}</span>
        {/* change 유무와 무관하게 항상 h-4 공간 예약 → 3열 행 높이 동일 */}
        <div className="h-4 flex items-center">{change}</div>
      </div>
    </div>
  );
}

const SCENARIO_STYLES = {
  bear: {
    borderTop: "border-t-2 border-t-(--color-negative)",
    badge:
      "border border-(--color-negative) bg-(--color-negative-bg) text-(--color-negative)",
    heroColor: "text-(--color-negative)",
  },
  base: {
    borderTop: "border-t-2 border-t-(--color-accent)",
    badge: "border border-(--color-accent) bg-blue-50 text-(--color-accent)",
    heroColor: "text-(--color-foreground)",
  },
  bull: {
    borderTop: "border-t-2 border-t-(--color-positive)",
    badge:
      "border border-(--color-positive) bg-(--color-positive-bg) text-(--color-positive)",
    heroColor: "text-(--color-positive)",
  },
} as const;

export function ScenarioComparison({ scenarios }: ScenarioComparisonProps) {
  const base = scenarios.find((s) => s.type === "base");

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {scenarios.map((scenario) => {
        const style = SCENARIO_STYLES[scenario.type];
        const isBase = scenario.type === "base";
        const o = scenario.output;
        const baseOutput = base?.output;

        return (
          <div
            key={scenario.type}
            className={`flex flex-col border border-(--color-border) bg-white ${style.borderTop}`}
          >
            {/* 헤더 */}
            <div className="flex items-center justify-between border-b border-(--color-border) px-4 py-3">
              <h3 className="text-sm font-semibold text-(--color-foreground)">
                {scenario.label}
              </h3>
              {isBase && (
                <span
                  className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${style.badge}`}
                >
                  기준
                </span>
              )}
            </div>

            {/* 핵심 지표 — flex-1로 늘어나 적용 조건을 바닥에 밀어냄 */}
            <div className="flex-1 p-4">
              {/* Hero: IRR */}
              <div className="mb-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
                  IRR (내부수익률)
                </p>
                <p
                  className={`mt-0.5 text-3xl font-bold tabular-nums tracking-tight ${style.heroColor}`}
                >
                  {o.irr < 0 ? "계산불가" : pct(o.irr)}
                </p>
                {/* IRR Hero도 change 공간 고정 */}
                <div className="h-4 flex items-center">
                  {!isBase &&
                    baseOutput &&
                    o.irr >= 0 &&
                    baseOutput.irr >= 0 && (
                      <ChangeIndicator
                        value={o.irr}
                        baseValue={baseOutput.irr}
                        formatter={pct}
                      />
                    )}
                </div>
              </div>

              {/* 구분선 */}
              <div className="mb-3 border-t border-(--color-border)" />

              {/* 지표 목록 */}
              <div className="divide-y divide-(--color-border)">
                <MetricRow
                  label="Cap Rate"
                  value={pct(o.cap_rate)}
                  change={
                    !isBase && baseOutput ? (
                      <ChangeIndicator
                        value={o.cap_rate}
                        baseValue={baseOutput.cap_rate}
                        formatter={pct}
                      />
                    ) : undefined
                  }
                />
                <MetricRow
                  label="Cash-on-Cash"
                  value={pct(o.cash_on_cash_return)}
                  change={
                    !isBase && baseOutput ? (
                      <ChangeIndicator
                        value={o.cash_on_cash_return}
                        baseValue={baseOutput.cash_on_cash_return}
                        formatter={pct}
                      />
                    ) : undefined
                  }
                />
                <MetricRow
                  label="월 순현금흐름"
                  value={`${o.monthly_cash_flow >= 0 ? "" : "-"}${krw(Math.abs(o.monthly_cash_flow))}원`}
                  change={
                    !isBase && baseOutput ? (
                      <ChangeIndicator
                        value={o.monthly_cash_flow}
                        baseValue={baseOutput.monthly_cash_flow}
                        formatter={(v) =>
                          `${v >= 0 ? "" : "-"}${krw(Math.abs(v))}원`
                        }
                      />
                    ) : undefined
                  }
                />
                <MetricRow
                  label="NPV"
                  value={`${o.npv >= 0 ? "" : "-"}${krw(Math.abs(o.npv))}원`}
                  change={
                    !isBase && baseOutput ? (
                      <ChangeIndicator
                        value={o.npv}
                        baseValue={baseOutput.npv}
                        formatter={(v) =>
                          `${v >= 0 ? "" : "-"}${krw(Math.abs(v))}원`
                        }
                      />
                    ) : undefined
                  }
                />
                {o.dscr > 0 && (
                  <MetricRow
                    label="DSCR"
                    value={o.dscr.toFixed(2)}
                    change={
                      !isBase && baseOutput && baseOutput.dscr > 0 ? (
                        <ChangeIndicator
                          value={o.dscr}
                          baseValue={baseOutput.dscr}
                          formatter={(v) => v.toFixed(2)}
                        />
                      ) : undefined
                    }
                  />
                )}
              </div>
            </div>

            {/* 적용 조건 — 항상 렌더링, 고정 높이로 3열 하단 일치 */}
            <div className="flex min-h-[110px] flex-col justify-start border-t border-(--color-border) bg-(--color-surface) px-4 py-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
                적용 조건
              </p>
              {isBase ? (
                <p className="text-xs text-(--color-muted-light)">
                  기준값 그대로 적용
                </p>
              ) : (
                <div className="space-y-1 text-xs text-(--color-muted)">
                  {scenario.params.interest_rate_delta > 0 && (
                    <p>
                      금리 {scenario.type === "bear" ? "+" : "-"}
                      {(scenario.params.interest_rate_delta * 100).toFixed(1)}%p
                    </p>
                  )}
                  {scenario.type === "bear" &&
                    scenario.params.vacancy_rate_delta > 0 && (
                      <p>
                        공실률 +
                        {(scenario.params.vacancy_rate_delta * 100).toFixed(0)}%
                      </p>
                    )}
                  {scenario.params.rent_delta > 0 && (
                    <p>
                      임대료 {scenario.type === "bear" ? "-" : "+"}
                      {(scenario.params.rent_delta * 100).toFixed(0)}%
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
