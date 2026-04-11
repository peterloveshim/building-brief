import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import path from "path";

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

async function globalTeardown(): Promise<void> {
  loadEnvLocal();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) return;

  const testEmail = process.env.E2E_TEST_EMAIL ?? "test-e2e@example.com";

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // test-e2e 접두사로 생성된 모든 테스트 사용자 삭제
  const {
    data: { users },
  } = await admin.auth.admin.listUsers();
  const testUsers = users.filter(
    (u) => u.email === testEmail || u.email?.startsWith("test-e2e-signup-"),
  );

  await Promise.all(testUsers.map((u) => admin.auth.admin.deleteUser(u.id)));

  console.log(`✓ E2E 테스트 사용자 ${testUsers.length}명 삭제 완료`);
}

export default globalTeardown;
