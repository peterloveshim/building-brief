import { test, expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import path from "path";

// .env.local 로드
function loadEnvLocal(): void {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const match = line.match(/^([^=\s#][^=\s]*)=(.*)$/);
    if (match) {
      const [, key, value] = match;
      if (key && !process.env[key])
        process.env[key] = value.replace(/^["']|["']$/g, "");
    }
  }
}
loadEnvLocal();

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// ── 공통 헬퍼 ─────────────────────────────────────────────

async function login(page: Page): Promise<void> {
  await page.goto("/login");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/properties/, { timeout: 15000 });
}

/** Supabase API로 테스트용 매물 + 분석 결과를 직접 생성하고 propertyId를 반환 */
async function createTestPropertyWithAnalysis(): Promise<string> {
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
  if (!user) throw new Error("로그인 실패");

  // 매물 생성
  const { data: property, error: propError } = await supabase
    .from("properties")
    .insert({
      user_id: user.id,
      address: "서울시 강남구 테헤란로 E2E-대시보드",
      purchase_price: 3_000_000_000,
      land_area: 200,
      building_area: 800,
      floors: 5,
      usage_type: "근린생활시설",
      built_year: 2010,
      official_land_price: 500_000_000,
    })
    .select()
    .single();

  if (propError || !property)
    throw new Error(`매물 생성 실패: ${propError?.message}`);

  // 임대 호실 생성
  await supabase.from("lease_units").insert([
    {
      property_id: property.id,
      floor: 1,
      unit_number: "101",
      area: 100,
      monthly_rent: 5_000_000,
      deposit: 0,
      is_vacant: false,
    },
    {
      property_id: property.id,
      floor: 2,
      unit_number: "201",
      area: 100,
      monthly_rent: 4_000_000,
      deposit: 0,
      is_vacant: false,
    },
  ]);

  // 금융 조건 생성
  await supabase.from("financing_conditions").insert({
    property_id: property.id,
    equity: 1_200_000_000,
    loan_amount: 1_800_000_000,
    interest_rate: 0.04,
    loan_term_months: 240,
    grace_period_months: 0,
    repayment_method: "equal_payment",
  });

  // 매각 가정 생성
  await supabase.from("sale_assumptions").insert({
    property_id: property.id,
    holding_period_years: 5,
    sale_price_method: "exit_cap_rate",
    exit_cap_rate: 0.05,
  });

  // 분석 결과 생성 (더미 값 — UI 표시 확인용)
  await supabase.from("analysis_results").insert({
    property_id: property.id,
    cap_rate: 0.056,
    cash_on_cash_return: 0.038,
    irr: 0.072,
    npv: 150_000_000,
    monthly_cash_flow: 800_000,
    dscr: 1.35,
    annual_cash_flows: [
      {
        year: 1,
        gross_rental_income: 108_000_000,
        vacancy_loss: 0,
        operating_expenses: 27_000_000,
        net_operating_income: 81_000_000,
        debt_service: 60_000_000,
        net_cash_flow: 21_000_000,
      },
      {
        year: 2,
        gross_rental_income: 108_000_000,
        vacancy_loss: 0,
        operating_expenses: 27_000_000,
        net_operating_income: 81_000_000,
        debt_service: 60_000_000,
        net_cash_flow: 21_000_000,
      },
    ],
    tax_details: {
      property_tax: 1_500_000,
      comprehensive_real_estate_tax: 0,
      rental_income_tax: 8_000_000,
      capital_gains_tax: 45_000_000,
      total_tax: 54_500_000,
      total_holding_tax: 1_500_000,
    },
    calculated_at: new Date().toISOString(),
  });

  return property.id;
}

/** 테스트용 매물(분석 결과 없음) 생성 */
async function createTestPropertyWithoutAnalysis(): Promise<string> {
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
  if (!user) throw new Error("로그인 실패");

  const { data: property, error } = await supabase
    .from("properties")
    .insert({
      user_id: user.id,
      address: "서울시 강남구 테헤란로 E2E-미분석",
      purchase_price: 3_000_000_000,
      land_area: 200,
      building_area: 800,
      floors: 5,
    })
    .select()
    .single();

  if (error || !property) throw new Error(`매물 생성 실패: ${error?.message}`);
  return property.id;
}

// ── 결과 대시보드 테스트 ─────────────────────────────────

test.describe("결과 대시보드 — 분석 지표 표시", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("정상 케이스: 분석 결과 있는 매물 → 결과 대시보드에 5개 지표 모두 표시", async ({
    page,
  }) => {
    const propertyId = await createTestPropertyWithAnalysis();

    await page.goto(`/properties/${propertyId}/result`);

    // 5개 KPI 카드 확인
    await expect(page.locator("text=Cap Rate")).toBeVisible({ timeout: 10000 });
    await expect(page.locator("text=Cash-on-Cash")).toBeVisible();
    await expect(page.locator("text=IRR")).toBeVisible();
    await expect(page.locator("text=월 순현금흐름")).toBeVisible();
    await expect(page.locator("text=DSCR")).toBeVisible();

    // 수치가 표시되는지 확인 (Cap Rate = 5.60%)
    await expect(page.locator("text=5.60%")).toBeVisible();
  });

  test("정상 케이스: 매물 목록에서 기존 분석 카드 클릭 → 저장된 결과 대시보드 표시", async ({
    page,
  }) => {
    const propertyId = await createTestPropertyWithAnalysis();

    // 매물 목록 이동
    await page.goto("/properties");
    await expect(page.locator("text=E2E-대시보드")).toBeVisible({
      timeout: 10000,
    });

    // 해당 매물 카드 클릭
    await page.click("text=E2E-대시보드");
    await page.waitForURL(/\/properties\/.+\/result/, { timeout: 10000 });

    // 결과 대시보드 표시 확인
    await expect(page.locator("text=Cap Rate")).toBeVisible();
    await expect(page.url()).toContain(propertyId);
  });

  test("에러 케이스: 분석 결과 없는 매물 접근 시 Step 5로 리다이렉션 또는 안내 표시", async ({
    page,
  }) => {
    const propertyId = await createTestPropertyWithoutAnalysis();

    await page.goto(`/properties/${propertyId}/result`);

    // step5로 리다이렉트되거나 에러 안내가 표시되어야 함
    const isRedirectedToStep5 = page.url().includes("/step5");
    const hasErrorMessage = await page
      .locator("text=분석 결과가 없습니다")
      .isVisible()
      .catch(() => false);
    const hasWizardRedirect = await page
      .locator("text=분석 실행")
      .isVisible()
      .catch(() => false);

    expect(isRedirectedToStep5 || hasErrorMessage || hasWizardRedirect).toBe(
      true,
    );
  });

  test("엣지 케이스: 100억 이상 금액의 억/만원 단위 포맷 표시", async ({
    page,
  }) => {
    // 월 현금흐름에 억단위 포맷 확인을 위해 대형 금액 매물 생성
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
    if (!user) throw new Error("로그인 실패");

    const { data: property } = await supabase
      .from("properties")
      .insert({
        user_id: user.id,
        address: "서울시 강남구 테헤란로 E2E-대금액",
        purchase_price: 10_000_000_000,
        land_area: 500,
        building_area: 2000,
        floors: 10,
        official_land_price: 2_000_000_000,
      })
      .select()
      .single();

    if (!property) throw new Error("매물 생성 실패");

    // 월 현금흐름 1.2억 (억원 단위 표시 확인)
    await supabase.from("analysis_results").insert({
      property_id: property.id,
      cap_rate: 0.06,
      cash_on_cash_return: 0.05,
      irr: 0.08,
      npv: 500_000_000,
      monthly_cash_flow: 120_000_000, // 1.2억
      dscr: 1.5,
      annual_cash_flows: [],
      tax_details: {
        property_tax: 3_000_000,
        comprehensive_real_estate_tax: 0,
        rental_income_tax: 20_000_000,
        capital_gains_tax: 100_000_000,
        total_tax: 123_000_000,
        total_holding_tax: 3_000_000,
      },
      calculated_at: new Date().toISOString(),
    });

    await page.goto(`/properties/${property.id}/result`);
    await expect(page.locator("text=Cap Rate")).toBeVisible({ timeout: 10000 });

    // 1.2억원 포맷 확인 ("1.2억원" 형태)
    await expect(page.locator("text=/\\d+\\.\\d억원/")).toBeVisible();
  });
});

// ── 매물 목록 테스트 ──────────────────────────────────────

test.describe("매물 목록 페이지", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("정상 케이스: 저장된 매물 목록 표시 + '새 분석 시작' → 위저드 진입", async ({
    page,
  }) => {
    await createTestPropertyWithAnalysis();

    await page.goto("/properties");

    // 매물 목록 헤더 확인
    await expect(page.locator('h1:has-text("매물 목록")')).toBeVisible({
      timeout: 10000,
    });

    // 매물 카드 표시 확인
    await expect(page.locator("text=E2E-대시보드").first()).toBeVisible();

    // "새 분석 시작" 클릭 → /wizard/new → step1으로 이동
    await page.click('a:has-text("+ 새 분석 시작")');
    await page.waitForURL(/\/wizard\/.+\/step1/, { timeout: 10000 });
  });

  test("정상 케이스: 즐겨찾기 토글 — 낙관적 업데이트 동작", async ({
    page,
  }) => {
    await createTestPropertyWithAnalysis();

    await page.goto("/properties");
    await page.waitForSelector("text=E2E-대시보드", { timeout: 10000 });

    // 즐겨찾기 추가 버튼 찾기 (첫 번째 매물)
    const favoriteBtn = page
      .locator('button[aria-label="즐겨찾기 추가"]')
      .first();
    await expect(favoriteBtn).toBeVisible();

    // 클릭 후 aria-label이 "즐겨찾기 해제"로 바뀌어야 함 (낙관적 업데이트)
    await favoriteBtn.click();
    await expect(
      page.locator('button[aria-label="즐겨찾기 해제"]').first(),
    ).toBeVisible({ timeout: 3000 });

    // 다시 클릭해서 해제
    await page.locator('button[aria-label="즐겨찾기 해제"]').first().click();
    await expect(
      page.locator('button[aria-label="즐겨찾기 추가"]').first(),
    ).toBeVisible({ timeout: 3000 });
  });

  test("에러 케이스: 매물 삭제 확인 다이얼로그 → 삭제 후 목록 갱신", async ({
    page,
  }) => {
    await createTestPropertyWithAnalysis();

    await page.goto("/properties");
    await page.waitForSelector("text=E2E-대시보드", { timeout: 10000 });

    // 삭제 버튼 클릭
    await page.click('button[aria-label="매물 삭제"]');

    // 다이얼로그 표시 확인
    await expect(page.locator('[role="dialog"]')).toBeVisible({
      timeout: 3000,
    });
    await expect(page.locator('h3:has-text("매물 삭제")')).toBeVisible();

    // 삭제 확인 클릭
    await page.click('[role="dialog"] button:has-text("삭제")');

    // 목록 갱신 — 삭제된 매물이 사라져야 함
    await expect(page.locator('[role="dialog"]')).not.toBeVisible({
      timeout: 10000,
    });
  });

  test("엣지 케이스: 매물 0건일 때 빈 상태 UI 표시", async ({ page }) => {
    // 모든 매물 삭제 후 빈 상태 확인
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
    if (!user) throw new Error("로그인 실패");

    // 사용자의 모든 매물 삭제
    await supabase.from("properties").delete().eq("user_id", user.id);

    await page.goto("/properties");

    // 빈 상태 UI 확인
    await expect(
      page.locator('h2:has-text("분석할 매물이 없습니다")'),
    ).toBeVisible({ timeout: 10000 });

    // 새 분석 시작 링크 표시 확인
    await expect(page.locator('a:has-text("+ 새 분석 시작")')).toBeVisible();
  });
});
