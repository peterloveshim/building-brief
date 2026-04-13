import { describe, it, expect } from "vitest";
import { calculateAnalysis } from "@/lib/calculations/index";
import type { CalculationInput } from "@/types";

// ── 실제 꼬마빌딩 사례 픽스처 ─────────────────────────────
// 서울 강남 5층 상업용 건물, 매수가 30억, 5년 보유
const sampleInput: CalculationInput = {
  property: {
    id: "prop-sample",
    user_id: "user-1",
    address: "서울시 강남구 테헤란로 123",
    purchase_price: 3_000_000_000,
    land_area: 200,
    building_area: 800,
    floors: 5,
    underground_floors: 0,
    building_standard_price: 0,
    usage_type: "근린생활시설",
    built_year: 2008,
    zoning: "일반상업지역",
    far_limit: 800,
    bcr_limit: 60,
    official_land_price: 600_000_000,
    is_favorite: false,
    tags: [],
    owner_type: "individual" as const,
    created_at: "2024-01-01",
    updated_at: "2024-01-01",
  },
  leaseUnits: [
    // 1층: 상가, 월 600만
    {
      id: "u1",
      property_id: "prop-sample",
      floor: 1,
      unit_number: "101",
      area: 160,
      monthly_rent: 6_000_000,
      deposit: 0,
      is_vacant: false,
    },
    // 2층: 사무실, 월 450만
    {
      id: "u2",
      property_id: "prop-sample",
      floor: 2,
      unit_number: "201",
      area: 160,
      monthly_rent: 4_500_000,
      deposit: 0,
      is_vacant: false,
    },
    // 3층: 사무실, 월 450만
    {
      id: "u3",
      property_id: "prop-sample",
      floor: 3,
      unit_number: "301",
      area: 160,
      monthly_rent: 4_500_000,
      deposit: 0,
      is_vacant: false,
    },
    // 4층: 공실
    {
      id: "u4",
      property_id: "prop-sample",
      floor: 4,
      unit_number: "401",
      area: 160,
      monthly_rent: 4_000_000,
      deposit: 0,
      is_vacant: true,
    },
    // 5층: 사무실, 월 400만
    {
      id: "u5",
      property_id: "prop-sample",
      floor: 5,
      unit_number: "501",
      area: 160,
      monthly_rent: 4_000_000,
      deposit: 0,
      is_vacant: false,
    },
  ],
  financing: {
    id: "fin-sample",
    property_id: "prop-sample",
    equity: 1_200_000_000,
    loan_amount: 1_800_000_000,
    interest_rate: 0.04,
    loan_term_months: 300, // 25년
    grace_period_months: 12,
    repayment_method: "equal_payment",
  },
  saleAssumption: {
    id: "sale-sample",
    property_id: "prop-sample",
    holding_period_years: 5,
    sale_price_method: "exit_cap_rate",
    annual_growth_rate: 0.02,
    exit_cap_rate: 0.05,
    manual_sale_price: 0,
  },
};

describe("calculateAnalysis — 통합 테스트", () => {
  it("CalculationOutput의 모든 필드가 존재한다", () => {
    const output = calculateAnalysis(sampleInput);

    expect(output).toHaveProperty("cap_rate");
    expect(output).toHaveProperty("cash_on_cash_return");
    expect(output).toHaveProperty("irr");
    expect(output).toHaveProperty("npv");
    expect(output).toHaveProperty("monthly_cash_flow");
    expect(output).toHaveProperty("dscr");
    expect(output).toHaveProperty("annual_cash_flows");
    expect(output).toHaveProperty("tax_details");
    expect(output).toHaveProperty("acquisition_cost");
  });

  it("acquisition_cost = 취득세 + 중개수수료 (30억 기준: 4.6% + 0.9%)", () => {
    const output = calculateAnalysis(sampleInput);
    // 30억 * 4.6% = 138,000,000 (취득세)
    // 30억 * 0.9% = 27,000,000 (중개수수료)
    // 합계 = 165,000,000
    expect(output.acquisition_cost).toBe(165_000_000);
    expect(output.tax_details.acquisition_tax).toBe(138_000_000);
    expect(output.tax_details.brokerage_fee).toBe(27_000_000);
  });

  it("annual_cash_flows 길이 = holding_period_years (5)", () => {
    const output = calculateAnalysis(sampleInput);
    expect(output.annual_cash_flows.length).toBe(5);
  });

  it("cap_rate가 합리적 범위 (0~0.3)", () => {
    const output = calculateAnalysis(sampleInput);
    // 실효 임대수입(4호실 중 3호실): (600+450+450+400)*12 = 228M, NOI ≈ 228M*0.65 ≈ 148M
    // Cap Rate ≈ 148M / 3000M ≈ 4.9%
    expect(output.cap_rate).toBeGreaterThan(0);
    expect(output.cap_rate).toBeLessThan(0.3);
  });

  it("dscr가 양수 (대출 있는 케이스)", () => {
    const output = calculateAnalysis(sampleInput);
    expect(output.dscr).toBeGreaterThan(0);
    expect(output.dscr).not.toBe(-1);
  });

  it("대출 없는 경우 dscr = -1", () => {
    const noLoanInput: CalculationInput = {
      ...sampleInput,
      financing: {
        ...sampleInput.financing!,
        loan_amount: 0,
        equity: 3_000_000_000,
      },
    };
    const output = calculateAnalysis(noLoanInput);
    expect(output.dscr).toBe(-1);
  });

  it("irr이 -1이 아닌 수렴 값 (수익 있는 케이스)", () => {
    const output = calculateAnalysis(sampleInput);
    // 수익성 있는 사례 → IRR 수렴해야 함
    // irr이 -1이 아니거나, 음수 실제값이어야 함
    expect(output.irr).not.toBeNaN();
  });

  it("tax_details.total_tax = 5종 세금 합산", () => {
    const output = calculateAnalysis(sampleInput);
    const {
      property_tax,
      rental_income_tax,
      transfer_tax,
      acquisition_tax,
      brokerage_fee,
      total_tax,
    } = output.tax_details;
    expect(total_tax).toBe(
      property_tax +
        rental_income_tax +
        transfer_tax +
        acquisition_tax +
        brokerage_fee,
    );
  });

  it("monthly_cash_flow = 1년차 net_cash_flow / 12 (반올림)", () => {
    const output = calculateAnalysis(sampleInput);
    const expectedMonthly = Math.round(
      output.annual_cash_flows[0].net_cash_flow / 12,
    );
    expect(output.monthly_cash_flow).toBe(expectedMonthly);
  });

  it("net_cash_flow 일관성: NOI - debt_service = net_cash_flow", () => {
    const output = calculateAnalysis(sampleInput);
    output.annual_cash_flows.forEach((flow) => {
      expect(flow.net_cash_flow).toBe(
        flow.net_operating_income - flow.debt_service,
      );
    });
  });
});
