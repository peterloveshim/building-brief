import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { UserMenu } from "./UserMenu";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-(--color-border) bg-white">
      <div className="mx-auto grid max-w-screen-2xl grid-cols-[1fr_auto_1fr] items-center px-6 py-3">
        {/* 로고 — 좌측 */}
        <Link
          href={user ? "/properties" : "/"}
          className="text-sm font-bold uppercase tracking-widest text-(--color-foreground)"
        >
          Building Brief
        </Link>

        {/* 네비게이션 — 중앙 (로그인 상태에서만 표시) */}
        {user ? (
          <nav
            className="flex items-center border border-(--color-border) bg-(--color-surface)"
            aria-label="주요 메뉴"
          >
            <Link
              href="/properties"
              className="px-5 py-2 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface-alt)"
            >
              매물
            </Link>
            <Link
              href="/templates"
              className="border-l border-(--color-border) px-5 py-2 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface-alt)"
            >
              템플릿
            </Link>
          </nav>
        ) : (
          // 비로그인: 가운데 영역 비움 (그리드 자리 유지)
          <span />
        )}

        {/* 유저 액션 — 우측 */}
        <div className="flex items-center justify-end">
          {user ? (
            <UserMenu email={user.email ?? ""} />
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-sm text-(--color-muted) hover:text-(--color-foreground)"
              >
                로그인
              </Link>
              <Link
                href="/signup"
                className="rounded-none bg-(--color-foreground) px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
              >
                시작하기
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
