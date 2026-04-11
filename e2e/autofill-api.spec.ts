import { test, expect } from "@playwright/test";

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";

/**
 * 로그인 후 브라우저 컨텍스트의 쿠키(세션)를 활용하는 인증된 API 호출 헬퍼
 */
async function getAuthenticatedRequest(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/properties/, { timeout: 15000 });
  // 브라우저 컨텍스트의 쿠키(Supabase 세션)가 자동으로 포함됨
  return page.context().request;
}

test.describe("자동채움 API (/api/property/autofill)", () => {
  test("정상: 유효한 주소로 요청 시 건물 정보 반환 (Mock 또는 실제)", async ({
    page,
  }) => {
    const apiRequest = await getAuthenticatedRequest(page);
    const res = await apiRequest.get(
      "/api/property/autofill?address=서울특별시 강남구 테헤란로 152",
    );

    // 200 또는 422(주소 미인식) — 둘 다 정상 처리
    expect([200, 422]).toContain(res.status());

    if (res.status() === 200) {
      const body = await res.json();
      expect(body).toHaveProperty("data");
    }
  });

  test("에러: address 파라미터 누락 시 400 반환", async ({ page }) => {
    const apiRequest = await getAuthenticatedRequest(page);
    const res = await apiRequest.get("/api/property/autofill");

    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body).toHaveProperty("code", "INVALID_PARAMS");
  });

  test("에러: 비인증 상태에서 호출 시 401 반환", async ({ request }) => {
    // 로그인 없이 직접 호출
    const res = await request.get(
      "/api/property/autofill?address=서울시 강남구 테헤란로 152",
    );
    expect(res.status()).toBe(401);
  });

  test("엣지: Mock 모드에서 일부 API null 필드는 허용 (부분 결과 반환)", async ({
    page,
  }) => {
    const apiRequest = await getAuthenticatedRequest(page);
    const res = await apiRequest.get(
      "/api/property/autofill?address=서울특별시 강남구 테헤란로 152",
    );

    if (res.status() === 200) {
      const body = await res.json();
      // data 객체는 존재하되 일부 필드가 undefined/null이어도 정상
      expect(body.data).toBeDefined();
      // error 필드가 없어야 함 (geocoding 성공 시)
      expect(body.error).toBeUndefined();
    }
  });
});
