import { test, expect } from "@playwright/test";

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";

test.describe("회원가입", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/signup");
  });

  test("빈 폼 제출 시 이메일 에러 메시지 표시", async ({ page }) => {
    await page.click('button[type="submit"]');
    await expect(
      page.locator("text=유효한 이메일을 입력하세요."),
    ).toBeVisible();
  });

  test("잘못된 이메일 형식 입력 시 에러 메시지 표시", async ({ page }) => {
    await page.fill("#email", "not-an-email");
    await page.fill("#password", "Password123!");
    await page.fill("#confirmPassword", "Password123!");
    await page.click('button[type="submit"]');

    await expect(
      page.locator("text=유효한 이메일을 입력하세요."),
    ).toBeVisible();
  });

  test("8자 미만 비밀번호 입력 시 에러 메시지 표시", async ({ page }) => {
    await page.fill("#email", "user@example.com");
    await page.fill("#password", "short1");
    await page.fill("#confirmPassword", "short1");
    await page.click('button[type="submit"]');

    await expect(
      page.locator("text=비밀번호는 8자 이상이어야 합니다."),
    ).toBeVisible();
  });

  test("비밀번호 불일치 시 에러 메시지 표시", async ({ page }) => {
    await page.fill("#email", "user@example.com");
    await page.fill("#password", "Password123!");
    await page.fill("#confirmPassword", "DifferentPass456!");
    await page.click('button[type="submit"]');

    await expect(
      page.locator("text=비밀번호가 일치하지 않습니다."),
    ).toBeVisible();
  });

  test("중복 이메일 가입 시 에러 메시지 표시", async ({ page }) => {
    // global-setup에서 생성한 테스트 사용자 이메일로 재가입 시도
    await page.fill("#email", TEST_EMAIL);
    await page.fill("#password", "Password123!");
    await page.fill("#confirmPassword", "Password123!");
    await page.click('button[type="submit"]');

    // 에러 메시지 표시 확인 (Supabase 에러 메시지는 프로젝트 설정에 따라 다를 수 있음)
    // email_confirm이 비활성화된 경우 "User already registered" 에러 반환
    // email_confirm이 활성화된 경우 Supabase가 보안상 에러를 숨겨 성공처럼 보일 수 있음
    await expect(page.locator('[class*="negative"]').first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("유효한 정보로 회원가입 성공 시 이메일 확인 안내 표시", async ({
    page,
  }) => {
    // 테스트마다 고유한 이메일 사용 (teardown에서 삭제됨)
    const uniqueEmail = `test-e2e-signup-${Date.now()}@mailinator.com`;

    await page.fill("#email", uniqueEmail);
    await page.fill("#password", "Password123!");
    await page.fill("#confirmPassword", "Password123!");
    await page.click('button[type="submit"]');

    await expect(page.locator("text=이메일을 확인해 주세요.")).toBeVisible({
      timeout: 15000,
    });
  });
});
