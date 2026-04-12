"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// ── Zod 스키마 ──────────────────────────────────────────────

const emailPasswordSchema = z.object({
  email: z.string().email("유효한 이메일을 입력하세요."),
  password: z.string().min(8, "비밀번호는 8자 이상이어야 합니다."),
});

// ── 응답 타입 ───────────────────────────────────────────────

type ActionResult = { error: string } | { success: true };

// ── 회원가입 ────────────────────────────────────────────────

export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<ActionResult> {
  const parsed = emailPasswordSchema.safeParse({ email, password });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "입력값이 올바르지 않습니다.",
    };
  }

  const supabase = await createClient();

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "https://localhost:3000";

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  // 이메일 확인 활성 시 중복 이메일은 에러 없이 identities가 빈 배열로 반환됨
  if (data.user && data.user.identities?.length === 0) {
    return { error: "이미 사용 중인 이메일입니다." };
  }

  return { success: true };
}

// ── 로그인 ──────────────────────────────────────────────────

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<ActionResult> {
  const parsed = emailPasswordSchema.safeParse({ email, password });
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "입력값이 올바르지 않습니다.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        error:
          "이메일 인증이 완료되지 않았습니다. 받은편지함에서 인증 링크를 확인해 주세요.",
      };
    }
    return { error: "이메일 또는 비밀번호가 올바르지 않습니다." };
  }

  redirect("/properties");
}

// ── Google OAuth ─────────────────────────────────────────────

export async function signInWithGoogle(): Promise<ActionResult> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) {
    return { error: "Google 로그인에 실패했습니다." };
  }

  if (data.url) {
    redirect(data.url);
  }

  return { error: "OAuth URL을 생성할 수 없습니다." };
}

// ── 로그아웃 ────────────────────────────────────────────────

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
