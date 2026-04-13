import type { WizardStep } from "./types";

type StepInfo = {
  label: string;
  sublabel: string;
};

const STEPS: StepInfo[] = [
  { label: "0", sublabel: "소유자 유형" },
  { label: "1", sublabel: "매물 정보" },
  { label: "2", sublabel: "임대 현황" },
  { label: "3", sublabel: "금융 조건" },
  { label: "4", sublabel: "매각 가정" },
  { label: "5", sublabel: "계산 가정" },
];

type StepIndicatorProps = {
  currentStep: WizardStep;
};

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, index) => {
        const stepNumber = index as WizardStep;
        const isCompleted = stepNumber < currentStep;
        const isActive = stepNumber === currentStep;
        const isLast = index === STEPS.length - 1;

        return (
          <div key={stepNumber} className="flex items-center">
            {/* 단계 노드 */}
            <div className="flex flex-col items-center gap-1">
              <div
                className={[
                  "flex h-8 w-8 items-center justify-center text-xs font-semibold border",
                  isCompleted
                    ? "bg-(--color-foreground) border-(--color-foreground) text-white"
                    : isActive
                      ? "bg-(--color-accent) border-(--color-accent) text-white"
                      : "bg-white border-(--color-border) text-(--color-muted)",
                ].join(" ")}
              >
                {isCompleted ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  step.label
                )}
              </div>
              <span
                className={[
                  "hidden md:block text-[10px] font-medium uppercase tracking-wide",
                  isActive
                    ? "text-(--color-foreground)"
                    : "text-(--color-muted)",
                ].join(" ")}
              >
                {step.sublabel}
              </span>
            </div>

            {/* 연결선 */}
            {!isLast && (
              <div
                className={[
                  "h-px w-8 md:w-16 lg:w-24 mb-4",
                  isCompleted
                    ? "bg-(--color-foreground)"
                    : "bg-(--color-border)",
                ].join(" ")}
                aria-hidden="true"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
