// ── Cap Rate 계산 ───────────────────────────────────────────
// Cap Rate = NOI / 매수가
// purchasePrice=0이면 0 반환 (0 나누기 방지)
export function calculateCapRate(noi: number, purchasePrice: number): number {
  if (purchasePrice === 0) return 0;
  return noi / purchasePrice;
}
