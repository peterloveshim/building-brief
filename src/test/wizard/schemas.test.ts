import { describe, it, expect } from "vitest";
import {
  Step1Schema,
  Step2Schema,
  Step3Schema,
  Step4Schema,
  Step5Schema,
  DEFAULT_ASSUMPTIONS,
} from "@/components/wizard/schemas";
import { calculateAnalysis } from "@/lib/calculations/index";
import type { CalculationInput } from "@/types";

// ── Step1 스키마 ────────────────────────────────────────────

describe("Step1Schema", () => {
  const valid = {
    address: "서울시 강남구 역삼동 123",
    purchase_price: 3_000_000_000,
    land_area: 100,
    building_area: 300,
    floors: 5,
  };

  it("유효 케이스: 필수 필드 정상 입력", () => {
    expect(Step1Schema.safeParse(valid).success).toBe(true);
  });

  it("유효 케이스: optional 필드 포함", () => {
    const result = Step1Schema.safeParse({
      ...valid,
      usage_type: "근린생활시설",
      built_year: 2010,
    });
    expect(result.success).toBe(true);
  });

  it("무효 케이스: address 빈 문자열", () => {
    expect(Step1Schema.safeParse({ ...valid, address: "" }).success).toBe(
      false,
    );
  });

  it("무효 케이스: purchase_price 0 (0보다 커야 함)", () => {
    expect(Step1Schema.safeParse({ ...valid, purchase_price: 0 }).success).toBe(
      false,
    );
  });

  it("무효 케이스: purchase_price 음수", () => {
    expect(
      Step1Schema.safeParse({ ...valid, purchase_price: -1 }).success,
    ).toBe(false);
  });

  it("무효 케이스: floors 0 (1 이상이어야 함)", () => {
    expect(Step1Schema.safeParse({ ...valid, floors: 0 }).success).toBe(false);
  });

  it("무효 케이스: floors 소수 (정수여야 함)", () => {
    expect(Step1Schema.safeParse({ ...valid, floors: 2.5 }).success).toBe(
      false,
    );
  });
});

// ── Step2 스키마 ────────────────────────────────────────────

describe("Step2Schema", () => {
  const validUnit = {
    floor: 1,
    unit_number: "101",
    area: 50,
    monthly_rent: 1_500_000,
    deposit: 10_000_000,
    is_vacant: false,
  };

  it("유효 케이스: 1개 호실", () => {
    expect(Step2Schema.safeParse({ units: [validUnit] }).success).toBe(true);
  });

  it("유효 케이스: 공실(is_vacant=true) 호실 포함", () => {
    const vacant = { ...validUnit, unit_number: "201", is_vacant: true };
    expect(Step2Schema.safeParse({ units: [validUnit, vacant] }).success).toBe(
      true,
    );
  });

  it("무효 케이스: units 빈 배열", () => {
    expect(Step2Schema.safeParse({ units: [] }).success).toBe(false);
  });

  it("무효 케이스: unit_number 빈 문자열", () => {
    expect(
      Step2Schema.safeParse({ units: [{ ...validUnit, unit_number: "" }] })
        .success,
    ).toBe(false);
  });

  it("유효 케이스: 지하층 (floor = -1)", () => {
    expect(
      Step2Schema.safeParse({ units: [{ ...validUnit, floor: -1 }] }).success,
    ).toBe(true);
  });

  it("무효 케이스: floor = 0 (0층 없음)", () => {
    expect(
      Step2Schema.safeParse({ units: [{ ...validUnit, floor: 0 }] }).success,
    ).toBe(false);
  });

  it("무효 케이스: monthly_rent 음수", () => {
    expect(
      Step2Schema.safeParse({ units: [{ ...validUnit, monthly_rent: -1 }] })
        .success,
    ).toBe(false);
  });
});

// ── Step3 스키마 ────────────────────────────────────────────

describe("Step3Schema", () => {
  const valid = {
    equity: 1_500_000_000,
    loan_amount: 1_500_000_000,
    interest_rate: 0.045,
    loan_term_months: 240,
    grace_period_months: 0,
    repayment_method: "equal_payment",
  };

  it("유효 케이스: 원리금균등 상환", () => {
    expect(Step3Schema.safeParse(valid).success).toBe(true);
  });

  it("유효 케이스: 만기일시 상환", () => {
    expect(
      Step3Schema.safeParse({ ...valid, repayment_method: "bullet" }).success,
    ).toBe(true);
  });

  it("무효 케이스: equity 0 이하", () => {
    expect(Step3Schema.safeParse({ ...valid, equity: 0 }).success).toBe(false);
  });

  it("무효 케이스: interest_rate 1 초과", () => {
    expect(
      Step3Schema.safeParse({ ...valid, interest_rate: 1.5 }).success,
    ).toBe(false);
  });

  it("무효 케이스: loan_term_months 0", () => {
    expect(
      Step3Schema.safeParse({ ...valid, loan_term_months: 0 }).success,
    ).toBe(false);
  });

  it("무효 케이스: repayment_method 잘못된 값", () => {
    expect(
      Step3Schema.safeParse({ ...valid, repayment_method: "invalid" }).success,
    ).toBe(false);
  });
});

// ── Step4 스키마 ────────────────────────────────────────────

describe("Step4Schema — superRefine 조건 검증", () => {
  it("유효 케이스: annual_growth_rate 방식 + 값 입력", () => {
    const result = Step4Schema.safeParse({
      holding_period_years: 5,
      sale_price_method: "annual_growth_rate",
      annual_growth_rate: 0.03,
    });
    expect(result.success).toBe(true);
  });

  it("유효 케이스: exit_cap_rate 방식 + 값 입력", () => {
    const result = Step4Schema.safeParse({
      holding_period_years: 5,
      sale_price_method: "exit_cap_rate",
      exit_cap_rate: 0.05,
    });
    expect(result.success).toBe(true);
  });

  it("유효 케이스: manual 방식 + 값 입력", () => {
    const result = Step4Schema.safeParse({
      holding_period_years: 5,
      sale_price_method: "manual",
      manual_sale_price: 4_000_000_000,
    });
    expect(result.success).toBe(true);
  });

  it("무효 케이스: annual_growth_rate 방식인데 값 누락", () => {
    const result = Step4Schema.safeParse({
      holding_period_years: 5,
      sale_price_method: "annual_growth_rate",
    });
    expect(result.success).toBe(false);
  });

  it("무효 케이스: holding_period_years 0", () => {
    expect(
      Step4Schema.safeParse({
        holding_period_years: 0,
        sale_price_method: "annual_growth_rate",
        annual_growth_rate: 0.03,
      }).success,
    ).toBe(false);
  });

  it("무효 케이스: holding_period_years 31 (30년 초과)", () => {
    expect(
      Step4Schema.safeParse({
        holding_period_years: 31,
        sale_price_method: "annual_growth_rate",
        annual_growth_rate: 0.03,
      }).success,
    ).toBe(false);
  });
});

// ── Step5 스키마 — 가정값 범위 검증 ─────────────────────────

describe("Step5Schema — 가정값 범위 및 음수 방어", () => {
  it("유효 케이스: 빈 객체 (모두 optional)", () => {
    expect(Step5Schema.safeParse({}).success).toBe(true);
  });

  it("유효 케이스: DEFAULT_ASSUMPTIONS 전체 값", () => {
    const { hurdleRate: _, ...withoutHurdle } = DEFAULT_ASSUMPTIONS;
    expect(Step5Schema.safeParse(withoutHurdle).success).toBe(true);
  });

  it("무효 케이스: opexRatio 음수", () => {
    expect(Step5Schema.safeParse({ opexRatio: -0.1 }).success).toBe(false);
  });

  it("무효 케이스: opexRatio 1 초과", () => {
    expect(Step5Schema.safeParse({ opexRatio: 1.1 }).success).toBe(false);
  });

  it("무효 케이스: acquisitionTaxRate 0.1 초과 (10% 상한)", () => {
    expect(Step5Schema.safeParse({ acquisitionTaxRate: 0.11 }).success).toBe(
      false,
    );
  });

  it("무효 케이스: brokerageFeeRate 0.02 초과 (2% 상한)", () => {
    expect(Step5Schema.safeParse({ brokerageFeeRate: 0.03 }).success).toBe(
      false,
    );
  });

  it("무효 케이스: loanSetupCostRate 음수", () => {
    expect(Step5Schema.safeParse({ loanSetupCostRate: -0.01 }).success).toBe(
      false,
    );
  });

  it("무효 케이스: discountRate 0.5 초과 (50% 상한)", () => {
    expect(Step5Schema.safeParse({ discountRate: 0.51 }).success).toBe(false);
  });

  it("무효 케이스: ownerType 잘못된 값", () => {
    expect(Step5Schema.safeParse({ ownerType: "partnership" }).success).toBe(
      false,
    );
  });

  it("무효 케이스: aggregationType 잘못된 값", () => {
    expect(Step5Schema.safeParse({ aggregationType: "blended" }).success).toBe(
      false,
    );
  });
});

// ── DEFAULT_ASSUMPTIONS fallback 테스트 ─────────────────────

describe("DEFAULT_ASSUMPTIONS fallback — assumptions 미입력 시 calculateAnalysis 정상 동작", () => {
  const baseInput: CalculationInput = {
    property: {
      id: "test-prop",
      user_id: "user-1",
      address: "서울시 강남구 역삼동 123",
      purchase_price: 3_000_000_000,
      land_area: 100,
      building_area: 300,
      floors: 5,
      underground_floors: 0,
      building_standard_price: 0,
      usage_type: "근린생활시설",
      built_year: 2010,
      zoning: "2종일반주거",
      far_limit: 250,
      bcr_limit: 60,
      official_land_price: 500_000_000,
      is_favorite: false,
      tags: [],
      owner_type: "individual" as const,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    leaseUnits: [
      {
        id: "u1",
        property_id: "test-prop",
        floor: 1,
        unit_number: "101",
        area: 60,
        monthly_rent: 1_500_000,
        deposit: 10_000_000,
        is_vacant: false,
      },
      {
        id: "u2",
        property_id: "test-prop",
        floor: 2,
        unit_number: "201",
        area: 60,
        monthly_rent: 1_500_000,
        deposit: 10_000_000,
        is_vacant: false,
      },
      {
        id: "u3",
        property_id: "test-prop",
        floor: 3,
        unit_number: "301",
        area: 60,
        monthly_rent: 1_500_000,
        deposit: 10_000_000,
        is_vacant: false,
      },
    ],
    financing: {
      id: "fin-1",
      property_id: "test-prop",
      equity: 1_500_000_000,
      loan_amount: 1_500_000_000,
      interest_rate: 0.045,
      loan_term_months: 240,
      grace_period_months: 0,
      repayment_method: "equal_payment",
    },
    saleAssumption: {
      id: "sale-1",
      property_id: "test-prop",
      holding_period_years: 5,
      sale_price_method: "annual_growth_rate",
      annual_growth_rate: 0.03,
      exit_cap_rate: 0,
      manual_sale_price: 0,
    },
  };

  it("assumptions 미전달 시 calculateAnalysis가 오류 없이 완료", () => {
    expect(() => calculateAnalysis(baseInput)).not.toThrow();
  });

  it("assumptions 미전달 시 cap_rate가 양수", () => {
    const result = calculateAnalysis(baseInput);
    expect(result.cap_rate).toBeGreaterThan(0);
  });

  it("assumptions 미전달 시 DEFAULT_ASSUMPTIONS와 동일한 opexRatio(25%) 적용 — NOI 검증", () => {
    const result = calculateAnalysis(baseInput);
    // 연 임대수입 = 1,500,000 * 3 * 12 = 54,000,000
    // OPEX 25% = 13,500,000
    // 보증금 전환 이자(5.5%) = 30,000,000 * 0.055 = 1,650,000
    // NOI ≈ 54,000,000 - 13,500,000 + 1,650,000 = 42,150,000
    expect(result.annual_cash_flows[0].net_operating_income).toBeGreaterThan(
      40_000_000,
    );
    expect(result.annual_cash_flows[0].net_operating_income).toBeLessThan(
      50_000_000,
    );
  });

  it("assumptions opexRatio=0.35 전달 시 NOI가 기본값보다 낮음", () => {
    const withHighOpex = calculateAnalysis({
      ...baseInput,
      assumptions: { opexRatio: 0.35 },
    });
    const withDefault = calculateAnalysis(baseInput);
    expect(withHighOpex.annual_cash_flows[0].net_operating_income).toBeLessThan(
      withDefault.annual_cash_flows[0].net_operating_income,
    );
  });

  it("annual_cash_flows 길이 = holding_period_years (5)", () => {
    const result = calculateAnalysis(baseInput);
    expect(result.annual_cash_flows).toHaveLength(5);
  });
});
