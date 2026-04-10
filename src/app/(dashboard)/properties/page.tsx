import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "매물 목록 — Building Brief",
};

export default async function PropertiesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-screen-2xl px-6 py-10">
      {/* 페이지 헤더 */}
      <div className="mb-8">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
          Portfolio
        </p>
        <h1 className="mt-1 text-2xl font-bold text-(--color-foreground)">
          매물 목록
        </h1>
      </div>

      {/* 빈 상태 */}
      <div className="flex flex-col items-center justify-center border border-dashed border-(--color-border) bg-white py-24 text-center">
        <p className="text-sm font-medium text-(--color-foreground)">
          아직 등록된 매물이 없습니다
        </p>
        <p className="mt-1 text-xs text-(--color-muted)">
          매물을 추가하고 수익성 분석을 시작하세요.
        </p>
        <button
          type="button"
          className="mt-6 rounded-none bg-(--color-foreground) px-5 py-2 text-sm font-medium text-white hover:bg-foreground/90"
          disabled
        >
          + 매물 추가
        </button>
      </div>
    </div>
  );
}
