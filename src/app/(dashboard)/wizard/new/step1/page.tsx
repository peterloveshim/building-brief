import { Step1PropertyInput } from "@/components/wizard/Step1PropertyInput";

// 신규 위저드 Step 1 — propertyId 없이 렌더링
// 폼 제출 시 createProperty()로 DB 레코드를 생성하고 step2로 이동
export default function NewWizardStep1Page() {
  return <Step1PropertyInput />;
}
