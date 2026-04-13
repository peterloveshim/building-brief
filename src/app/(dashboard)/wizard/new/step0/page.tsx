"use client";

import { useRouter } from "next/navigation";
import { Step0EntityTypeInput } from "@/components/wizard/Step0EntityTypeInput";
import { useWizardStore } from "@/components/wizard/store";
import type { Step0FormValues } from "@/components/wizard/types";

// 신규 위저드 Step 0 — propertyId 없이 소유자 유형 선택
// 선택 후 store에 저장하고 step1으로 이동
export default function NewWizardStep0Page() {
  const router = useRouter();
  const { step0Data, setStep0Data, setStep } = useWizardStore();

  const handleNext = (data: Step0FormValues) => {
    setStep0Data(data);
    setStep(1);
    router.push("/wizard/new/step1");
  };

  return <Step0EntityTypeInput initialData={step0Data} onNext={handleNext} />;
}
