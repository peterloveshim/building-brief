import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import path from "path";

// .env.local 파일에서 환경변수 로드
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

async function globalSetup(): Promise<void> {
  loadEnvLocal();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      [
        "E2E 테스트 실행에 필요한 환경변수가 설정되지 않았습니다.",
        ".env.local에 다음 항목을 추가하세요:",
        "  NEXT_PUBLIC_SUPABASE_URL=...",
        "  SUPABASE_SERVICE_ROLE_KEY=...",
        "  E2E_TEST_EMAIL=test-e2e@example.com",
        "  E2E_TEST_PASSWORD=TestPassword123!",
      ].join("\n"),
    );
  }

  const testEmail = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";
  const testPassword = process.env.E2E_TEST_PASSWORD ?? "TestPassword123!";

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 이전 테스트에서 남은 사용자 정리
  const {
    data: { users },
  } = await admin.auth.admin.listUsers();
  const existing = users.find((u) => u.email === testEmail);
  if (existing) {
    await admin.auth.admin.deleteUser(existing.id);
  }

  // Admin API로 이메일 인증 완료 상태의 사용자 생성 (이메일 발송 없음)
  const { error } = await admin.auth.admin.createUser({
    email: testEmail,
    password: testPassword,
    email_confirm: true,
  });

  if (error) {
    throw new Error(`테스트 사용자 생성 실패: ${error.message}`);
  }

  console.log(`✓ E2E 테스트 사용자 생성 완료: ${testEmail}`);
}

export default globalSetup;
