import type { LeaseUnit } from "@/types";

// ── NOI 계산 결과 타입 ─────────────────────────────────────
export type NOIResult = {
  grossRent: number; // 총임대수입 (연간, 원)
  vacancyLoss: number; // 공실손실 (연간, 원)
  opex: number; // 운영비용 (연간, 원)
  noi: number; // 순영업소득 (연간, 원)
};

// ── 총임대수입 계산 ────────────────────────────────────────
// is_vacant=false 호실의 월세 합계 * 12
export function calculateGrossPotentialRent(leaseUnits: LeaseUnit[]): number {
  const monthlyTotal = leaseUnits
    .filter((unit) => !unit.is_vacant)
    .reduce((sum, unit) => sum + unit.monthly_rent, 0);
  return monthlyTotal * 12;
}

// ── 공실손실 계산 ──────────────────────────────────────────
// vacancyRate: 0~1 범위 (예: 0.05 = 5%)
export function calculateVacancyLoss(gpr: number, vacancyRate: number): number {
  return Math.round(gpr * vacancyRate);
}

// ── NOI 계산 ───────────────────────────────────────────────
// vacancyRate: 0~1 범위 추가 공실률 (is_vacant 외 추가 적용)
// opexRatio: 0~1 범위 (예: 0.38 = 38%)
export function calculateNOI(
  leaseUnits: LeaseUnit[],
  vacancyRate: number,
  opexRatio: number,
): NOIResult {
  const grossRent = calculateGrossPotentialRent(leaseUnits);
  const vacancyLoss = calculateVacancyLoss(grossRent, vacancyRate);
  const effectiveRent = grossRent - vacancyLoss;
  const opex = Math.round(effectiveRent * opexRatio);
  const noi = effectiveRent - opex;

  return { grossRent, vacancyLoss, opex, noi };
}
