import Link from "next/link";
import { PencilLine } from "lucide-react";
import { getProperty } from "@/components/property/actions";
import { redirect } from "next/navigation";

type Props = {
  children: React.ReactNode;
  params: Promise<{ propertyId: string }>;
};

export default async function PropertyDetailLayout({
  children,
  params,
}: Props) {
  const { propertyId } = await params;

  const result = await getProperty(propertyId);
  if ("error" in result) {
    redirect("/properties");
  }

  const property = result.data;

  return (
    <div className="min-h-screen bg-(--color-background)">
      {/* 서브 헤더 */}
      <div className="border-b border-(--color-border) bg-white">
        <div className="mx-auto max-w-screen-xl px-4 py-4 md:px-6">
          {/* 브레드크럼 */}
          <div className="mb-2 flex items-center gap-2 text-xs text-(--color-muted)">
            <Link
              href="/properties"
              className="hover:text-(--color-foreground)"
            >
              매물 목록
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-(--color-foreground) truncate max-w-64">
              {property.address || "새 매물"}
            </span>
          </div>

          {/* 탭 + 입력 수정 버튼 */}
          <div className="flex items-center justify-between">
            <nav className="flex gap-6" aria-label="매물 상세 탭">
              <Link
                href={`/properties/${propertyId}/result`}
                className="text-lg font-bold text-(--color-foreground)"
              >
                분석 결과
              </Link>
            </nav>
            <Link
              href={`/wizard/${propertyId}/step1`}
              className="flex items-center gap-2 border border-(--color-foreground) bg-(--color-foreground) px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 hover:border-neutral-700 transition-colors"
            >
              <PencilLine className="h-4 w-4" aria-hidden="true" />
              입력 수정
            </Link>
          </div>
        </div>
      </div>

      {/* 내용 */}
      <div className="mx-auto max-w-screen-xl px-4 py-6 md:px-6">
        {children}
      </div>
    </div>
  );
}
