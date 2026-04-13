import { describe, it, expect } from "vitest";
import { generateScenarios } from "@/lib/calculations/scenario";
import type { CalculationInput } from "@/types";

// ── 픽스처: 서울 강남 5층 상업용 건물 ─────────────────────
const baseInput: CalculationInput = {
  property: {
    id: "prop-scenario-test",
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
    {
      id: "u1",
      property_id: "prop-scenario-test",
      floor: 1,
      unit_number: "101",
      area: 160,
      monthly_rent: 6_000_000,
      deposit: 0,
      is_vacant: false,
    },
    {
      id: "u2",
      property_id: "prop-scenario-test",
      floor: 2,
      unit_number: "201",
      area: 160,
      monthly_rent: 4_500_000,
      deposit: 0,
      is_vacant: false,
    },
    {
      id: "u3",
      property_id: "prop-scenario-test",
      floor: 3,
      unit_number: "301",
      area: 160,
      monthly_rent: 4_500_000,
      deposit: 0,
      is_vacant: false,
    },
    {
      id: "u4",
      property_id: "prop-scenario-test",
      floor: 4,
      unit_number: "401",
      area: 160,
      monthly_rent: 4_000_000,
      deposit: 0,
      is_vacant: false,
    },
    {
      id: "u5",
      property_id: "prop-scenario-test",
      floor: 5,
      unit_number: "501",
      area: 160,
      monthly_rent: 4_000_000,
      deposit: 0,
      is_vacant: false,
    },
  ],
  financing: {
    id: "fin-scenario-test",
    property_id: "prop-scenario-test",
    equity: 1_200_000_000,
    loan_amount: 1_800_000_000,
    interest_rate: 0.04,
    loan_term_months: 300,
    grace_period_months: 12,
    repayment_method: "equal_payment",
  },
  saleAssumption: {
    id: "sale-scenario-test",
    property_id: "prop-scenario-test",
    holding_period_years: 5,
    sale_price_method: "exit_cap_rate",
    annual_growth_rate: 0.02,
    exit_cap_rate: 0.05,
    manual_sale_price: 0,
  },
};

describe("generateScenarios — 3-시나리오 계산", () => {
  const scenarios = generateScenarios(baseInput, {
    interest_rate_delta: 0.01, // ±1%p
    vacancy_rate_delta: 0.05, // +5%
    rent_delta: 0.05, // ±5%
  });

  it("bear/base/bull 3개 시나리오를 반환한다", () => {
    expect(scenarios).toHaveLength(3);
    expect(scenarios.map((s) => s.type)).toEqual(["bear", "base", "bull"]);
  });

  it("각 시나리오에 label, params, output이 있다", () => {
    for (const s of scenarios) {
      expect(s.label).toBeTruthy();
      expect(s.params).toBeDefined();
      expect(s.output).toBeDefined();
      expect(s.output).toHaveProperty("cap_rate");
      expect(s.output).toHaveProperty("irr");
      expect(s.output).toHaveProperty("monthly_cash_flow");
      expect(s.output).toHaveProperty("npv");
    }
  });

  it("기준 시나리오 params의 delta 값은 모두 0이다", () => {
    const base = scenarios.find((s) => s.type === "base")!;
    expect(base.params.interest_rate_delta).toBe(0);
    expect(base.params.vacancy_rate_delta).toBe(0);
    expect(base.params.rent_delta).toBe(0);
  });

  describe("금리 +1%p 시 IRR 변화", () => {
    it("비관 시나리오 IRR은 기준 시나리오 IRR보다 낮다", () => {
      const bear = scenarios.find((s) => s.type === "bear")!;
      const base = scenarios.find((s) => s.type === "base")!;
      // 두 시나리오 모두 IRR이 유효한 경우에만 비교
      if (bear.output.irr >= 0 && base.output.irr >= 0) {
        expect(bear.output.irr).toBeLessThan(base.output.irr);
      }
    });

    it("낙관 시나리오 IRR은 기준 시나리오 IRR보다 높거나 같다", () => {
      const bull = scenarios.find((s) => s.type === "bull")!;
      const base = scenarios.find((s) => s.type === "base")!;
      if (bull.output.irr >= 0 && base.output.irr >= 0) {
        expect(bull.output.irr).toBeGreaterThanOrEqual(base.output.irr);
      }
    });
  });

  describe("공실률 +5% 시 월 현금흐름 변화", () => {
    it("비관 시나리오 월 현금흐름은 기준보다 낮다", () => {
      const bear = scenarios.find((s) => s.type === "bear")!;
      const base = scenarios.find((s) => s.type === "base")!;
      expect(bear.output.monthly_cash_flow).toBeLessThan(
        base.output.monthly_cash_flow,
      );
    });
  });

  describe("임대료 ±5% 변동", () => {
    it("낙관 시나리오 Cap Rate은 기준보다 높다", () => {
      const bull = scenarios.find((s) => s.type === "bull")!;
      const base = scenarios.find((s) => s.type === "base")!;
      expect(bull.output.cap_rate).toBeGreaterThan(base.output.cap_rate);
    });

    it("비관 시나리오 Cap Rate은 기준보다 낮다", () => {
      const bear = scenarios.find((s) => s.type === "bear")!;
      const base = scenarios.find((s) => s.type === "base")!;
      expect(bear.output.cap_rate).toBeLessThan(base.output.cap_rate);
    });
  });

  describe("극단값: 금리 +3%p + 공실률 20%", () => {
    const extremeScenarios = generateScenarios(baseInput, {
      interest_rate_delta: 0.03,
      vacancy_rate_delta: 0.2,
      rent_delta: 0.2,
    });

    it("비관 시나리오에서 월 현금흐름이 기준보다 낮다", () => {
      const bear = extremeScenarios.find((s) => s.type === "bear")!;
      const base = extremeScenarios.find((s) => s.type === "base")!;
      expect(bear.output.monthly_cash_flow).toBeLessThan(
        base.output.monthly_cash_flow,
      );
    });

    it("극단 비관 시나리오에서도 CalculationOutput 구조가 유효하다", () => {
      const bear = extremeScenarios.find((s) => s.type === "bear")!;
      expect(bear.output.cap_rate).toBeGreaterThanOrEqual(0);
      expect(bear.output.annual_cash_flows.length).toBeGreaterThan(0);
    });
  });

  describe("슬라이더 경계값: delta 0", () => {
    it("delta 0이면 bear/base/bull이 모두 동일한 수치를 반환한다", () => {
      const zeroScenarios = generateScenarios(baseInput, {
        interest_rate_delta: 0,
        vacancy_rate_delta: 0,
        rent_delta: 0,
      });
      const bear = zeroScenarios.find((s) => s.type === "bear")!;
      const base = zeroScenarios.find((s) => s.type === "base")!;
      const bull = zeroScenarios.find((s) => s.type === "bull")!;

      expect(bear.output.cap_rate).toBeCloseTo(base.output.cap_rate, 6);
      expect(bull.output.cap_rate).toBeCloseTo(base.output.cap_rate, 6);
      expect(bear.output.monthly_cash_flow).toBeCloseTo(
        base.output.monthly_cash_flow,
        0,
      );
    });
  });
});
