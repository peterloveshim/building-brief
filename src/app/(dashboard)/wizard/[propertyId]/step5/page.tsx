import { Step5AssumptionsInput } from "@/components/wizard/Step5AssumptionsInput";

type Props = {
  params: Promise<{ propertyId: string }>;
};

export default async function Step5Page({ params }: Props) {
  const { propertyId } = await params;

  // Phase 7 전까지 가정값은 localStorage에서 관리
  // 초기값은 DEFAULT_ASSUMPTIONS (Step5 컴포넌트 내부에서 적용)
  return <Step5AssumptionsInput propertyId={propertyId} />;
}
