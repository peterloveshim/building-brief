// ── 취득세 / 중개수수료 계산 (2026년 기준) ─────────────────
// 상업용 부동산 취득세:
//   개인: 취득세 4.0% + 지방교육세 0.4% + 농어촌특별세 0.2% = 4.6%
//   법인(임대 목적): 개인과 동일 4.6% (임대 목적 법인은 과밀억제권역 중과 제외)
//   법인(사업용, 과밀억제권역): 3배 중과 → 취득세 12.0% + 지방교육세 0.4% + 농특세 0.2% ≈ 12.6%
// 중개수수료:
//   법정 상한 0.9% (거래가 기준)

// ── 취득세 계산 (상업용 기준) ─────────────────────────────
// purchasePrice: 매수가 (원)
// taxRate: 취득세 합산율 (기본 0.046 = 4.6%)
// ownerType: 소유자 유형 ('individual' | 'corporation')
// isOverconcentrationArea: 과밀억제권역 사업용 취득 여부
//   true → 3배 중과 적용 (취득세 4.0% × 3 + 지방교육세 0.4% + 농특세 0.2% ≒ 12.6%)
//   false(기본) → 임대 목적 법인은 중과 제외, 개인과 동일 4.6%
// 반환: 취득세 + 지방세 합계 (원)
export function calculateAcquisitionTax(
  purchasePrice: number,
  taxRate = 0.046,
  ownerType: "individual" | "corporation" = "individual",
  isOverconcentrationArea = false, // 과밀억제권역 사업용 취득 (임대 목적은 기본 false)
): number {
  if (purchasePrice <= 0) return 0;

  // 법인이 과밀억제권역에서 사업용(비임대) 목적으로 취득 → 3배 중과
  // 꼬마빌딩 임대 목적 법인은 대부분 중과 제외 → isOverconcentrationArea 기본값 false
  if (ownerType === "corporation" && isOverconcentrationArea) {
    // 일반 과밀억제권역 취득 중과 (지방세법 §13 ②):
    //   표준세율(4%) + 중과기준세율(2%) × 2 = 8% + 교육세 0.4% + 농특세 0.2% = 8.6%
    // ※ 법인 설립·전입 5년 이내 취득(§13 ①)은 최대 12.6%까지 올라갈 수 있음.
    //   그 경우 acquisitionTaxRate를 직접 입력해 override할 것.
    const HEAVY_TAX_RATE = 0.086;
    return Math.round(purchasePrice * HEAVY_TAX_RATE);
  }

  return Math.round(purchasePrice * taxRate);
}

// ── 중개수수료 계산 ────────────────────────────────────────
// purchasePrice: 매수가 (원)
// feeRate: 수수료율 (기본 0.9% 상한)
// 반환: 중개수수료 (원)
export function calculateBrokerageFee(
  purchasePrice: number,
  feeRate = 0.009,
): number {
  if (purchasePrice <= 0) return 0;
  return Math.round(purchasePrice * feeRate);
}
