// ── 취득세 / 중개수수료 계산 (2026년 기준) ─────────────────
// 상업용 부동산 취득세:
//   취득세 4.0% + 지방교육세 0.4% + 농어촌특별세 0.2% = 4.6%
// 중개수수료:
//   법정 상한 0.9% (거래가 기준)

// ── 취득세 계산 (상업용 기준) ─────────────────────────────
// purchasePrice: 매수가 (원)
// 반환: 취득세 + 지방세 합계 (원)
export function calculateAcquisitionTax(
  purchasePrice: number,
  taxRate = 0.046, // 취득세 4.0% + 지방교육세 0.4% + 농특세 0.2%
): number {
  if (purchasePrice <= 0) return 0;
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
