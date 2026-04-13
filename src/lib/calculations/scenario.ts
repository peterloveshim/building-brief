import type { CalculationInput, ScenarioParams, ScenarioResult } from "@/types";
import { calculateAnalysis } from "./index";

// ── 슬라이더 기본값 & 범위 상수 ──────────────────────────────
export const SCENARIO_SLIDER_DEFAULTS = {
  interestRateDelta: 0.01, // 기본 ±1%p
  vacancyRateDelta: 0.05, // 기본 +5%
  rentDelta: 0.05, // 기본 ±5%
};

export const SCENARIO_SLIDER_RANGES = {
  interestRate: { min: 0, max: 0.03, step: 0.005 }, // 0 ~ +3%p
  vacancyRate: { min: 0, max: 0.2, step: 0.01 }, // 0 ~ 20%
  rentDelta: { min: 0, max: 0.2, step: 0.01 }, // 0 ~ ±20%
};

/**
 * 기준 입력에 ScenarioParams delta를 적용하여 비관/기준/낙관 3개 시나리오를 계산한다.
 *
 * Bear:  금리 +delta, 공실률 +delta, 임대료 -delta
 * Base:  원본 입력값 그대로
 * Bull:  금리 -delta, 공실률 0 (현재 공실률 유지), 임대료 +delta
 */
export function generateScenarios(
  baseInput: CalculationInput,
  params: Pick<
    ScenarioParams,
    "interest_rate_delta" | "vacancy_rate_delta" | "rent_delta"
  >,
): ScenarioResult[] {
  const { interest_rate_delta, vacancy_rate_delta, rent_delta } = params;
  const baseAssumptions = baseInput.assumptions ?? {};
  const baseFinancing = baseInput.financing;
  const baseVacancyRate = baseAssumptions.vacancyRate ?? 0;

  // ── 비관 시나리오 ──────────────────────────────────────────
  const bearFinancing = baseFinancing
    ? {
        ...baseFinancing,
        interest_rate: Math.max(
          0,
          baseFinancing.interest_rate + interest_rate_delta,
        ),
      }
    : undefined;

  // 임대료 delta 적용: 각 호실의 monthly_rent 조정
  const bearLeaseUnits = baseInput.leaseUnits.map((unit) => ({
    ...unit,
    monthly_rent: Math.max(0, Math.round(unit.monthly_rent * (1 - rent_delta))),
  }));

  const bearInput: CalculationInput = {
    ...baseInput,
    financing: bearFinancing,
    leaseUnits: bearLeaseUnits,
    assumptions: {
      ...baseAssumptions,
      vacancyRate: Math.min(1, baseVacancyRate + vacancy_rate_delta),
      // 법인 연간 이자: 금리 변동 반영
      ...(baseAssumptions.corporateAnnualInterest !== undefined && bearFinancing
        ? {
            corporateAnnualInterest: Math.round(
              bearFinancing.loan_amount * bearFinancing.interest_rate,
            ),
          }
        : {}),
    },
  };

  // ── 기준 시나리오 ──────────────────────────────────────────
  const baseResult = calculateAnalysis(baseInput);

  // ── 낙관 시나리오 ──────────────────────────────────────────
  const bullFinancing = baseFinancing
    ? {
        ...baseFinancing,
        interest_rate: Math.max(
          0,
          baseFinancing.interest_rate - interest_rate_delta,
        ),
      }
    : undefined;

  const bullLeaseUnits = baseInput.leaseUnits.map((unit) => ({
    ...unit,
    monthly_rent: Math.round(unit.monthly_rent * (1 + rent_delta)),
  }));

  const bullInput: CalculationInput = {
    ...baseInput,
    financing: bullFinancing,
    leaseUnits: bullLeaseUnits,
    assumptions: {
      ...baseAssumptions,
      // 낙관: 공실률은 기준 그대로 유지
      ...(baseAssumptions.corporateAnnualInterest !== undefined && bullFinancing
        ? {
            corporateAnnualInterest: Math.round(
              bullFinancing.loan_amount * bullFinancing.interest_rate,
            ),
          }
        : {}),
    },
  };

  const bearScenarioParams: ScenarioParams = {
    type: "bear",
    label: "비관 시나리오",
    interest_rate_delta,
    vacancy_rate_delta,
    rent_delta,
  };

  const baseScenarioParams: ScenarioParams = {
    type: "base",
    label: "기준 시나리오",
    interest_rate_delta: 0,
    vacancy_rate_delta: 0,
    rent_delta: 0,
  };

  const bullScenarioParams: ScenarioParams = {
    type: "bull",
    label: "낙관 시나리오",
    interest_rate_delta,
    vacancy_rate_delta,
    rent_delta,
  };

  return [
    {
      type: "bear",
      label: "비관 시나리오",
      params: bearScenarioParams,
      output: calculateAnalysis(bearInput),
    },
    {
      type: "base",
      label: "기준 시나리오",
      params: baseScenarioParams,
      output: baseResult,
    },
    {
      type: "bull",
      label: "낙관 시나리오",
      params: bullScenarioParams,
      output: calculateAnalysis(bullInput),
    },
  ];
}
