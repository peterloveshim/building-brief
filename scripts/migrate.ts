#!/usr/bin/env tsx
/**
 * Supabase /pg/query 엔드포인트를 통한 마이그레이션 실행
 * 사용: pnpm exec tsx scripts/migrate.ts
 */

import { readFileSync, readdirSync } from "fs";
import { join } from "path";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "❌ NEXT_PUBLIC_SUPABASE_URL 또는 SUPABASE_SERVICE_ROLE_KEY 환경변수 미설정",
  );
  process.exit(1);
}

async function runQuery(sql: string): Promise<unknown> {
  const res = await fetch(`${supabaseUrl}/pg/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: serviceRoleKey!,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
    body: JSON.stringify({ query: sql }),
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${text}`);
  }

  return JSON.parse(text);
}

async function runMigrations(): Promise<void> {
  const migrationsDir = join(process.cwd(), "supabase/migrations");
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  console.log(`\n📦 마이그레이션 파일 ${files.length}개\n`);

  for (const file of files) {
    const sql = readFileSync(join(migrationsDir, file), "utf-8");
    process.stdout.write(`⏳ ${file} ... `);

    try {
      await runQuery(sql);
      console.log("✅");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      // 이미 존재하는 객체는 무시 (idempotent)
      if (
        msg.includes("already exists") ||
        msg.includes("duplicate") ||
        msg.includes("42710") ||
        msg.includes("42P07")
      ) {
        console.log("⚠️  이미 존재 (건너뜀)");
      } else {
        console.log(`❌\n   오류: ${msg}`);
        process.exit(1);
      }
    }
  }

  console.log("\n✅ 모든 마이그레이션 완료\n");
}

// 테이블 목록 확인
async function verifyTables(): Promise<void> {
  const result = (await runQuery(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`,
  )) as Array<{ tablename: string }>;

  console.log("📋 현재 public 테이블 목록:");
  result.forEach((r) => console.log(`   - ${r.tablename}`));
  console.log();
}

runMigrations()
  .then(() => verifyTables())
  .catch((err: unknown) => {
    console.error("❌ 실패:", err);
    process.exit(1);
  });
