import { test, expect } from "@playwright/test";

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";

test.describe("헤더 UI", () => {
  test.beforeEach(async ({ page }) => {
    // 로그인 후 시작
    await page.goto("/login");
    await page.fill("#email", TEST_EMAIL);
    await page.fill("#password", TEST_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/properties/, { timeout: 15000 });
  });

  test("로그인 성공 후 헤더에 사용자 이메일 표시", async ({ page }) => {
    // Header.tsx line 34: {user.email} 표시
    await expect(page.locator(`text=${TEST_EMAIL}`)).toBeVisible();
  });

  test("로그아웃 버튼 클릭 후 /login으로 리디렉션", async ({ page }) => {
    // Header.tsx의 로그아웃 폼 버튼 클릭
    await page.click('button:has-text("로그아웃")');
    await page.waitForURL(/\/login/, { timeout: 10000 });
    await expect(page).toHaveURL(/\/login/);
  });
});
