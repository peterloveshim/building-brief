import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import path from "path";
import { calculateAnalysis } from "../src/lib/calculations/index";
import type { CalculationInput } from "../src/types";

// .env.local 로드
function loadEnvLocal(): void {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const match = line.match(/^([^=\s#][^=\s]*)=(.*)$/);
    if (match) {
      const [, key, value] = match;
      if (key && !process.env[key]) {
        process.env[key] = value.replace(/^["']|["']$/g, "");
      }
    }
  }
}
loadEnvLocal();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";

// ── 기본 픽스처 ─────────────────────────────────────────────
const baseProperty = {
  address: "서울시 강남구 테헤란로 E2E",
  purchase_price: 3_000_000_000,
  land_area: 200,
  building_area: 800,
  floors: 5,
  underground_floors: 0,
  building_standard_price: 0,
  usage_type: "근린생활시설",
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
};

const baseLeaseUnit = {
  floor: 1,
  unit_number: "101",
  area: 100,
  monthly_rent: 5_000_000,
  deposit: 0,
  is_vacant: false,
};

const baseFinancing = {
  equity: 1_200_000_000,
  loan_amount: 1_800_000_000,
  interest_rate: 0.04,
  loan_term_months: 240,
  grace_period_months: 0,
  repayment_method: "equal_payment",
};

const baseSaleAssumption = {
  holding_period_years: 5,
  sale_price_method: "exit_cap_rate",
  annual_growth_rate: 0.02,
  exit_cap_rate: 0.05,
  manual_sale_price: 0,
};

test.describe("수익률 계산 엔진 — Server Action 동작 검증", () => {
  // ── 케이스 1: 정상 케이스 ──────────────────────────────────
  test("정상 케이스: calculateAnalysis()가 모든 지표를 반환한다", async () => {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    await supabase.auth.signInWithPassword({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    expect(user).not.toBeNull();

    // 완전한 입력 데이터로 calculateAnalysis 호출
    const input: CalculationInput = {
      property: {
        id: "e2e-prop-1",
        user_id: user!.id,
        ...baseProperty,
      },
      leaseUnits: [
        { id: "e2e-u1", property_id: "e2e-prop-1", ...baseLeaseUnit },
        {
          id: "e2e-u2",
          property_id: "e2e-prop-1",
          floor: 2,
          unit_number: "201",
          area: 100,
          monthly_rent: 4_000_000,
          deposit: 0,
          is_vacant: false,
        },
      ],
      financing: {
        id: "e2e-fin-1",
        property_id: "e2e-prop-1",
        ...baseFinancing,
        repayment_method: "equal_payment",
      },
      saleAssumption: {
        id: "e2e-sale-1",
        property_id: "e2e-prop-1",
        ...baseSaleAssumption,
        sale_price_method: "exit_cap_rate",
      },
    };

    const output = calculateAnalysis(input);

    // 모든 필드 존재 확인
    expect(output.cap_rate).toBeGreaterThan(0);
    expect(output.dscr).toBeGreaterThan(0);
    expect(output.annual_cash_flows).toHaveLength(5);
    expect(output.tax_details.total_tax).toBeGreaterThan(0);
    expect(output.monthly_cash_flow).toBeDefined();
  });

  // ── 케이스 2: 에러 — 임대 데이터 없음 ────────────────────
  test("에러 케이스: 임대 유닛 없으면 계산 결과가 의미 없음을 검증한다", async () => {
    const input: CalculationInput = {
      property: {
        id: "e2e-prop-2",
        user_id: "user-1",
        ...baseProperty,
      },
      leaseUnits: [], // 임대 데이터 없음
      financing: undefined,
      saleAssumption: {
        id: "e2e-sale-2",
        property_id: "e2e-prop-2",
        ...baseSaleAssumption,
        sale_price_method: "exit_cap_rate",
      },
    };

    const output = calculateAnalysis(input);

    // 임대 유닛 없으면 GPR=0, NOI=0, cap_rate=0
    expect(output.cap_rate).toBe(0);
    expect(output.annual_cash_flows[0].gross_rental_income).toBe(0);
    // Server Action에서는 leaseUnits.length === 0 체크 후 에러 반환
    // (여기서는 계산 엔진 레벨에서 0 처리 확인)
  });

  // ── 케이스 3: 엣지 — 대출 없음 (자기자본 100%) ───────────
  test("엣지 케이스 (대출 없음): dscr = -1, cap_rate는 정상 계산", async () => {
    const input: CalculationInput = {
      property: {
        id: "e2e-prop-3",
        user_id: "user-1",
        ...baseProperty,
      },
      leaseUnits: [
        { id: "e2e-u3", property_id: "e2e-prop-3", ...baseLeaseUnit },
      ],
      financing: undefined, // 대출 없음
      saleAssumption: {
        id: "e2e-sale-3",
        property_id: "e2e-prop-3",
        ...baseSaleAssumption,
        sale_price_method: "exit_cap_rate",
      },
    };

    const output = calculateAnalysis(input);

    // 대출 없으면 DSCR = -1
    expect(output.dscr).toBe(-1);
    // Cap Rate는 정상 계산
    expect(output.cap_rate).toBeGreaterThan(0);
    // debt_service = 0
    output.annual_cash_flows.forEach((flow) => {
      expect(flow.debt_service).toBe(0);
    });
  });

  // ── 케이스 4: 엣지 — 전체 공실 ───────────────────────────
  test("엣지 케이스 (전체 공실): NOI = 0, IRR = -1 또는 음수", async () => {
    const input: CalculationInput = {
      property: {
        id: "e2e-prop-4",
        user_id: "user-1",
        ...baseProperty,
      },
      leaseUnits: [
        // 모든 호실 공실
        {
          id: "e2e-u4a",
          property_id: "e2e-prop-4",
          ...baseLeaseUnit,
          is_vacant: true,
        },
        {
          id: "e2e-u4b",
          property_id: "e2e-prop-4",
          floor: 2,
          unit_number: "201",
          area: 100,
          monthly_rent: 4_000_000,
          deposit: 0,
          is_vacant: true,
        },
      ],
      financing: {
        id: "e2e-fin-4",
        property_id: "e2e-prop-4",
        ...baseFinancing,
        repayment_method: "equal_payment",
      },
      saleAssumption: {
        id: "e2e-sale-4",
        property_id: "e2e-prop-4",
        ...baseSaleAssumption,
        sale_price_method: "exit_cap_rate",
      },
    };

    const output = calculateAnalysis(input);

    // 전체 공실 → GPR = 0, NOI = 0
    expect(output.annual_cash_flows[0].gross_rental_income).toBe(0);
    expect(output.annual_cash_flows[0].net_operating_income).toBe(0);
    // 대출 있으나 NOI=0 → net_cash_flow 음수
    expect(output.annual_cash_flows[0].net_cash_flow).toBeLessThanOrEqual(0);
    // IRR: 수렴 실패(-1) 또는 음수 (손실 시나리오)
    const irrIsNegativeOrSentinel = output.irr < 0;
    expect(irrIsNegativeOrSentinel).toBe(true);
  });
});
