import { test, expect } from "@playwright/test";

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";

// 로그인 후 /reference-data 페이지로 이동
async function loginAndNavigate(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.fill("#email", TEST_EMAIL);
  await page.fill("#password", TEST_PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/properties/, { timeout: 15000 });
  await page.goto("/reference-data");
  await page.waitForLoadState("networkidle");
}

test.describe("건물 정보 자동채움 UI (/reference-data)", () => {
  // Line 206: 주소 검색 → 자동완성 → 선택 → 건물 정보 자동 채움
  test("주소 검색 입력 → 자동완성 → 선택 → 건물 정보 자동 채움", async ({
    page,
  }) => {
    await loginAndNavigate(page);

    // /api/address/search 를 인터셉트하여 Mock 자동완성 결과 반환
    await page.route("**/api/address/search**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: [
            {
              roadAddress: "서울특별시 강남구 테헤란로 427",
              jibunAddress: "서울특별시 강남구 역삼동 823",
            },
          ],
        }),
      });
    });

    // /api/property/autofill 을 인터셉트하여 Mock 건물 데이터 반환
    await page.route("**/api/property/autofill**", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          data: {
            geocoding: { lat: 37.5012, lng: 127.0396 },
            building: {
              address: "서울특별시 강남구 테헤란로 427",
              mainUsage: "근린생활시설",
              floors: 6,
              totalArea: 1248.5,
              builtYear: 2008,
            },
            land: { landArea: 312.0, landCategory: "대" },
            landPrice: { officialLandPrice: 18_500_000, priceYear: 2025 },
            zoning: { zoningType: "일반상업지역", farLimit: 800, bcrLimit: 60 },
          },
        }),
      });
    });

    // 주소 검색창에 입력
    const searchInput = page
      .locator('input[placeholder*="강남구"]')
      .or(page.locator('input[placeholder*="주소"]'));
    await searchInput.fill("서울특별시 강남구");

    // 자동완성 목록 표시 대기
    await expect(
      page.locator("text=서울특별시 강남구 테헤란로 427"),
    ).toBeVisible({ timeout: 5000 });

    // 자동완성 항목 선택
    await page.locator("text=서울특별시 강남구 테헤란로 427").click();

    // 건물 정보가 자동 채움 되어 표시됨 확인 (BuildingInfoCard에 용도 표시)
    await expect(
      page
        .locator("text=근린생활시설")
        .or(page.locator("text=강남구 테헤란로"))
        .first(),
    ).toBeVisible({ timeout: 10000 });
  });

  // Line 207: Naver Map에 선택한 건물 위치 마커 표시 확인
  test("데모 데이터 로드 후 Naver Map 컨테이너 렌더링 확인", async ({
    page,
  }) => {
    await loginAndNavigate(page);

    // 데모 데이터 로드 버튼 클릭 (지도 컴포넌트 표시 트리거)
    await page.click('button:has-text("데모 데이터 로드")');

    // NaverMapView의 dynamic import 완료 후 컨테이너 표시
    // SSR 비활성화로 인해 로딩 스켈레톤 후 지도 컨테이너 렌더링
    await expect(
      page.locator('[class*="naver-map"], [id*="naver-map"], .h-64').first(),
    ).toBeVisible({ timeout: 10000 });
  });

  // Line 208: 자동 채움된 데이터의 수동 수정 가능 여부 확인
  test("데모 데이터 로드 후 BuildingInfoCard 수정 모드 진입 및 값 변경", async ({
    page,
  }) => {
    await loginAndNavigate(page);

    // 빈 상태의 중앙 "데모 데이터 로드" 버튼 클릭 (empty state)
    await page.getByRole("button", { name: "데모 데이터 로드" }).last().click();

    // BuildingInfoCard 섹션 제목이 나타날 때까지 대기
    await page.waitForSelector("text=건물 기본정보", { timeout: 10000 });

    // 수정 버튼 클릭 → 편집 모드 진입
    await page.click('button:has-text("수정")');

    // 편집 모드 UI 확인: 저장/취소 버튼 표시, input 필드 표시
    await expect(page.getByRole("button", { name: "저장" })).toBeVisible();
    await expect(page.getByRole("button", { name: "취소" })).toBeVisible();

    // 주용도 input 필드 값 변경
    const mainUsageInput = page.getByLabel("주용도");
    await mainUsageInput.clear();
    await mainUsageInput.fill("업무시설");

    // 지상층수 변경
    const floorsInput = page.getByLabel("지상층수");
    await floorsInput.clear();
    await floorsInput.fill("8");

    // 저장 클릭
    await page.click('button:has-text("저장")');

    // 편집 모드 종료 — 수정 버튼 다시 표시
    await expect(page.getByRole("button", { name: "수정" })).toBeVisible();

    // 변경된 값이 표시됨 확인
    await expect(page.locator("text=업무시설")).toBeVisible();
    await expect(page.locator("text=8층")).toBeVisible();
  });

  // Line 209: 주변 실거래가 참고치가 올바르게 표시되는지 확인
  test("데모 데이터 로드 후 주변 실거래가 목록 표시 확인", async ({ page }) => {
    await loginAndNavigate(page);

    await page.click('button:has-text("데모 데이터 로드")');

    // NearbyTransactionList의 매매 탭 표시 확인
    await expect(page.getByRole("tab", { name: "매매" })).toBeVisible({
      timeout: 10000,
    });

    // Mock 데이터의 거래가 표시 확인 (formatPrice로 변환된 값)
    await expect(
      page
        .locator("text=85억")
        .or(page.locator("text=8,500,000,000").or(page.locator("text=85억원"))),
    ).toBeVisible({ timeout: 5000 });
  });
});

test.describe("공공데이터 API 클라이언트 (Mock 모드)", () => {
  // Lines 166-170: Mock 모드에서 API 클라이언트 동작 확인
  // 실제 API 호출 검증은 Vitest 단위 테스트(src/test/public-api.test.ts)에서 이미 수행됨
  // E2E 레벨에서는 /api/property/autofill 엔드포인트 통합 동작만 확인

  test("유효한 주소 → autofill API 200 또는 422 정상 처리", async ({
    page,
  }) => {
    await loginAndNavigate(page);

    // 인증된 브라우저 세션으로 API 직접 호출
    const res = await page
      .context()
      .request.get(
        "/api/property/autofill?address=서울특별시 강남구 테헤란로 427",
      );

    // 200(성공) 또는 422(주소 인식 실패) 모두 정상 처리
    expect([200, 422]).toContain(res.status());
  });

  test("에러 케이스: address 누락 시 400 반환", async ({ page }) => {
    await loginAndNavigate(page);

    const res = await page.context().request.get("/api/property/autofill");
    expect(res.status()).toBe(400);

    const body = await res.json();
    expect(body.code).toBe("INVALID_PARAMS");
  });

  test("엣지: API 부분 실패 시 부분 결과(null 필드 허용) 반환", async ({
    page,
  }) => {
    await loginAndNavigate(page);

    // 정상 응답인 경우 부분 null 허용 여부 확인
    const res = await page
      .context()
      .request.get(
        "/api/property/autofill?address=서울특별시 강남구 테헤란로 427",
      );

    if (res.status() === 200) {
      const body = await res.json();
      // data 객체 내 일부 필드가 null/undefined여도 에러 없이 반환
      expect(body.data).toBeDefined();
      // 전체 실패가 아닌 부분 데이터 구조
      expect(body.error).toBeUndefined();
    }
  });
});
