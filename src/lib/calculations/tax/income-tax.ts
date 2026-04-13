// ── 임대소득세 / 법인세 계산 (2026년 세율 기준) ────────────
// annualRentalIncome: 연간 총 임대수입 (원)
// isRegistered: 임대사업자 등록 여부 (주거용에만 영향)
// propertyType: 'commercial' — 상업용 (항상 종합과세)
//               'residential' — 주거용 (2천만 이하 분리과세 선택 가능)
// 반환: 연간 임대소득세 (원)
//
// 법인 임대소득:
//   calculateCorporateRentalTax() 사용 — 소득세 아닌 법인세 과세
//   법인세율: 2억 이하 10%, 2억~200억 20%, 200억~3000억 22%, 초과 25%
//   지방소득세: 법인세의 10% 가산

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

// ── 법인세율 구간 (2026 — 2023년 개정 적용) ──────────────────
// 2023년 세법 개정으로 각 구간 세율 1%p 인하. 누진공제액은 불변.
const CORPORATE_TAX_BRACKETS = [
  { limit: 200_000_000, rate: 0.09, deduction: 0 }, // 2억 이하 9%
  { limit: 20_000_000_000, rate: 0.19, deduction: 20_000_000 }, // 200억 이하 19%
  { limit: 300_000_000_000, rate: 0.21, deduction: 420_000_000 }, // 3,000억 이하 21%
  { limit: Infinity, rate: 0.24, deduction: 9_420_000_000 }, // 초과 24%
];

// ── 법인 임대소득세 (법인세) 계산 ─────────────────────────
// 법인은 경비율 추계 제도 없음 — NOI에서 실제 비용 차감 방식 적용
// noi: 연간 NOI (이미 OPEX 차감 완료된 값)
// annualInterestExpense: 연간 대출이자
// annualDepreciation: 연간 감가상각비 (건물가 × 건물비율 ÷ 40)
// annualMaintCost: 법인 연간 유지비 (장부기장료 등)
// 반환: 연간 법인세 + 지방소득세 합계 (원)
// ※ 지방소득세는 법인세액 × 10%로 근사 적용 (엄밀히는 과표 기준 별도 세율)
export function calculateCorporateRentalTax(
  noi: number,
  annualInterestExpense: number,
  annualDepreciation: number,
  annualMaintCost = 0,
): number {
  if (noi <= 0) return 0;

  // 법인 과세표준 = NOI - 이자비용 - 감가상각비 - 법인유지비
  const taxableIncome = Math.max(
    0,
    noi - annualInterestExpense - annualDepreciation - annualMaintCost,
  );
  const tax = applyProgressiveRate(taxableIncome, CORPORATE_TAX_BRACKETS);
  return Math.round(Math.max(0, tax) * 1.1); // 지방소득세 10% (근사치)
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
