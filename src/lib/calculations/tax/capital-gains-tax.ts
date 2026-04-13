// ── 양도소득세 / 법인 양도 법인세 계산 (2026년 세율 기준) ──
// gainAmount: 양도차익 (양도가 - 취득가 - 필요경비, 원)
// holdingYears: 보유기간 (년) — 개인 전용 (장기보유특별공제 계산용)
// 반환: 양도소득세 + 지방소득세 합계 (원)
//
// 법인 양도차익:
//   calculateCorporateTransferTax() 사용 — 장기보유특별공제 없음
//   양도차익 → 법인 소득에 합산 → 법인세율 10%/20%/22%/25% 적용

// 종합소득세 누진세율 (양도세 기본세율, 2026)
const BASIC_TAX_BRACKETS = [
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

// ── 장기보유특별공제율 계산 ────────────────────────────────
// 비주거용 부동산: 3년 이상 연 2%, 최대 30% (15년 이상)
function getLongTermHoldingDeductionRate(holdingYears: number): number {
  if (holdingYears < 3) return 0;
  return Math.min(holdingYears * 0.02, 0.3);
}

// ── 법인세율 구간 (2026 — 2023년 개정 적용) ──────────────────
// 2023년 세법 개정으로 각 구간 세율 1%p 인하. 누진공제액은 불변.
const CORPORATE_TAX_BRACKETS = [
  { limit: 200_000_000, rate: 0.09, deduction: 0 },
  { limit: 20_000_000_000, rate: 0.19, deduction: 20_000_000 },
  { limit: 300_000_000_000, rate: 0.21, deduction: 420_000_000 },
  { limit: Infinity, rate: 0.24, deduction: 9_420_000_000 },
];

function applyCorporateProgressiveRate(base: number): number {
  for (const { limit, rate, deduction } of CORPORATE_TAX_BRACKETS) {
    if (base <= limit) {
      return Math.round(base * rate - deduction);
    }
  }
  const last = CORPORATE_TAX_BRACKETS[CORPORATE_TAX_BRACKETS.length - 1];
  return Math.round(base * last.rate - last.deduction);
}

// ── 법인 양도차익 법인세 계산 ──────────────────────────────
// gainAmount: 양도차익 (원) — 장부가액·필요경비 공제 완료된 금액
// options.isNonBusinessLand: 비사업용 토지 해당 여부
//   true → 법인세법 §55의2 추가과세 10% 가산 (꼬마빌딩 중 나대지기간 초과·업무무관 자산)
// 반환: 법인세 + 추가과세(해당 시) + 지방소득세 합계 (원)
// 주의: 장기보유특별공제 없음, 기본공제 없음
// ※ 지방소득세는 법인세액 × 10%로 근사 적용
export function calculateCorporateTransferTax(
  gainAmount: number,
  options: { isNonBusinessLand?: boolean } = {},
): number {
  if (gainAmount <= 0) return 0;
  const baseTax = applyCorporateProgressiveRate(gainAmount);
  // 비사업용 토지 추가과세 (법인세법 §55의2)
  const additionalTax =
    (options.isNonBusinessLand ?? false) ? Math.round(gainAmount * 0.1) : 0;
  return Math.round(Math.max(0, baseTax + additionalTax) * 1.1);
}

export function calculateCapitalGainsTax(
  gainAmount: number,
  holdingYears: number,
): number {
  if (gainAmount <= 0) return 0;

  // ── 보유기간별 세율 적용 ──────────────────────────────
  let taxableGain = gainAmount;

  if (holdingYears < 1) {
    // 1년 미만: 단일세율 50%
    const tax = Math.round(taxableGain * 0.5);
    return Math.round(tax * 1.1); // 지방소득세 10%
  }

  if (holdingYears < 2) {
    // 1~2년 미만: 단일세율 40%
    const tax = Math.round(taxableGain * 0.4);
    return Math.round(tax * 1.1);
  }

  // 2년 이상: 기본세율 적용
  // 장기보유특별공제 차감
  const deductionRate = getLongTermHoldingDeductionRate(holdingYears);
  taxableGain = Math.round(gainAmount * (1 - deductionRate));

  // 양도소득 기본공제 250만원
  taxableGain = Math.max(0, taxableGain - 2_500_000);

  const tax = applyProgressiveRate(taxableGain, BASIC_TAX_BRACKETS);
  // 지방소득세 10% 가산
  return Math.round(Math.max(0, tax) * 1.1);
}
