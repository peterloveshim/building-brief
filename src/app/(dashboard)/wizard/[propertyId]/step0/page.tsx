"use client";

import { useRouter } from "next/navigation";
import { use } from "react";
import { Step0EntityTypeInput } from "@/components/wizard/Step0EntityTypeInput";
import { useWizardStore } from "@/components/wizard/store";
import { updateProperty } from "@/components/property/actions";
import type { Step0FormValues } from "@/components/wizard/types";

type Props = {
  params: Promise<{ propertyId: string }>;
};

// 기존 분석 재진입 Step 0 — owner_type DB 업데이트 후 step1으로 이동
export default function Step0Page({ params }: Props) {
  const { propertyId } = use(params);
  const router = useRouter();
  const { step0Data, setStep0Data, setStep } = useWizardStore();

  const handleNext = async (data: Step0FormValues) => {
    setStep0Data(data);
    setStep(1);
    // DB에 owner_type 업데이트
    await updateProperty(propertyId, { owner_type: data.owner_type });
    router.push(`/wizard/${propertyId}/step1`);
  };

  return <Step0EntityTypeInput initialData={step0Data} onNext={handleNext} />;
}
