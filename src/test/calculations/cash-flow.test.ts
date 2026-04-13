import { describe, it, expect } from "vitest";
import {
  generateAnnualCashFlows,
  calculateSalePrice,
} from "@/lib/calculations/cash-flow";
import { calculateLoanSchedule } from "@/lib/calculations/loan";
import type { CalculationInput } from "@/types";

// ── 테스트 픽스처 ──────────────────────────────────────────
const baseInput: CalculationInput = {
  property: {
    id: "prop-1",
    user_id: "user-1",
    address: "서울시 강남구",
    purchase_price: 3_000_000_000,
    land_area: 200,
    building_area: 500,
    floors: 5,
    underground_floors: 0,
    building_standard_price: 0,
    usage_type: "상업용",
    built_year: 2010,
    zoning: "일반상업지역",
    far_limit: 800,
    bcr_limit: 60,
    official_land_price: 500_000_000,
    is_favorite: false,
    tags: [],
    owner_type: "individual" as const,
    created_at: "2024-01-01",
    updated_at: "2024-01-01",
  },
  leaseUnits: [
    {
      id: "u1",
      property_id: "prop-1",
      floor: 1,
      unit_number: "101",
      area: 100,
      monthly_rent: 5_000_000,
      deposit: 0,
      is_vacant: false,
    },
    {
      id: "u2",
      property_id: "prop-1",
      floor: 2,
      unit_number: "201",
      area: 100,
      monthly_rent: 4_000_000,
      deposit: 0,
      is_vacant: false,
    },
  ],
  financing: {
    id: "fin-1",
    property_id: "prop-1",
    equity: 1_500_000_000,
    loan_amount: 1_500_000_000,
    interest_rate: 0.04,
    loan_term_months: 240,
    grace_period_months: 0,
    repayment_method: "equal_payment",
  },
  saleAssumption: {
    id: "sale-1",
    property_id: "prop-1",
    holding_period_years: 5,
    sale_price_method: "exit_cap_rate",
    annual_growth_rate: 0.02,
    exit_cap_rate: 0.05,
    manual_sale_price: 0,
  },
};

describe("generateAnnualCashFlows", () => {
  it("5년 보유 — 배열 길이 5", () => {
    const loanSchedule = calculateLoanSchedule(
      baseInput.financing!.loan_amount,
      baseInput.financing!.interest_rate,
      baseInput.financing!.loan_term_months,
      baseInput.financing!.grace_period_months,
      baseInput.financing!.repayment_method,
    );
    const flows = generateAnnualCashFlows(baseInput, loanSchedule);
    expect(flows.length).toBe(5);
  });

  it("각 연도 year 필드가 1~5로 순서대로 증가", () => {
    const loanSchedule = calculateLoanSchedule(
      baseInput.financing!.loan_amount,
      baseInput.financing!.interest_rate,
      baseInput.financing!.loan_term_months,
      baseInput.financing!.grace_period_months,
      baseInput.financing!.repayment_method,
    );
    const flows = generateAnnualCashFlows(baseInput, loanSchedule);
    flows.forEach((flow, i) => {
      expect(flow.year).toBe(i + 1);
    });
  });

  it("임대료 상승률 2% 반영 — 2년째 gross_rental_income > 1년째", () => {
    const loanSchedule = calculateLoanSchedule(
      baseInput.financing!.loan_amount,
      baseInput.financing!.interest_rate,
      baseInput.financing!.loan_term_months,
      baseInput.financing!.grace_period_months,
      baseInput.financing!.repayment_method,
    );
    const flows = generateAnnualCashFlows(baseInput, loanSchedule);
    expect(flows[1].gross_rental_income).toBeGreaterThan(
      flows[0].gross_rental_income,
    );
  });

  it("대출 있는 케이스 — debt_service > 0", () => {
    const loanSchedule = calculateLoanSchedule(
      baseInput.financing!.loan_amount,
      baseInput.financing!.interest_rate,
      baseInput.financing!.loan_term_months,
      baseInput.financing!.grace_period_months,
      baseInput.financing!.repayment_method,
    );
    const flows = generateAnnualCashFlows(baseInput, loanSchedule);
    expect(flows[0].debt_service).toBeGreaterThan(0);
  });

  it("대출 없는 케이스 (빈 스케줄) — debt_service = 0", () => {
    const flows = generateAnnualCashFlows(baseInput, []);
    flows.forEach((flow) => {
      expect(flow.debt_service).toBe(0);
    });
  });

  it("net_cash_flow = net_operating_income - debt_service", () => {
    const loanSchedule = calculateLoanSchedule(
      baseInput.financing!.loan_amount,
      baseInput.financing!.interest_rate,
      baseInput.financing!.loan_term_months,
      baseInput.financing!.grace_period_months,
      baseInput.financing!.repayment_method,
    );
    const flows = generateAnnualCashFlows(baseInput, loanSchedule);
    flows.forEach((flow) => {
      expect(flow.net_cash_flow).toBe(
        flow.net_operating_income - flow.debt_service,
      );
    });
  });

  it("1년도 GPR = (5백만 + 4백만) * 12 = 108_000_000", () => {
    const flows = generateAnnualCashFlows(baseInput, []);
    expect(flows[0].gross_rental_income).toBe(108_000_000);
  });
});

describe("calculateSalePrice", () => {
  it("exit_cap_rate 방식 — NOI / cap rate", () => {
    // NOI 약 70.2M (108M * 65%), exit_cap_rate 5% → 매각가 약 1.4B
    const finalNOI = 70_200_000;
    const price = calculateSalePrice(baseInput, finalNOI);
    expect(price).toBeCloseTo(finalNOI / 0.05, -6);
  });

  it("annual_growth_rate 방식 — 취득가 * (1+rate)^years", () => {
    const input: CalculationInput = {
      ...baseInput,
      saleAssumption: {
        ...baseInput.saleAssumption,
        sale_price_method: "annual_growth_rate",
      },
    };
    const price = calculateSalePrice(input, 0);
    const expected = Math.round(3_000_000_000 * Math.pow(1.02, 5));
    expect(price).toBe(expected);
  });

  it("manual 방식 — 지정 금액 반환", () => {
    const input: CalculationInput = {
      ...baseInput,
      saleAssumption: {
        ...baseInput.saleAssumption,
        sale_price_method: "manual",
        manual_sale_price: 3_500_000_000,
      },
    };
    expect(calculateSalePrice(input, 0)).toBe(3_500_000_000);
  });
});
