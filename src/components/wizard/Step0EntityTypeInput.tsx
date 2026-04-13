"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { WizardLayout } from "./WizardLayout";
import { Step0Schema } from "./schemas";
import type { Step0FormValues } from "./types";

type Step0EntityTypeInputProps = {
  initialData?: Step0FormValues | null;
  onNext: (data: Step0FormValues) => void;
};

// ── 소유자 유형 카드 정보 ──────────────────────────────────
const ENTITY_OPTIONS: {
  value: "individual" | "corporation";
  label: string;
  description: string;
  taxSummary: { item: string; value: string }[];
}[] = [
  {
    value: "individual",
    label: "개인",
    description: "개인 명의로 취득·보유·매각하는 경우",
    taxSummary: [
      { item: "취득세", value: "4.6%" },
      { item: "임대소득", value: "개인 종합과세" },
      { item: "양도차익", value: "양도소득세 (최대 45%)" },
      { item: "장기보유공제", value: "연 2%, 최대 30%" },
    ],
  },
  {
    value: "corporation",
    label: "법인",
    description: "법인 명의로 취득·보유·매각하는 경우",
    taxSummary: [
      { item: "취득세", value: "4.6% (임대 목적)" },
      { item: "임대소득", value: "법인세 과세" },
      { item: "양도차익", value: "법인세 (10~25%)" },
      { item: "장기보유공제", value: "없음" },
    ],
  },
];

export function Step0EntityTypeInput({
  initialData,
  onNext,
}: Step0EntityTypeInputProps) {
  const { watch, setValue, handleSubmit } = useForm<Step0FormValues>({
    resolver: zodResolver(Step0Schema),
    defaultValues: {
      owner_type: initialData?.owner_type ?? "individual",
    },
  });

  const selectedType = watch("owner_type");

  const onSubmit = handleSubmit((data) => {
    onNext(data);
  });

  return (
    <WizardLayout
      currentStep={0}
      title="소유자 유형 선택"
      description="분석할 부동산의 소유 형태를 선택하세요. 법인/개인에 따라 취득세, 임대소득세, 양도세 계산 방식이 달라집니다."
      onNext={onSubmit}
      hidePrev
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
        {ENTITY_OPTIONS.map((option) => {
          const isSelected = selectedType === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setValue("owner_type", option.value)}
              className={[
                "flex flex-col gap-4 border p-6 text-left transition-colors",
                isSelected
                  ? "border-(--color-accent) bg-(--color-accent)/5"
                  : "border-(--color-border) bg-white hover:bg-(--color-surface)",
              ].join(" ")}
              aria-pressed={isSelected}
            >
              {/* 헤더 */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-bold text-(--color-foreground)">
                    {option.label}
                  </p>
                  <p className="mt-0.5 text-sm text-(--color-muted)">
                    {option.description}
                  </p>
                </div>
                {/* 선택 인디케이터 */}
                <div
                  className={[
                    "mt-1 h-5 w-5 shrink-0 border-2 flex items-center justify-center",
                    isSelected
                      ? "border-(--color-accent) bg-(--color-accent)"
                      : "border-(--color-border) bg-white",
                  ].join(" ")}
                  aria-hidden="true"
                >
                  {isSelected && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 text-white"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
              </div>

              {/* 세금 요약 */}
              <div className="border-t border-(--color-border) pt-4 space-y-2">
                {option.taxSummary.map(({ item, value }) => (
                  <div key={item} className="flex items-center justify-between">
                    <span className="text-xs text-(--color-muted)">{item}</span>
                    <span className="text-xs font-medium tabular-nums text-(--color-foreground)">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* 안내 문구 */}
      <p className="mt-4 text-xs text-(--color-muted) max-w-2xl">
        * 법인 임대 목적 취득 시 과밀억제권역 중과세 제외 적용 (기본값). 취득세
        중과 여부는 Step 5 세금 가정에서 변경할 수 있습니다.
      </p>
    </WizardLayout>
  );
}
