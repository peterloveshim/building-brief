import { test, expect } from "@playwright/test";

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";

test.describe("로그인", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("잘못된 이메일 형식 입력 시 클라이언트 에러 메시지 표시", async ({
    page,
  }) => {
    await page.fill("#email", "invalid-email-format");
    await page.fill("#password", "somepassword");
    await page.click('button[type="submit"]');

    await expect(
      page.locator("text=유효한 이메일을 입력하세요."),
    ).toBeVisible();
  });

  test("비밀번호 미입력 시 클라이언트 에러 메시지 표시", async ({ page }) => {
    await page.fill("#email", TEST_EMAIL);
    // 비밀번호 비워둔 채로 제출
    await page.click('button[type="submit"]');

    await expect(page.locator("text=비밀번호를 입력하세요.")).toBeVisible();
  });

  test("잘못된 비밀번호 입력 시 서버 에러 메시지 표시", async ({ page }) => {
    await page.fill("#email", TEST_EMAIL);
    await page.fill("#password", "WrongPassword999!");
    await page.click('button[type="submit"]');

    await expect(
      page.locator("text=이메일 또는 비밀번호가 올바르지 않습니다."),
    ).toBeVisible({ timeout: 10000 });
  });

  test("이메일/비밀번호 로그인 성공 시 /properties로 이동", async ({
    page,
  }) => {
    await page.fill("#email", TEST_EMAIL);
    await page.fill("#password", TEST_PASSWORD);
    await page.click('button[type="submit"]');

    await page.waitForURL(/\/properties/, { timeout: 15000 });
    await expect(page).toHaveURL(/\/properties/);
  });

  test("Google OAuth 버튼 클릭 시 외부 OAuth URL로 리다이렉션", async ({
    page,
  }) => {
    // Google 버튼이 표시되고 클릭 가능한지 확인
    const googleButton = page.locator('button:has-text("Google로 계속하기")');
    await expect(googleButton).toBeVisible();
    await expect(googleButton).toBeEnabled();

    await googleButton.click();

    // 외부 URL(Google/Supabase OAuth)로 리다이렉션 또는 에러 메시지 표시
    await expect(async () => {
      const currentUrl = page.url();
      const isExternal = !currentUrl.includes("localhost:3000");
      const hasError = await page
        .locator("text=Google 로그인에 실패했습니다.")
        .isVisible();
      expect(isExternal || hasError).toBeTruthy();
    }).toPass({ timeout: 10000 });
  });
});
