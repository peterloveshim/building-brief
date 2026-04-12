"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { signOut } from "@/components/auth/actions";

type UserMenuProps = {
  email: string;
};

export function UserMenu({ email }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // 외부 클릭 시 닫기
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 이니셜 (이메일 앞 두 글자)
  const initials = email.slice(0, 2).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2.5 py-1 hover:opacity-80"
        aria-label="계정 메뉴 열기"
        aria-expanded={open}
      >
        {/* 아바타 */}
        <div className="flex h-8 w-8 items-center justify-center bg-(--color-surface-alt) text-[11px] font-semibold text-(--color-foreground)">
          {initials}
        </div>

        {/* 이메일 */}
        <span className="text-xs text-(--color-muted)">{email}</span>

        <ChevronDown
          className={`h-3.5 w-3.5 text-(--color-muted) transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {/* 드롭다운 */}
      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 w-44 border border-(--color-border) bg-white">
          <form action={signOut}>
            <button
              type="submit"
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-(--color-foreground) hover:bg-(--color-surface)"
            >
              <LogOut
                className="h-3.5 w-3.5 text-(--color-muted)"
                aria-hidden="true"
              />
              로그아웃
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
