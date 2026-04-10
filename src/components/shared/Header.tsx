import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/components/auth/actions";

export async function Header() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-(--color-border) bg-white">
      <div className="mx-auto flex max-w-screen-2xl items-center justify-between px-6 py-3">
        {/* 로고 */}
        <Link
          href={user ? "/properties" : "/"}
          className="text-sm font-bold uppercase tracking-widest text-(--color-foreground)"
        >
          Building Brief
        </Link>

        {/* 네비게이션 */}
        <nav className="flex items-center gap-6">
          {user ? (
            <>
              <Link
                href="/properties"
                className="text-sm text-(--color-muted) hover:text-(--color-foreground)"
              >
                매물
              </Link>
              <div className="flex items-center gap-4">
                <span className="text-xs text-(--color-muted)">
                  {user.email}
                </span>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="rounded-none border border-(--color-border) bg-white px-3 py-1.5 text-xs font-medium text-(--color-foreground) hover:bg-(--color-surface)"
                  >
                    로그아웃
                  </button>
                </form>
              </div>
            </>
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
                className="rounded-none bg-(--color-foreground) px-3 py-1.5 text-xs font-medium text-white hover:bg-foreground/90"
              >
                시작하기
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
