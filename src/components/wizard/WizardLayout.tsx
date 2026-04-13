"use client";

import { StepIndicator } from "./StepIndicator";
import type { WizardStep } from "./types";

type WizardLayoutProps = {
  currentStep: WizardStep;
  title: string;
  description?: string;
  children: React.ReactNode;
  // 이전/다음 버튼 제어
  onPrev?: () => void;
  onNext?: () => void;
  onSubmit?: () => void; // Step5 "분석 실행" 버튼
  isNextLoading?: boolean;
  isNextDisabled?: boolean;
  nextLabel?: string;
  hidePrev?: boolean;
};

export function WizardLayout({
  currentStep,
  title,
  description,
  children,
  onPrev,
  onNext,
  onSubmit,
  isNextLoading = false,
  isNextDisabled = false,
  nextLabel,
  hidePrev = false,
}: WizardLayoutProps) {
  const isLastStep = currentStep === 5;
  const isFirstStep = currentStep === 0;
  const defaultNextLabel = isLastStep ? "분석 실행" : "다음";
  const displayNextLabel = nextLabel ?? defaultNextLabel;

  const handleNext = () => {
    if (isLastStep && onSubmit) {
      onSubmit();
    } else if (onNext) {
      onNext();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-(--color-background)">
      {/* 헤더 */}
      <div className="border-b border-(--color-border) bg-white">
        <div className="mx-auto max-w-screen-xl px-4 py-4 md:px-6">
          {/* 단계 표시 */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-(--color-muted)">
                새 분석
              </span>
              <span className="text-(--color-muted-light)" aria-hidden="true">
                /
              </span>
              <span className="text-xs font-medium text-(--color-foreground)">
                {title}
              </span>
            </div>
            <span className="text-xs tabular-nums text-(--color-muted)">
              {currentStep} / 5
            </span>
            {isFirstStep && <span className="hidden" aria-hidden="true" />}
          </div>

          <StepIndicator currentStep={currentStep} />
        </div>
      </div>

      {/* 본문 */}
      <div className="flex-1 mx-auto w-full max-w-screen-xl px-4 py-6 md:px-6">
        {/* 단계 타이틀 */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-(--color-foreground)">
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-(--color-muted)">{description}</p>
          )}
        </div>

        {/* 폼 내용 */}
        {children}
      </div>

      {/* 하단 내비게이션 바 */}
      <div className="sticky bottom-0 border-t border-(--color-border) bg-white">
        <div className="mx-auto max-w-screen-xl px-4 py-4 md:px-6">
          <div className="flex items-center justify-between">
            {/* 이전 버튼 */}
            {!hidePrev && onPrev ? (
              <button
                type="button"
                onClick={onPrev}
                className="border border-(--color-border) bg-white px-6 py-2 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface) disabled:cursor-not-allowed disabled:opacity-40"
              >
                이전
              </button>
            ) : (
              <div />
            )}

            {/* 다음 / 분석 실행 버튼 */}
            <button
              type="button"
              onClick={handleNext}
              disabled={isNextDisabled || isNextLoading}
              className={[
                "px-6 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40",
                isLastStep
                  ? "bg-(--color-accent) text-white hover:bg-(--color-accent)/90"
                  : "bg-(--color-foreground) text-white hover:bg-(--color-foreground)/90",
              ].join(" ")}
            >
              {isNextLoading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  처리 중...
                </span>
              ) : (
                displayNextLabel
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
