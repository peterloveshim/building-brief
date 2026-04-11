import { test, expect } from "@playwright/test";

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";

test.describe("인증 가드 (미들웨어)", () => {
  test("비인증 상태에서 /properties 접근 시 /login으로 리다이렉션", async ({
    page,
  }) => {
    await page.goto("/properties");
    await expect(page).toHaveURL(/\/login/);
  });

  test("인증 상태에서 /login 접근 시 /properties로 리다이렉션", async ({
    page,
  }) => {
    // 먼저 로그인
    await page.goto("/login");
    await page.fill("#email", TEST_EMAIL);
    await page.fill("#password", TEST_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/properties/);

    // 인증된 상태에서 /login 재접근
    await page.goto("/login");
    await expect(page).toHaveURL(/\/properties/);
  });

  test("인증 상태에서 /signup 접근 시 /properties로 리다이렉션", async ({
    page,
  }) => {
    // 먼저 로그인
    await page.goto("/login");
    await page.fill("#email", TEST_EMAIL);
    await page.fill("#password", TEST_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/properties/);

    // 인증된 상태에서 /signup 재접근
    await page.goto("/signup");
    await expect(page).toHaveURL(/\/properties/);
  });

  // 마일스톤 3: 인증된 사용자가 빈 매물 목록 페이지를 볼 수 있음
  test("마일스톤 3: 로그인 사용자가 /properties 페이지 정상 접근", async ({
    page,
  }) => {
    await page.goto("/login");
    await page.fill("#email", TEST_EMAIL);
    await page.fill("#password", TEST_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/properties/, { timeout: 15000 });

    // 페이지가 정상 로드됨 (빈 매물 목록 상태)
    await expect(page).toHaveURL(/\/properties/);
    // 매물 목록 페이지 h1 헤더 확인
    await expect(page.getByRole("heading", { name: "매물 목록" })).toBeVisible({
      timeout: 10000,
    });
  });
});
