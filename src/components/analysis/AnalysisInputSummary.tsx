import type {
  Property,
  LeaseUnit,
  FinancingCondition,
  SaleAssumption,
} from "@/types";

type Props = {
  property: Property;
  leaseUnits: LeaseUnit[];
  financing: FinancingCondition | null;
  saleAssumption: SaleAssumption | null;
};

// ── 금액 단위 포맷 ─────────────────────────────────────────
function formatKRW(value: number): string {
  if (value >= 100_000_000) {
    const eok = value / 100_000_000;
    return `${eok % 1 === 0 ? eok.toFixed(0) : eok.toFixed(1)}억`;
  }
  if (value >= 10_000) {
    return `${Math.round(value / 10_000).toLocaleString()}만`;
  }
  return value.toLocaleString();
}

const REPAYMENT_LABELS: Record<string, string> = {
  equal_principal: "원금균등",
  equal_payment: "원리금균등",
  bullet: "만기일시",
};

const SALE_METHOD_LABELS: Record<string, string> = {
  annual_growth_rate: "연 상승률",
  exit_cap_rate: "Exit Cap",
  manual: "직접 입력",
};

// ── 섹션 구분 컴포넌트 ─────────────────────────────────────
type SummarySectionProps = {
  label: string;
  items: {
    value: string;
    variant?: "default" | "strong" | "negative" | "positive";
  }[];
};

function SummarySection({ label, items }: SummarySectionProps) {
  return (
    <div className="flex items-start gap-2 border-r border-(--color-border) pr-4 last:border-r-0 last:pr-0">
      {/* 스텝 레이블 */}
      <span className="mt-px shrink-0 text-[10px] font-semibold uppercase tracking-wider text-(--color-muted-light)">
        {label}
      </span>
      {/* 값 목록 */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        {items.map((item, i) => (
          <span
            key={i}
            className={
              item.variant === "strong"
                ? "text-xs font-semibold text-(--color-foreground)"
                : item.variant === "negative"
                  ? "text-xs font-medium tabular-nums text-(--color-negative)"
                  : item.variant === "positive"
                    ? "text-xs font-medium tabular-nums text-(--color-positive)"
                    : "text-xs text-(--color-muted)"
            }
          >
            {item.value}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── 메인 컴포넌트 ──────────────────────────────────────────
export function AnalysisInputSummary({
  property,
  leaseUnits,
  financing,
  saleAssumption,
}: Props) {
  // ── Step 0: 소유자 유형 ────────────────────────────────
  const ownerLabel = property.owner_type === "corporation" ? "법인" : "개인";

  // ── Step 1: 매물 기본정보 ──────────────────────────────
  const step1Items: SummarySectionProps["items"] = [
    { value: property.address || "주소 미입력", variant: "strong" },
    { value: formatKRW(property.purchase_price) },
    { value: `대지 ${property.land_area.toLocaleString()}㎡` },
    { value: `연면적 ${property.building_area.toLocaleString()}㎡` },
    { value: `${property.floors}층` },
  ];

  // ── Step 2: 임대 현황 ──────────────────────────────────
  const vacantCount = leaseUnits.filter((u) => u.is_vacant).length;
  const totalMonthlyRent = leaseUnits
    .filter((u) => !u.is_vacant)
    .reduce((sum, u) => sum + u.monthly_rent, 0);

  const step2Items: SummarySectionProps["items"] | null =
    leaseUnits.length > 0
      ? [
          { value: `${leaseUnits.length}호실` },
          vacantCount > 0
            ? { value: `공실 ${vacantCount}`, variant: "negative" }
            : { value: "만실", variant: "positive" },
          { value: `월 ${formatKRW(totalMonthlyRent)}` },
        ]
      : null;

  // ── Step 3: 금융 조건 ──────────────────────────────────
  const loanRatio =
    financing && property.purchase_price > 0
      ? Math.round((financing.loan_amount / property.purchase_price) * 100)
      : null;

  const step3Items: SummarySectionProps["items"] | null = financing
    ? [
        { value: `자기자본 ${formatKRW(financing.equity)}` },
        {
          value: `대출 ${formatKRW(financing.loan_amount)}${loanRatio !== null ? ` (LTV ${loanRatio}%)` : ""}`,
        },
        { value: `${financing.interest_rate}%` },
        { value: `${Math.round(financing.loan_term_months / 12)}년` },
        {
          value:
            REPAYMENT_LABELS[financing.repayment_method] ??
            financing.repayment_method,
        },
      ]
    : null;

  // ── Step 4: 매각 가정 ──────────────────────────────────
  let saleValueStr = "";
  if (saleAssumption) {
    const method = saleAssumption.sale_price_method;
    const methodLabel = SALE_METHOD_LABELS[method] ?? method;
    if (method === "annual_growth_rate") {
      saleValueStr = `${methodLabel} ${saleAssumption.annual_growth_rate}%`;
    } else if (method === "exit_cap_rate") {
      saleValueStr = `${methodLabel} ${saleAssumption.exit_cap_rate}%`;
    } else {
      saleValueStr = `${methodLabel} ${formatKRW(saleAssumption.manual_sale_price)}`;
    }
  }

  const step4Items: SummarySectionProps["items"] | null = saleAssumption
    ? [
        { value: `${saleAssumption.holding_period_years}년 보유` },
        { value: saleValueStr },
      ]
    : null;

  return (
    <div className="flex flex-wrap items-start gap-y-2 gap-x-4">
      {/* Step 0: 소유자 유형 */}
      <SummarySection label="소유자" items={[{ value: ownerLabel }]} />

      {/* Step 1: 매물 기본정보 */}
      <SummarySection label="매물" items={step1Items} />

      {/* Step 2: 임대 현황 */}
      {step2Items && <SummarySection label="임대" items={step2Items} />}

      {/* Step 3: 금융 조건 */}
      {step3Items && <SummarySection label="금융" items={step3Items} />}

      {/* Step 4: 매각 가정 */}
      {step4Items && <SummarySection label="매각" items={step4Items} />}
    </div>
  );
}
