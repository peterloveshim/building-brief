import Link from "next/link";
import { redirect } from "next/navigation";
import { SummaryCards } from "@/components/analysis/SummaryCards";
import { CashFlowTable } from "@/components/analysis/CashFlowTable";
import { CashFlowChart } from "@/components/analysis/CashFlowChart";
import { TaxBreakdown } from "@/components/analysis/TaxBreakdown";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAnalysisResult } from "@/components/analysis/actions";
import { getNextWizardStep } from "@/components/property/actions";
import { PDFDownloadButton } from "@/components/pdf/PDFDownloadButton";

type Props = {
  params: Promise<{ propertyId: string }>;
};

export default async function ResultPage({ params }: Props) {
  const { propertyId } = await params;

  const result = await getAnalysisResult(propertyId);

  // 분석 결과 없음 → 마지막으로 완료한 스텝 기준으로 다음 스텝 리다이렉트
  if ("error" in result || !result.data) {
    const progressResult = await getNextWizardStep(propertyId);
    const nextStep =
      "data" in progressResult ? (progressResult.data.nextStep ?? 5) : 5;
    redirect(`/wizard/${propertyId}/step${nextStep}`);
  }

  const analysisResult = result.data;

  return (
    <div className="space-y-6">
      {/* 상단 요약 KPI */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-(--color-foreground)">
            핵심 지표
          </h2>
          <div className="flex items-center gap-3">
            <p className="text-xs text-(--color-muted)">
              분석 시각:{" "}
              {new Date(analysisResult.calculated_at).toLocaleString("ko-KR", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>

            <PDFDownloadButton propertyId={propertyId} />
          </div>
        </div>
        <SummaryCards result={analysisResult} />
      </section>

      {/* 현금흐름 + 세금 탭 */}
      <Tabs defaultValue="cashflow">
        <TabsList className="border-b border-(--color-border) bg-transparent p-0">
          <TabsTrigger
            value="cashflow"
            className="border-b-2 border-transparent px-4 py-2 text-sm font-medium text-(--color-muted) data-[state=active]:border-(--color-foreground) data-[state=active]:text-(--color-foreground)"
          >
            현금흐름
          </TabsTrigger>
          <TabsTrigger
            value="tax"
            className="border-b-2 border-transparent px-4 py-2 text-sm font-medium text-(--color-muted) data-[state=active]:border-(--color-foreground) data-[state=active]:text-(--color-foreground)"
          >
            세금 내역
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cashflow" className="space-y-4 pt-4">
          {/* 차트 */}
          <section className="border border-(--color-border) bg-white p-6">
            <h3 className="mb-4 text-base font-semibold text-(--color-foreground)">
              연도별 현금흐름 차트
            </h3>
            <CashFlowChart cashFlows={analysisResult.annual_cash_flows} />
          </section>

          {/* 테이블 */}
          <section className="border border-(--color-border) bg-white">
            <div className="border-b border-(--color-border) px-6 py-4">
              <h3 className="text-base font-semibold text-(--color-foreground)">
                연도별 현금흐름표
              </h3>
            </div>
            <CashFlowTable cashFlows={analysisResult.annual_cash_flows} />
          </section>
        </TabsContent>

        <TabsContent value="tax" className="pt-4">
          <TaxBreakdown taxDetails={analysisResult.tax_details} />
        </TabsContent>
      </Tabs>

      {/* 재분석 안내 */}
      <p className="text-xs text-(--color-muted)">
        입력 수정 후 Step 5에서 분석을 재실행하면 결과가 갱신됩니다.
      </p>
    </div>
  );
}
