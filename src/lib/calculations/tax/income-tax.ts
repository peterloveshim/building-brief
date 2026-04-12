// ── 임대소득세 계산 (2026년 세율 기준) ────────────────────
// annualRentalIncome: 연간 총 임대수입 (원)
// isRegistered: 임대사업자 등록 여부 (주거용에만 영향)
// propertyType: 'commercial' — 상업용 (항상 종합과세)
//               'residential' — 주거용 (2천만 이하 분리과세 선택 가능)
// 반환: 연간 임대소득세 (원)

// 종합소득세 누진세율 (2026)
const COMPREHENSIVE_TAX_BRACKETS = [
  { limit: 14_000_000, rate: 0.06, deduction: 0 },
  { limit: 50_000_000, rate: 0.15, deduction: 1_260_000 },
  { limit: 88_000_000, rate: 0.24, deduction: 5_760_000 },
  { limit: 150_000_000, rate: 0.35, deduction: 15_440_000 },
  { limit: 300_000_000, rate: 0.38, deduction: 19_940_000 },
  { limit: 500_000_000, rate: 0.4, deduction: 25_940_000 },
  { limit: 1_000_000_000, rate: 0.42, deduction: 35_940_000 },
  { limit: Infinity, rate: 0.45, deduction: 65_940_000 },
];

function applyProgressiveRate(
  base: number,
  brackets: { limit: number; rate: number; deduction: number }[],
): number {
  for (const { limit, rate, deduction } of brackets) {
    if (base <= limit) {
      return Math.round(base * rate - deduction);
    }
  }
  const last = brackets[brackets.length - 1];
  return Math.round(base * last.rate - last.deduction);
}

export function calculateRentalIncomeTax(
  annualRentalIncome: number,
  isRegistered: boolean,
  propertyType: "residential" | "commercial" = "commercial",
  commercialExpenseRatio = 0.4, // 상업용 경비율 (기본 40%)
): number {
  if (annualRentalIncome <= 0) return 0;

  if (propertyType === "commercial") {
    // ── 상업용 임대소득세 ────────────────────────────────
    // 금액과 무관하게 항상 종합과세
    // 실제 경비율 적용 (대출이자, 보유세, 관리비 등 포함 추정)
    const taxableIncome = Math.max(
      0,
      Math.round(annualRentalIncome * (1 - commercialExpenseRatio)),
    );
    const tax = applyProgressiveRate(taxableIncome, COMPREHENSIVE_TAX_BRACKETS);
    return Math.round(Math.max(0, tax) * 1.1); // 지방소득세 10%
  }

  // ── 주거용 임대소득세 ──────────────────────────────────
  const THRESHOLD = 20_000_000; // 2천만원 분리과세 기준

  if (annualRentalIncome <= THRESHOLD) {
    // 분리과세 (선택적, 2천만원 이하 — 주택 전용)
    // 필요경비율: 등록 60%, 미등록 50%
    const expenseRatio = isRegistered ? 0.6 : 0.5;
    // 기본공제: 등록 400만원, 미등록 200만원
    const basicDeduction = isRegistered ? 4_000_000 : 2_000_000;

    const income = Math.round(annualRentalIncome * (1 - expenseRatio));
    const taxableIncome = Math.max(0, income - basicDeduction);
    const tax = Math.round(taxableIncome * 0.14); // 분리과세 세율 14%
    return Math.round(tax * 1.1); // 지방소득세 10%
  } else {
    // 종합과세 (2천만원 초과 — 주택)
    // 필요경비율: 등록 60%, 미등록 50%
    const expenseRatio = isRegistered ? 0.6 : 0.5;
    const taxableIncome = Math.round(annualRentalIncome * (1 - expenseRatio));

    const tax = applyProgressiveRate(taxableIncome, COMPREHENSIVE_TAX_BRACKETS);
    return Math.round(Math.max(0, tax) * 1.1); // 지방소득세 10%
  }
}
