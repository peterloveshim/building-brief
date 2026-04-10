import Link from "next/link";
import { SignUpForm } from "@/components/auth/SignUpForm";

export const metadata = {
  title: "회원가입 — Building Brief",
};

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-surface) px-4">
      <div className="w-full max-w-sm border border-(--color-border) bg-white p-8">
        {/* 헤더 */}
        <div className="mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            Building Brief
          </p>
          <h1 className="mt-1 text-2xl font-bold text-(--color-foreground)">
            회원가입
          </h1>
        </div>

        <SignUpForm />

        {/* 로그인 링크 */}
        <p className="mt-6 text-center text-xs text-(--color-muted)">
          이미 계정이 있으신가요?{" "}
          <Link
            href="/login"
            className="font-medium text-(--color-accent) hover:underline"
          >
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
