import type { AnalysisResult } from "@/types";

type MetricVariant = "positive" | "negative" | "neutral" | "warning";

type MetricCardProps = {
  label: string;
  value: string;
  subtext?: string;
  variant?: MetricVariant;
};

function MetricCard({
  label,
  value,
  subtext,
  variant = "neutral",
}: MetricCardProps) {
  const valueColor =
    variant === "positive"
      ? "text-(--color-positive)"
      : variant === "negative"
        ? "text-(--color-negative)"
        : variant === "warning"
          ? "text-(--color-warning)"
          : "text-(--color-foreground)";

  return (
    <div className="border border-(--color-border) bg-white p-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
        {label}
      </p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${valueColor}`}>
        {value}
      </p>
      {subtext && (
        <p className="mt-0.5 text-xs text-(--color-muted)">{subtext}</p>
      )}
    </div>
  );
}

function pctStr(value: number, decimals = 2): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

function krwStr(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 100_000_000) return `${sign}${(abs / 100_000_000).toFixed(1)}억원`;
  if (abs >= 10_000)
    return `${sign}${Math.floor(abs / 10_000).toLocaleString()}만원`;
  return `${sign}${abs.toLocaleString()}원`;
}

function dscrVariant(dscr: number): MetricVariant {
  if (dscr < 0) return "neutral";
  if (dscr < 1.0) return "negative";
  if (dscr < 1.2) return "warning";
  return "positive";
}

function irrVariant(irr: number, hurdleRate?: number): MetricVariant {
  if (irr < 0) return "negative";
  if (hurdleRate !== undefined && irr < hurdleRate) return "warning";
  return "positive";
}

type SummaryCardsProps = {
  result: AnalysisResult;
  hurdleRate?: number;
};

export function SummaryCards({ result, hurdleRate }: SummaryCardsProps) {
  const { cap_rate, cash_on_cash_return, irr, monthly_cash_flow, dscr } =
    result;

  const metrics: MetricCardProps[] = [
    {
      label: "Cap Rate",
      value: pctStr(cap_rate),
      subtext: "NOI 기준",
      variant:
        cap_rate >= 0.04
          ? "positive"
          : cap_rate >= 0.03
            ? "warning"
            : "negative",
    },
    {
      label: "Cash-on-Cash",
      value: pctStr(cash_on_cash_return),
      subtext: "자기자본 기준",
      variant: cash_on_cash_return >= 0 ? "positive" : "negative",
    },
    {
      label: "IRR",
      value: irr < 0 ? "계산 불가" : pctStr(irr),
      subtext: irr < 0 ? "입력값 확인 필요" : "세전 기준",
      variant: irr < 0 ? "negative" : irrVariant(irr, hurdleRate),
    },
    {
      label: "월 순현금흐름",
      value: krwStr(monthly_cash_flow),
      subtext: "대출 상환 후",
      variant: monthly_cash_flow >= 0 ? "positive" : "negative",
    },
    {
      label: "DSCR",
      value: dscr < 0 ? "N/A" : dscr.toFixed(2),
      subtext:
        dscr < 0
          ? "무대출"
          : dscr < 1.0
            ? "NOI < 원리금"
            : dscr < 1.2
              ? "주의 구간"
              : "안정적",
      variant: dscr < 0 ? "neutral" : dscrVariant(dscr),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {metrics.map((m) => (
        <MetricCard key={m.label} {...m} />
      ))}
    </div>
  );
}
