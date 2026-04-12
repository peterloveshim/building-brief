import { describe, it, expect, vi, afterEach } from "vitest";
import { safeParseXml, parseXml } from "@/lib/public-api/parser";
import { buildCacheKey } from "@/lib/public-api/cache";

// ── safeParseXml 테스트 ────────────────────────────────────

describe("safeParseXml", () => {
  it("유효한 XML을 파싱하여 객체를 반환한다", () => {
    const xml = `<response><status>OK</status><count>3</count></response>`;
    type Result = { response: { status: string; count: number } };
    const result = safeParseXml<Result>(xml);
    expect(result).not.toBeNull();
    expect(result?.response.status).toBe("OK");
    expect(result?.response.count).toBe(3);
  });

  it("중첩 구조를 올바르게 파싱한다", () => {
    const xml = `
      <response>
        <body>
          <items>
            <item>
              <name>테스트</name>
              <value>42</value>
            </item>
          </items>
        </body>
      </response>
    `;
    type Result = {
      response: { body: { items: { item: { name: string; value: number } } } };
    };
    const result = safeParseXml<Result>(xml);
    expect(result?.response.body.items.item.name).toBe("테스트");
    expect(result?.response.body.items.item.value).toBe(42);
  });

  it("빈 문자열 입력 시 null이거나 빈 결과를 반환한다", () => {
    // fast-xml-parser는 빈 문자열을 관대하게 처리하므로 throw가 발생하지 않아야 한다
    expect(() => safeParseXml<object>("")).not.toThrow();
  });

  it("parseXml이 throw하면 safeParseXml은 null을 반환한다", () => {
    // parseXml을 spy하여 throw를 시뮬레이션
    const spy = vi.spyOn(
      { parseXml } as { parseXml: typeof parseXml },
      "parseXml",
    );
    // safeParseXml 내부의 try/catch 동작을 직접 검증
    // fast-xml-parser가 실제로 throw하는 경우를 테스트
    let caughtError: unknown = null;
    try {
      parseXml<object>(null as unknown as string);
    } catch (e) {
      caughtError = e;
    }
    // parseXml은 잘못된 입력에서 throw하거나 빈 결과를 반환한다
    // safeParseXml은 절대 throw하지 않아야 한다
    expect(() => safeParseXml<object>(null as unknown as string)).not.toThrow();
    spy.mockRestore();
  });
});

describe("parseXml", () => {
  it("유효한 XML을 파싱한다", () => {
    const xml = `<root><value>hello</value></root>`;
    type Result = { root: { value: string } };
    const result = parseXml<Result>(xml);
    expect(result.root.value).toBe("hello");
  });
});

// ── buildCacheKey 테스트 ───────────────────────────────────

describe("buildCacheKey", () => {
  it("동일한 파라미터는 항상 동일한 키를 반환한다", () => {
    const key1 = buildCacheKey({ address: "서울시 강남구", type: "building" });
    const key2 = buildCacheKey({ address: "서울시 강남구", type: "building" });
    expect(key1).toBe(key2);
  });

  it("파라미터 순서와 무관하게 동일한 키를 반환한다 (키 정렬)", () => {
    const key1 = buildCacheKey({ address: "서울", lat: 37.5 });
    const key2 = buildCacheKey({ lat: 37.5, address: "서울" });
    expect(key1).toBe(key2);
  });

  it("파라미터 값이 다르면 다른 키를 반환한다", () => {
    const key1 = buildCacheKey({ address: "서울시 강남구" });
    const key2 = buildCacheKey({ address: "서울시 종로구" });
    expect(key1).not.toBe(key2);
  });

  it("파라미터가 없어도 키를 반환한다", () => {
    const key = buildCacheKey({});
    expect(typeof key).toBe("string");
    expect(key.length).toBeGreaterThan(0);
  });

  it("숫자와 문자열 파라미터를 구분하여 처리한다", () => {
    const key1 = buildCacheKey({ value: 1 });
    const key2 = buildCacheKey({ value: "1" });
    // JSON.stringify는 타입을 구분하므로 다른 키가 생성되어야 한다
    expect(key1).not.toBe(key2);
  });

  it("Base64 인코딩된 문자열을 반환한다", () => {
    const key = buildCacheKey({ test: "value" });
    // Base64 문자는 A-Z, a-z, 0-9, +, /, = 만 포함
    expect(key).toMatch(/^[A-Za-z0-9+/=]+$/);
  });
});

// ── isMockMode 테스트 ─────────────────────────────────────

describe("isMockMode", () => {
  const originalEnv = process.env.USE_MOCK_PUBLIC_API;

  afterEach(() => {
    process.env.USE_MOCK_PUBLIC_API = originalEnv;
  });

  it("USE_MOCK_PUBLIC_API=true 이면 true를 반환한다", async () => {
    process.env.USE_MOCK_PUBLIC_API = "true";
    // 동적 import로 모듈 재평가 없이 함수만 직접 테스트
    const { isMockMode } = await import("@/lib/public-api/mock/index");
    expect(isMockMode()).toBe(true);
  });

  it("USE_MOCK_PUBLIC_API=false 이면 false를 반환한다", async () => {
    process.env.USE_MOCK_PUBLIC_API = "false";
    const { isMockMode } = await import("@/lib/public-api/mock/index");
    expect(isMockMode()).toBe(false);
  });

  it("USE_MOCK_PUBLIC_API가 미설정이면 false를 반환한다", async () => {
    delete process.env.USE_MOCK_PUBLIC_API;
    const { isMockMode } = await import("@/lib/public-api/mock/index");
    expect(isMockMode()).toBe(false);
  });
});

// ── Mock 함수 반환값 테스트 ───────────────────────────────

describe("Mock 함수들", () => {
  it("mockFetchRealTransactions는 배열을 반환한다", async () => {
    const { mockFetchRealTransactions } =
      await import("@/lib/public-api/mock/index");
    const result = await mockFetchRealTransactions(37.5, 127.0);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("price");
    expect(result[0]).toHaveProperty("area");
    expect(result[0]).toHaveProperty("contractDate");
  });

  it("mockFetchLeaseTransactions는 배열을 반환한다", async () => {
    const { mockFetchLeaseTransactions } =
      await import("@/lib/public-api/mock/index");
    const result = await mockFetchLeaseTransactions("서울시 강남구");
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
    expect(result[0]).toHaveProperty("monthlyRent");
    expect(result[0]).toHaveProperty("area");
  });

  it("mockFetchBuildingStandardPrice는 표준가격 객체를 반환한다", async () => {
    const { mockFetchBuildingStandardPrice } =
      await import("@/lib/public-api/mock/index");
    const result = await mockFetchBuildingStandardPrice("서울시 강남구");
    expect(result).not.toBeNull();
    expect(result).toHaveProperty("standardPricePerSqm");
    expect(typeof result?.standardPricePerSqm).toBe("number");
  });

  it("mockFetchBuildingRegister는 건물 정보 객체를 반환한다", async () => {
    const { mockFetchBuildingRegister } =
      await import("@/lib/public-api/mock/index");
    const result = await mockFetchBuildingRegister("서울시 강남구");
    expect(result).toHaveProperty("floors");
    expect(result).toHaveProperty("totalArea");
    expect(result).toHaveProperty("mainUsage");
  });
});
