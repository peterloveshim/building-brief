import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "로그인 — Building Brief",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-surface) px-4">
      <div className="w-full max-w-sm border border-(--color-border) bg-white p-8">
        {/* 헤더 */}
        <div className="mb-6">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            Building Brief
          </p>
          <h1 className="mt-1 text-2xl font-bold text-(--color-foreground)">
            로그인
          </h1>
        </div>

        <LoginForm />

        {/* 회원가입 링크 */}
        <p className="mt-6 text-center text-xs text-(--color-muted)">
          계정이 없으신가요?{" "}
          <Link
            href="/signup"
            className="font-medium text-(--color-accent) hover:underline"
          >
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
}
