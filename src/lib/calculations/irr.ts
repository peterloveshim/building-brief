// ── IRR 계산 (Newton-Raphson) ──────────────────────────────
// cashFlows[0]: 초기 투자 (음수, 예: -1_000_000_000)
// cashFlows[1..n]: 연간 순현금흐름 (양수 또는 음수)
// 반환: 연 수익률 (0~1 범위 소수, 예: 0.084 = 8.4%)
//       수렴 실패 시 -1 반환
export function calculateIRR(cashFlows: number[]): number {
  if (cashFlows.length < 2) return -1;

  const MAX_ITERATIONS = 100;
  const TOLERANCE = 1e-7;

  // NPV 계산
  const npv = (rate: number): number =>
    cashFlows.reduce((sum, cf, i) => sum + cf / Math.pow(1 + rate, i), 0);

  // NPV 미분값 (dNPV/dRate)
  const dnpv = (rate: number): number =>
    cashFlows.reduce(
      (sum, cf, i) => sum + (-i * cf) / Math.pow(1 + rate, i + 1),
      0,
    );

  let rate = 0.1; // 초기 추정값 10%

  for (let iter = 0; iter < MAX_ITERATIONS; iter++) {
    const npvVal = npv(rate);
    const dnpvVal = dnpv(rate);

    // 미분값이 0에 가까우면 발산 → 수렴 실패
    if (Math.abs(dnpvVal) < 1e-12) return -1;

    const nextRate = rate - npvVal / dnpvVal;

    // NaN 또는 Infinity 방지
    if (!isFinite(nextRate)) return -1;

    // rate 변화량이 허용 오차 이내이면 수렴 (절대 NPV 대신 rate 변화로 판단)
    if (Math.abs(nextRate - rate) < TOLERANCE) {
      return nextRate;
    }

    rate = nextRate;
  }

  // 최대 반복 초과 → 수렴 실패
  return -1;
}
