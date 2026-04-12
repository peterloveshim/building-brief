// ── DSCR 계산 ──────────────────────────────────────────────
// DSCR = NOI / 연간 원리금 상환액
// annualDebtService=0이면 -1 반환 (대출 없음 sentinel)
export function calculateDSCR(noi: number, annualDebtService: number): number {
  if (annualDebtService === 0) return -1;
  return noi / annualDebtService;
}
