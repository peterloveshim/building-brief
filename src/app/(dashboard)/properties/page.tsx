import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PropertyList } from "@/components/property/PropertyList";
import { getProperties } from "@/components/property/actions";
import { DeleteAllButton } from "@/components/property/DeleteAllButton";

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

  const result = await getProperties();
  const properties = "data" in result ? result.data : [];

  return (
    <div className="mx-auto max-w-screen-2xl px-6 py-10">
      {/* 페이지 헤더 */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-(--color-muted)">
            Portfolio
          </p>
          <h1 className="mt-1 text-2xl font-bold text-(--color-foreground)">
            매물 목록
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/wizard/new"
            className="border border-transparent bg-(--color-foreground) px-5 py-2 text-sm font-medium text-white hover:bg-(--color-foreground)/90"
          >
            + 새 분석 시작
          </Link>
          <DeleteAllButton />
        </div>
      </div>

      {/* 매물 목록 */}
      <PropertyList properties={properties} />
    </div>
  );
}
