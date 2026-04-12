// ── NPV 계산 ───────────────────────────────────────────────
// NPV = sum( cashFlows[i] / (1 + discountRate)^(i+1) )
// cashFlows[0]: 첫 번째 기간 현금흐름 (초기 투자는 별도로 차감)
export function calculateNPV(
  cashFlows: number[],
  discountRate: number,
): number {
  return cashFlows.reduce((npv, cf, i) => {
    return npv + cf / Math.pow(1 + discountRate, i + 1);
  }, 0);
}
