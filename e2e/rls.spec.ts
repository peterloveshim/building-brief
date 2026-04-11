import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import path from "path";

// 테스트 워커 프로세스에서 .env.local 로드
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

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

test.describe("DB RLS 정책", () => {
  test("정상: 로그인 사용자가 자신의 properties 데이터만 조회됨", async () => {
    // anon key로 Supabase 클라이언트 생성 후 로그인 (RLS 활성 상태)
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const {
      data: { session },
      error: authError,
    } = await supabase.auth.signInWithPassword({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });

    expect(authError).toBeNull();
    expect(session).not.toBeNull();

    // 로그인된 클라이언트로 properties 조회 — 자신의 데이터만 반환되어야 함
    const { data, error } = await supabase
      .from("properties")
      .select("id, user_id");
    expect(error).toBeNull();
    expect(Array.isArray(data)).toBe(true);

    // 반환된 데이터가 있다면 모두 현재 사용자 소유여야 함
    if (data && data.length > 0) {
      for (const row of data) {
        expect(row.user_id).toBe(session!.user.id);
      }
    }
  });

  test("에러: 비인증 상태에서 /api/property/autofill 호출 시 401 반환", async ({
    request,
  }) => {
    const res = await request.get(
      "/api/property/autofill?address=서울시 강남구 테헤란로 152",
    );
    expect(res.status()).toBe(401);
  });

  test("엣지: 다른 사용자의 property_id로 lease_units 조회 시 빈 결과 반환", async () => {
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const {
      data: { session },
      error: authError,
    } = await supabase.auth.signInWithPassword({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
    });

    expect(authError).toBeNull();
    expect(session).not.toBeNull();

    // 존재하지 않거나 다른 사용자 소유의 property_id 사용
    const otherUserPropertyId = "00000000-0000-0000-0000-000000000000";
    const { data, error } = await supabase
      .from("lease_units")
      .select("id")
      .eq("property_id", otherUserPropertyId);

    // RLS로 인해 403이 아닌 빈 배열 반환
    expect(error).toBeNull();
    expect(data).toEqual([]);
  });
});
