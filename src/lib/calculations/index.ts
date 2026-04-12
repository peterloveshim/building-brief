import type { CalculationInput, CalculationOutput } from "@/types";
import { calculateNOI } from "./noi";
import { calculateCapRate } from "./cap-rate";
import { calculateLoanSchedule, calculateAnnualDebtService } from "./loan";
import { calculateDSCR } from "./dscr";
import { calculateCashOnCash } from "./cash-on-cash";
import { generateAnnualCashFlows, calculateSalePrice } from "./cash-flow";
import { calculateIRR } from "./irr";
import { calculateNPV } from "./npv";
import { calculatePropertyTax } from "./tax/property-tax";
import { calculateRentalIncomeTax } from "./tax/income-tax";
import { calculateCapitalGainsTax } from "./tax/capital-gains-tax";
import {
  calculateAcquisitionTax,
  calculateBrokerageFee,
} from "./tax/acquisition-tax";

// ── 통합 계산 함수 ─────────────────────────────────────────
// assumptions가 없으면 calculation-engine.md 기준 법정 기본값 전체 적용
export function calculateAnalysis(input: CalculationInput): CalculationOutput {
  const { property, leaseUnits, financing, saleAssumption, assumptions } =
    input;

  // ── 가정값 확정: 사용자 입력 우선, 없으면 법정 기본값 ──
  const opexRatio = assumptions?.opexRatio ?? 0.25;
  const vacancyRate = assumptions?.vacancyRate ?? 0;
  const annualCapex = assumptions?.annualCapexAmount ?? 0;
  const acqTaxRate = assumptions?.acquisitionTaxRate ?? 0.046;
  const brokerageRate = assumptions?.brokerageFeeRate ?? 0.009;
  const salebrokerRate = assumptions?.saleBrokerageFeeRate ?? 0.009;
  const loanSetupRate = assumptions?.loanSetupCostRate ?? 0;
  const aggregationType = assumptions?.aggregationType ?? "separate";
  const isRegistered = assumptions?.isRegistered ?? false;
  const expenseRatio = assumptions?.commercialExpenseRatio ?? 0.4;
  const discountRate = assumptions?.discountRate ?? 0.065;

  // 1. 대출 상환 스케줄
  const loanSchedule =
    financing && financing.loan_amount > 0
      ? calculateLoanSchedule(
          financing.loan_amount,
          financing.interest_rate,
          financing.loan_term_months,
          financing.grace_period_months,
          financing.repayment_method,
        )
      : [];

  // 2. 연간 원리금 상환액
  const annualDebtService = calculateAnnualDebtService(loanSchedule);

  // 3. NOI 계산 (1년차 기준, 가정값 반영)
  const noiResult = calculateNOI(leaseUnits, vacancyRate, opexRatio);

  // 4. Cap Rate
  const capRate = calculateCapRate(noiResult.noi, property.purchase_price);

  // 5. DSCR
  const dscr = calculateDSCR(noiResult.noi, annualDebtService);

  // 6. 연도별 현금흐름표 (가정값 전달)
  const annualCashFlows = generateAnnualCashFlows(
    input,
    loanSchedule,
    opexRatio,
    vacancyRate,
    annualCapex,
  );

  // 7. 매각가 계산 (마지막 연도 NOI 기준)
  const finalYearFlow = annualCashFlows[annualCashFlows.length - 1];
  const finalYearNOI = finalYearFlow?.net_operating_income ?? noiResult.noi;
  const salePrice = calculateSalePrice(input, finalYearNOI);

  // 8. 취득 부대비용 (취득세 + 매입중개비 + 대출부대비용)
  const purchasePrice = property.purchase_price;
  const acquisitionTax = calculateAcquisitionTax(purchasePrice, acqTaxRate);
  const brokerageFee = calculateBrokerageFee(purchasePrice, brokerageRate);
  const loanSetupCost = Math.round(
    (financing?.loan_amount ?? 0) * loanSetupRate,
  );

  // 9. 매각 중개수수료 (매각 시점 현금유출)
  const saleBrokerageFee = calculateBrokerageFee(salePrice, salebrokerRate);

  // 10. 양도소득세 (취득세+매입중개비를 필요경비로 공제)
  const equity = financing?.equity ?? purchasePrice;
  const gainAmount = Math.max(
    0,
    salePrice - purchasePrice - acquisitionTax - brokerageFee,
  );
  const capitalGainsTax = calculateCapitalGainsTax(
    gainAmount,
    saleAssumption.holding_period_years,
  );

  // 11. IRR용 현금흐름 구성
  // 초기 투입 = 자기자본 + 취득세 + 매입중개비 + 대출부대비용
  const initialInvestment =
    equity + acquisitionTax + brokerageFee + loanSetupCost;
  const irrCashFlows: number[] = [-initialInvestment];
  annualCashFlows.forEach((flow, i) => {
    if (i === annualCashFlows.length - 1) {
      // 마지막 해: NCF + 매각가 - 양도세 - 매각중개비 - 대출 잔액
      const loanBalance =
        loanSchedule.length > 0
          ? loanSchedule[loanSchedule.length - 1].balance
          : 0;
      irrCashFlows.push(
        flow.net_cash_flow +
          salePrice -
          capitalGainsTax -
          saleBrokerageFee -
          loanBalance,
      );
    } else {
      irrCashFlows.push(flow.net_cash_flow);
    }
  });

  // 12. IRR / NPV
  const irr = calculateIRR(irrCashFlows);
  const npv =
    calculateNPV(irrCashFlows.slice(1), discountRate) + irrCashFlows[0];

  // 13. Cash-on-Cash (1년차 기준)
  const firstYearCashFlow = annualCashFlows[0]?.net_cash_flow ?? 0;
  const cashOnCash = calculateCashOnCash(firstYearCashFlow, equity);

  // 14. 세금 내역
  const annualPropertyTax = calculatePropertyTax(
    property.official_land_price ?? 0,
    property.building_standard_price ?? 0,
    aggregationType,
  );
  const annualRentalIncomeTax = calculateRentalIncomeTax(
    noiResult.grossRent,
    isRegistered,
    "commercial",
    expenseRatio,
  );

  const taxDetails = {
    property_tax: annualPropertyTax,
    rental_income_tax: annualRentalIncomeTax,
    transfer_tax: capitalGainsTax,
    acquisition_tax: acquisitionTax,
    brokerage_fee: brokerageFee,
    total_tax:
      annualPropertyTax +
      annualRentalIncomeTax +
      capitalGainsTax +
      acquisitionTax +
      brokerageFee,
  };

  // 15. 월 순현금흐름 (1년차 기준)
  const monthlyCashFlow = Math.round(firstYearCashFlow / 12);

  return {
    cap_rate: capRate,
    cash_on_cash_return: cashOnCash,
    irr,
    npv,
    monthly_cash_flow: monthlyCashFlow,
    dscr,
    annual_cash_flows: annualCashFlows,
    tax_details: taxDetails,
    acquisition_cost: acquisitionTax + brokerageFee + loanSetupCost,
  };
}

// ── Barrel export ──────────────────────────────────────────
export {
  calculateNOI,
  calculateGrossPotentialRent,
  calculateVacancyLoss,
} from "./noi";
export { calculateCapRate } from "./cap-rate";
export { calculateLoanSchedule, calculateAnnualDebtService } from "./loan";
export type { LoanPayment } from "./loan";
export { calculateDSCR } from "./dscr";
export { calculateCashOnCash } from "./cash-on-cash";
export { generateAnnualCashFlows, calculateSalePrice } from "./cash-flow";
export { calculateIRR } from "./irr";
export { calculateNPV } from "./npv";
export { calculatePropertyTax } from "./tax/property-tax";
export type { AggregationType } from "./tax/property-tax";
export { calculateRentalIncomeTax } from "./tax/income-tax";
export { calculateCapitalGainsTax } from "./tax/capital-gains-tax";
export {
  calculateAcquisitionTax,
  calculateBrokerageFee,
} from "./tax/acquisition-tax";
