import Link from "next/link";
import { PencilLine } from "lucide-react";
import {
  getProperty,
  getLeaseUnits,
  getFinancingCondition,
  getSaleAssumption,
} from "@/components/property/actions";
import { PropertyDetailTabs } from "@/components/property/PropertyDetailTabs";
import { AnalysisInputSummary } from "@/components/analysis/AnalysisInputSummary";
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

  const [propertyResult, leaseResult, financingResult, saleResult] =
    await Promise.all([
      getProperty(propertyId),
      getLeaseUnits(propertyId),
      getFinancingCondition(propertyId),
      getSaleAssumption(propertyId),
    ]);

  if ("error" in propertyResult) {
    redirect("/properties");
  }

  const property = propertyResult.data;
  const leaseUnits = "data" in leaseResult ? (leaseResult.data ?? []) : [];
  const financing =
    "data" in financingResult ? (financingResult.data ?? null) : null;
  const saleAssumption =
    "data" in saleResult ? (saleResult.data ?? null) : null;

  return (
    <div className="min-h-screen bg-(--color-background) pb-20">
      {/* 서브 헤더 */}
      <div className="border-b border-(--color-border) bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 md:px-6">
          {/* 분석 입력값 요약 */}
          <div className="mb-3 border border-(--color-border) bg-(--color-surface) px-4 py-2.5">
            <AnalysisInputSummary
              property={property}
              leaseUnits={leaseUnits}
              financing={financing}
              saleAssumption={saleAssumption}
            />
          </div>

          {/* 탭 */}
          <PropertyDetailTabs propertyId={propertyId} />
        </div>
      </div>

      {/* 내용 */}
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">{children}</div>

      {/* 하단 고정 입력 수정 바 */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-(--color-border) bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 md:px-6 flex items-center justify-between">
          <Link
            href={`/properties`}
            className="flex items-center gap-2 border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-neutral-100 hover:border-neutral-700 transition-colors"
          >
            매물 목록
          </Link>
          <Link
            href={`/wizard/${propertyId}/step1`}
            className="flex items-center gap-2 border border-(--color-foreground) bg-(--color-foreground) px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-700 hover:border-neutral-700 transition-colors"
          >
            <PencilLine className="h-4 w-4" aria-hidden="true" />
            입력 수정
          </Link>
        </div>
      </div>
    </div>
  );
}
