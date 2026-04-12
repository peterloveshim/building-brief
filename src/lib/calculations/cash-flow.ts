import type { CashFlow, CalculationInput } from "@/types";
import { calculateNOI } from "@/lib/calculations/noi";
import type { LoanPayment } from "@/lib/calculations/loan";

// ── 연도별 현금흐름표 생성 ─────────────────────────────────
// input.saleAssumption.holding_period_years만큼 배열 생성
// loanSchedule: 대출 없으면 빈 배열 전달
export function generateAnnualCashFlows(
  input: CalculationInput,
  loanSchedule: LoanPayment[],
  opexRatio = 0.25, // 운영비율 (기본 25%, assumptions.opexRatio로 override 가능)
  vacancyRate = 0, // 시장 공실률 추가 (기본 0, assumptions.vacancyRate로 override 가능)
  annualCapex = 0, // 연간 자본적 지출 (기본 0, assumptions.annualCapexAmount로 override 가능)
): CashFlow[] {
  const { leaseUnits, saleAssumption } = input;
  const holdingYears = saleAssumption.holding_period_years;
  const annualGrowthRate = saleAssumption.annual_growth_rate;

  const cashFlows: CashFlow[] = [];

  for (let year = 1; year <= holdingYears; year++) {
    // 임대료 상승률 적용 (복리)
    const growthFactor = Math.pow(1 + annualGrowthRate, year - 1);

    // 임대료 상승 반영 — monthly_rent에 성장률 적용
    const adjustedUnits = leaseUnits.map((unit) => ({
      ...unit,
      monthly_rent: Math.round(unit.monthly_rent * growthFactor),
    }));

    // NOI 계산 (is_vacant 공실 + 추가 시장 공실률 반영)
    const noiResult = calculateNOI(adjustedUnits, vacancyRate, opexRatio);

    // 해당 연도 대출 상환액 합계 (month 범위: (year-1)*12+1 ~ year*12)
    const startMonth = (year - 1) * 12 + 1;
    const endMonth = year * 12;
    const debtService = loanSchedule
      .filter((p) => p.month >= startMonth && p.month <= endMonth)
      .reduce((sum, p) => sum + p.payment, 0);

    const netCashFlow = noiResult.noi - debtService - annualCapex;

    cashFlows.push({
      year,
      gross_rental_income: noiResult.grossRent,
      vacancy_loss: noiResult.vacancyLoss,
      operating_expenses: noiResult.opex,
      net_operating_income: noiResult.noi,
      debt_service: debtService,
      net_cash_flow: netCashFlow,
    });
  }

  return cashFlows;
}

// ── 매각가 계산 ────────────────────────────────────────────
// SaleAssumption의 방식에 따라 매각가 결정
export function calculateSalePrice(
  input: CalculationInput,
  finalYearNOI: number,
): number {
  const { property, saleAssumption } = input;

  switch (saleAssumption.sale_price_method) {
    case "exit_cap_rate":
      if (saleAssumption.exit_cap_rate > 0) {
        return Math.round(finalYearNOI / saleAssumption.exit_cap_rate);
      }
      return property.purchase_price;

    case "annual_growth_rate":
      return Math.round(
        property.purchase_price *
          Math.pow(
            1 + saleAssumption.annual_growth_rate,
            saleAssumption.holding_period_years,
          ),
      );

    case "manual":
      return saleAssumption.manual_sale_price > 0
        ? saleAssumption.manual_sale_price
        : property.purchase_price;

    default:
      return property.purchase_price;
  }
}
