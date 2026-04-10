// @vitest-environment node
import { describe, it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

describe("Supabase 연동 테스트", () => {
  it("환경변수가 정의되어 있어야 한다", () => {
    expect(supabaseUrl).toBeDefined();
    expect(supabaseUrl).toMatch(/^https?:\/\//);
    expect(supabaseAnonKey).toBeDefined();
    expect(supabaseServiceKey).toBeDefined();
  });

  it("anon 클라이언트로 서버에 연결할 수 있어야 한다", async () => {
    const client = createClient(supabaseUrl, supabaseAnonKey);
    // auth.getSession()으로 서버 응답 확인 (인증 없어도 OK)
    const { error } = await client.auth.getSession();
    expect(error).toBeNull();
  });

  it("service_role 클라이언트로 서버에 연결할 수 있어야 한다", async () => {
    const admin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    // 존재하지 않는 테이블 조회 — 네트워크 연결 및 인증 확인용
    const { error } = await admin.from("profiles").select("id").limit(1);
    // 테이블이 없으면 42P01 오류, 있으면 null — 둘 다 연결 성공
    if (error) {
      expect(["42P01", "PGRST116"]).toContain(error.code);
    } else {
      expect(error).toBeNull();
    }
  });

  it("Storage 버킷 목록을 조회할 수 있어야 한다 (service_role)", async () => {
    const admin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await admin.storage.listBuckets();
    expect(error).toBeNull();
    expect(Array.isArray(data)).toBe(true);
  });
});
