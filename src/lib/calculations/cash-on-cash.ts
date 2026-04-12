// ── Cash-on-Cash Return 계산 ────────────────────────────────
// Cash-on-Cash = 세전 연간 순현금흐름 / 자기자본
// equity=0이면 -1 반환 (0 나누기 방지)
export function calculateCashOnCash(
  annualCashFlow: number,
  equity: number,
): number {
  if (equity === 0) return -1;
  return annualCashFlow / equity;
}
