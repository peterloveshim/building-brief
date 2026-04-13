import { redirect } from "next/navigation";
import {
  getProperty,
  getLeaseUnits,
  getFinancingCondition,
  getSaleAssumption,
} from "@/components/property/actions";
import { ScenarioView } from "@/components/analysis/ScenarioView";
import type { CalculationInput } from "@/types";

type Props = {
  params: Promise<{ propertyId: string }>;
};

export default async function ScenariosPage({ params }: Props) {
  const { propertyId } = await params;

  const [propertyResult, leaseUnitsResult, financingResult, saleResult] =
    await Promise.all([
      getProperty(propertyId),
      getLeaseUnits(propertyId),
      getFinancingCondition(propertyId),
      getSaleAssumption(propertyId),
    ]);

  if ("error" in propertyResult || !propertyResult.data) {
    redirect("/properties");
  }

  if (
    "error" in leaseUnitsResult ||
    !leaseUnitsResult.data ||
    leaseUnitsResult.data.length === 0
  ) {
    redirect(`/wizard/${propertyId}/step2`);
  }

  if ("error" in saleResult || !saleResult.data) {
    redirect(`/wizard/${propertyId}/step4`);
  }

  const property = propertyResult.data;
  const leaseUnits = leaseUnitsResult.data;
  const financing =
    "error" in financingResult
      ? undefined
      : (financingResult.data ?? undefined);
  const saleAssumption = saleResult.data;

  const baseInput: CalculationInput = {
    property,
    leaseUnits,
    financing,
    saleAssumption,
    // 가정값 없음 → calculateAnalysis 내부에서 법정 기본값 자동 적용
  };

  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <div>
        <h1 className="text-xl font-bold text-(--color-foreground)">
          시나리오 비교
        </h1>
        <p className="mt-1 text-sm text-(--color-muted)">
          금리·공실률·임대료 변동 시 수익률이 어떻게 달라지는지 실시간으로
          확인합니다.
        </p>
      </div>

      {/* 클라이언트 인터랙션 영역 */}
      <ScenarioView baseInput={baseInput} />
    </div>
  );
}
