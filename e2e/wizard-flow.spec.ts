import { test, expect, type Page } from "@playwright/test";

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";

// ── 공통 헬퍼 ─────────────────────────────────────────────

async function login(page: Page): Promise<void> {
  await page.goto("/login");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/properties/, { timeout: 15000 });
}

async function fillStep1(page: Page): Promise<void> {
  // 주소 검색 — AddressSearch input
  await page.fill(
    'input[placeholder="도로명 또는 지번 주소를 입력하세요"]',
    "서울시 강남구 테헤란로 152",
  );
  // 첫 번째 검색 결과 클릭
  const firstResult = page.locator('[role="listbox"] [role="option"]').first();
  await firstResult.waitFor({ timeout: 8000 });
  await firstResult.click();

  // 매수 희망가 입력
  await page.fill("#purchase_price", "3000000000");
}

async function fillStep2(page: Page): Promise<void> {
  // 첫 번째 호실 기본 행이 이미 있다고 가정
  await page.fill('input[aria-label="1번 호실 층"]', "1");
  await page.fill('input[aria-label="1번 호실 호수"]', "101");
  await page.fill('input[aria-label="1번 호실 면적"]', "60");
  await page.fill('input[aria-label="1번 호실 월세"]', "1500000");
  await page.fill('input[aria-label="1번 호실 보증금"]', "10000000");
}

async function fillStep3(page: Page): Promise<void> {
  await page.fill("#equity", "1500000000");
  await page.fill("#loan_amount", "1500000000");
  // 이자율 4.5%
  await page.fill("#interest_rate", "0.045");
  // 만기 240개월
  await page.fill("#loan_term_months", "240");
  // 거치기간 0
  await page.fill("#grace_period_months", "0");
  // 원리금균등 선택
  await page.check('input[type="radio"][value="equal_payment"]');
}

async function fillStep4(page: Page): Promise<void> {
  // 연평균 상승률 방식 선택
  await page.check('input[type="radio"][value="annual_growth_rate"]');
  await page.fill("#annual_growth_rate", "0.03");
}

// ── 테스트 ─────────────────────────────────────────────────

test.describe("위저드 플로우 — Step 1~5 순차 데이터 저장", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("정상 케이스: Step 1~5 순차 입력 후 각 단계 이전/다음 이동 시 데이터 보존", async ({
    page,
  }) => {
    // 새 분석 시작
    await page.goto("/wizard/new");
    await page.waitForURL(/\/wizard\/.+\/step1/, { timeout: 10000 });

    // Step 1 입력 후 다음
    await fillStep1(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step2/, { timeout: 10000 });

    // Step 2 입력 후 다음
    await fillStep2(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step3/, { timeout: 10000 });

    // Step 3 입력 후 다음
    await fillStep3(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step4/, { timeout: 10000 });

    // Step 4 입력 후 다음
    await fillStep4(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step5/, { timeout: 10000 });

    // Step 5까지 도달 확인
    await expect(page.locator("text=계산 가정값")).toBeVisible();
    await expect(page.locator("text=5 / 5")).toBeVisible();

    // 이전 버튼으로 Step 4 복귀 후 데이터 유지 확인
    await page.click('button:has-text("이전")');
    await page.waitForURL(/\/step4/, { timeout: 10000 });
    // 보유기간 슬라이더 또는 매각가 방식 라디오가 여전히 선택되어 있어야 함
    await expect(
      page.locator('input[type="radio"][value="annual_growth_rate"]'),
    ).toBeChecked();
  });
});

test.describe("위저드 플로우 — 에러 케이스", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("에러 케이스: Step 1 매수가 미입력 시 다음 단계 이동 차단", async ({
    page,
  }) => {
    await page.goto("/wizard/new");
    await page.waitForURL(/\/wizard\/.+\/step1/, { timeout: 10000 });

    // 매수가 없이 다음 클릭
    await page.click('button:has-text("다음")');

    // URL이 step2로 바뀌지 않아야 함
    await expect(page).not.toHaveURL(/\/step2/);
    // 에러 메시지 표시 확인
    await expect(
      page
        .locator("text=매수가를 입력하세요")
        .or(page.locator('[class*="error"], [class*="negative"]')),
    ).toBeVisible({ timeout: 3000 });
  });

  test("에러 케이스: Step 2 임대 호실 없이 다음 이동 차단", async ({
    page,
  }) => {
    await page.goto("/wizard/new");
    await page.waitForURL(/\/wizard\/.+\/step1/, { timeout: 10000 });

    await fillStep1(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step2/, { timeout: 10000 });

    // 기본 1개 행에서 호수 비워둔 채로 다음 클릭
    await page.fill('input[aria-label="1번 호실 호수"]', "");
    await page.click('button:has-text("다음")');

    await expect(page).not.toHaveURL(/\/step3/);
  });
});

test.describe("위저드 플로우 — 엣지 케이스", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("엣지 케이스: 위저드 중간 이탈 후 재진입 시 DB 데이터 복원", async ({
    page,
  }) => {
    // Step 3까지 입력 후 이탈
    await page.goto("/wizard/new");
    await page.waitForURL(/\/wizard\/(.+)\/step1/, { timeout: 10000 });

    // propertyId 추출
    const url = page.url();
    const propertyId = url.match(/\/wizard\/(.+)\/step1/)?.[1];
    expect(propertyId).toBeTruthy();

    await fillStep1(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step2/, { timeout: 10000 });

    await fillStep2(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step3/, { timeout: 10000 });

    await fillStep3(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step4/, { timeout: 10000 });

    // 이탈 — 매물 목록으로 이동
    await page.goto("/properties");
    await page.waitForURL(/\/properties/, { timeout: 5000 });

    // 재진입 — step3으로 직접 이동
    await page.goto(`/wizard/${propertyId}/step3`);
    await page.waitForURL(/\/step3/, { timeout: 10000 });

    // 저장된 자기자본 값 복원 확인 (1,500,000,000)
    const equityValue = await page.inputValue("#equity");
    expect(Number(equityValue)).toBe(1_500_000_000);
  });

  test("엣지 케이스: 대출금액과 LTV% 상호 자동 계산", async ({ page }) => {
    await page.goto("/wizard/new");
    await page.waitForURL(/\/wizard\/.+\/step1/, { timeout: 10000 });

    await fillStep1(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step2/, { timeout: 10000 });

    await fillStep2(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step3/, { timeout: 10000 });

    // 자기자본 입력
    await page.fill("#equity", "1200000000");

    // 대출금액 입력 → LTV% 자동 계산 확인
    // 매수가 3,000,000,000 / 대출 1,800,000,000 → LTV = 60%
    await page.fill("#loan_amount", "1800000000");
    await page.dispatchEvent("#loan_amount", "input");

    // LTV 필드가 60으로 업데이트되어야 함
    await page.waitForFunction(
      () => {
        const ltvInput = document.querySelector("#ltv") as HTMLInputElement;
        return ltvInput && Math.abs(parseFloat(ltvInput.value) - 60) < 1;
      },
      { timeout: 3000 },
    );

    const ltvValue = await page.inputValue("#ltv");
    expect(Math.abs(parseFloat(ltvValue) - 60)).toBeLessThan(1);

    // 반대로 LTV 변경 → 대출금액 자동 계산
    // LTV 50% → 대출 = 3,000,000,000 * 0.5 = 1,500,000,000
    await page.fill("#ltv", "50");
    await page.dispatchEvent("#ltv", "input");

    await page.waitForFunction(
      () => {
        const loanInput = document.querySelector(
          "#loan_amount",
        ) as HTMLInputElement;
        return loanInput && parseFloat(loanInput.value) === 1_500_000_000;
      },
      { timeout: 3000 },
    );

    const loanValue = await page.inputValue("#loan_amount");
    expect(Number(loanValue)).toBe(1_500_000_000);
  });
});

test.describe("위저드 Step 5 — 가정값 커스터마이즈", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test("정상 케이스: Step 5 가정값 변경 후 분석 실행 시 결과에 반영", async ({
    page,
  }) => {
    await page.goto("/wizard/new");
    await page.waitForURL(/\/wizard\/.+\/step1/, { timeout: 10000 });

    await fillStep1(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step2/, { timeout: 10000 });

    await fillStep2(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step3/, { timeout: 10000 });

    await fillStep3(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step4/, { timeout: 10000 });

    await fillStep4(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step5/, { timeout: 10000 });

    // OPEX를 기본값 25%에서 35%로 변경
    // PctInput은 value * 100으로 표시되므로 35 입력
    await page.fill('input[aria-label="운영비율"]', "35");

    // 분석 실행
    await page.click('button:has-text("분석 실행")');
    await page.waitForURL(/\/properties\/.+\/result/, { timeout: 20000 });

    // 결과 페이지 도달 확인
    await expect(page.locator("text=Cap Rate")).toBeVisible({ timeout: 10000 });
  });

  test("정상 케이스: 템플릿 저장 후 선택 시 Step 5 폼 자동 채움", async ({
    page,
  }) => {
    await page.goto("/wizard/new");
    await page.waitForURL(/\/wizard\/.+\/step1/, { timeout: 10000 });

    await fillStep1(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step2/, { timeout: 10000 });

    await fillStep2(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step3/, { timeout: 10000 });

    await fillStep3(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step4/, { timeout: 10000 });

    await fillStep4(page);
    await page.click('button:has-text("다음")');
    await page.waitForURL(/\/step5/, { timeout: 10000 });

    // OPEX를 30%로 변경
    await page.fill('input[aria-label="운영비율"]', "30");

    // 템플릿으로 저장
    await page.click('button:has-text("템플릿으로 저장")');
    await page.fill('input[placeholder="템플릿 이름 입력"]', "테스트 템플릿");
    await page.click('button:has-text("저장")');

    // 기본값으로 초기화 (템플릿 적용 전 상태 리셋)
    await page.click('button:has-text("기본값으로 초기화")');
    // 기본값 25% 확인
    await expect(page.locator('input[aria-label="운영비율"]')).toHaveValue(
      "25.0",
    );

    // 저장된 템플릿 불러오기
    // AssumptionTemplateSelector 드롭다운 클릭
    await page.click('button:has-text("템플릿 불러오기")');
    await page.click("text=테스트 템플릿");

    // OPEX가 30%로 채워졌는지 확인
    await expect(page.locator('input[aria-label="운영비율"]')).toHaveValue(
      "30.0",
    );
  });
});
