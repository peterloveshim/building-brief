"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { WizardLayout } from "./WizardLayout";
import { AssumptionTemplateSelector } from "./AssumptionTemplateSelector";
import { useWizardStore, useAssumptionTemplateStore } from "./store";
import { DEFAULT_ASSUMPTIONS } from "./schemas";
import type { Step5FormValues } from "./types";
import { runAnalysis } from "@/components/analysis/actions";

type Step5AssumptionsInputProps = {
  propertyId: string;
  initialData?: Step5FormValues;
};

type FieldRowProps = {
  label: string;
  legalDefault?: string;
  children: React.ReactNode;
};

function FieldRow({ label, legalDefault, children }: FieldRowProps) {
  return (
    <div className="flex items-center justify-between border-b border-(--color-border) py-3 last:border-b-0">
      <div>
        <span className="text-sm font-medium text-(--color-foreground)">
          {label}
        </span>
        {legalDefault && (
          <span className="ml-2 text-[10px] text-(--color-muted)">
            [법정: {legalDefault}]
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">{children}</div>
    </div>
  );
}

function PctInput({
  value,
  onChange,
  step = 0.1,
  min = 0,
  max = 100,
  label,
}: {
  value: number | undefined;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1">
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        value={value !== undefined ? (value * 100).toFixed(1) : ""}
        onChange={(e) => onChange(parseFloat(e.target.value) / 100 || 0)}
        className="w-20 border border-(--color-border) bg-white px-2 py-1 text-right text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
        aria-label={label}
      />
      <span className="text-sm text-(--color-muted)">%</span>
    </div>
  );
}

function KrwInput({
  value,
  onChange,
  label,
}: {
  value: number | undefined;
  onChange: (v: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center gap-1">
      <input
        type="number"
        step={1000000}
        min={0}
        value={value ?? 0}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-28 border border-(--color-border) bg-white px-2 py-1 text-right text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
        aria-label={label}
      />
      <span className="text-sm text-(--color-muted)">원/년</span>
    </div>
  );
}

export function Step5AssumptionsInput({
  propertyId,
  initialData,
}: Step5AssumptionsInputProps) {
  const router = useRouter();
  const { setStep5Data, setSaving, isSaving } = useWizardStore();
  const { saveTemplate } = useAssumptionTemplateStore();
  const [templateName, setTemplateName] = useState("");
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);

  // Step5는 모두 optional 필드 → useState로 관리
  const [values, setValues] = useState<Step5FormValues>(
    initialData ?? { ...DEFAULT_ASSUMPTIONS },
  );

  // 특정 필드 업데이트 헬퍼
  const setField = <K extends keyof Step5FormValues>(
    key: K,
    val: Step5FormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  useEffect(() => {
    if (initialData) setStep5Data(initialData);
  }, [initialData, setStep5Data]);

  // 분석 실행
  const handleRunAnalysis = async () => {
    setSaving(true);
    setRunError(null);
    try {
      setStep5Data(values);
      const result = await runAnalysis(propertyId);
      if ("error" in result) {
        setRunError(result.error);
        return;
      }
      router.push(`/properties/${propertyId}/result`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTemplate = () => {
    if (!templateName.trim()) return;
    saveTemplate(templateName.trim(), values);
    setTemplateName("");
    setShowSaveTemplate(false);
  };

  return (
    <WizardLayout
      currentStep={5}
      title="계산 가정값"
      description="미입력 시 법정 기본값이 자동으로 적용됩니다. 중개사의 분석 스타일에 맞게 조정하세요."
      onPrev={() => router.push(`/wizard/${propertyId}/step4`)}
      onSubmit={handleRunAnalysis}
      isNextLoading={isSaving}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* 툴바 */}
          <div className="flex flex-wrap items-center gap-3">
            <AssumptionTemplateSelector onApply={(data) => setValues(data)} />

            <button
              type="button"
              onClick={() => setValues({ ...DEFAULT_ASSUMPTIONS })}
              className="border border-(--color-border) bg-white px-3 py-1.5 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface)"
            >
              기본값으로 초기화
            </button>

            <button
              type="button"
              onClick={() => setShowSaveTemplate((v) => !v)}
              className="border border-(--color-border) bg-white px-3 py-1.5 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface)"
            >
              템플릿으로 저장
            </button>
          </div>

          {/* 템플릿 저장 입력 */}
          {showSaveTemplate && (
            <div className="flex items-center gap-2 border border-(--color-border) bg-white p-3">
              <input
                type="text"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="템플릿 이름 입력"
                className="flex-1 border border-(--color-border) px-2 py-1 text-sm focus:border-(--color-accent) focus:outline-none"
                onKeyDown={(e) => e.key === "Enter" && handleSaveTemplate()}
              />
              <button
                type="button"
                onClick={handleSaveTemplate}
                disabled={!templateName.trim()}
                className="bg-(--color-foreground) px-3 py-1 text-sm font-medium text-white disabled:opacity-40"
              >
                저장
              </button>
            </div>
          )}

          {runError && (
            <div className="border border-(--color-negative) bg-(--color-negative-bg) px-4 py-3 text-sm text-(--color-negative)">
              {runError}
            </div>
          )}

          {/* 운영 가정 */}
          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-muted)">
              운영 가정
            </h2>
            <FieldRow label="운영비율 (OPEX)" legalDefault="25%">
              <PctInput
                label="운영비율"
                value={values.opexRatio}
                onChange={(v) => setField("opexRatio", v)}
              />
            </FieldRow>
            <FieldRow label="시장 공실률 추가" legalDefault="0%">
              <PctInput
                label="공실률"
                value={values.vacancyRate}
                onChange={(v) => setField("vacancyRate", v)}
              />
            </FieldRow>
            <FieldRow label="보증금 전환율 (연)" legalDefault="5.5%">
              <PctInput
                label="보증금 전환율"
                value={values.depositConversionRate}
                onChange={(v) => setField("depositConversionRate", v)}
              />
            </FieldRow>
            <FieldRow label="연간 CapEx" legalDefault="0원">
              <KrwInput
                label="연간 자본적 지출"
                value={values.annualCapexAmount}
                onChange={(v) => setField("annualCapexAmount", v)}
              />
            </FieldRow>
          </section>

          {/* 취득·매각 비용 */}
          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-muted)">
              취득·매각 비용
            </h2>
            <FieldRow label="취득세 합산율" legalDefault="4.6%">
              <PctInput
                label="취득세율"
                value={values.acquisitionTaxRate}
                onChange={(v) => setField("acquisitionTaxRate", v)}
                step={0.01}
                max={10}
              />
            </FieldRow>
            <FieldRow label="매입 중개수수료율" legalDefault="0.9%">
              <PctInput
                label="매입 중개수수료율"
                value={values.brokerageFeeRate}
                onChange={(v) => setField("brokerageFeeRate", v)}
                step={0.01}
                max={2}
              />
            </FieldRow>
            <FieldRow label="매각 중개수수료율" legalDefault="0.9%">
              <PctInput
                label="매각 중개수수료율"
                value={values.saleBrokerageFeeRate}
                onChange={(v) => setField("saleBrokerageFeeRate", v)}
                step={0.01}
                max={2}
              />
            </FieldRow>
            <FieldRow label="대출 부대비용율" legalDefault="0%">
              <PctInput
                label="대출 부대비용율"
                value={values.loanSetupCostRate}
                onChange={(v) => setField("loanSetupCostRate", v)}
                step={0.01}
                max={5}
              />
            </FieldRow>
            <FieldRow label="중도상환수수료율" legalDefault="0%">
              <PctInput
                label="중도상환수수료율"
                value={values.prepaymentPenaltyRate}
                onChange={(v) => setField("prepaymentPenaltyRate", v)}
                step={0.01}
                max={5}
              />
            </FieldRow>
          </section>

          {/* 세금 가정 */}
          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-muted)">
              세금 가정
            </h2>
            <FieldRow label="소유자 유형">
              <div className="flex gap-3">
                {(["individual", "corporation"] as const).map((type) => (
                  <label
                    key={type}
                    className="flex cursor-pointer items-center gap-1.5 text-sm"
                  >
                    <input
                      type="radio"
                      checked={values.ownerType === type}
                      onChange={() => setField("ownerType", type)}
                      className="border-(--color-border)"
                    />
                    {type === "individual" ? "개인" : "법인"}
                  </label>
                ))}
              </div>
            </FieldRow>
            <FieldRow label="임대사업자 등록">
              <label className="flex cursor-pointer items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={values.isRegistered ?? false}
                  onChange={(e) => setField("isRegistered", e.target.checked)}
                  className="border-(--color-border)"
                />
                등록
              </label>
            </FieldRow>
            <FieldRow label="종부세 합산유형" legalDefault="별도합산(상업용)">
              <div className="flex gap-3">
                {(["separate", "comprehensive"] as const).map((type) => (
                  <label
                    key={type}
                    className="flex cursor-pointer items-center gap-1.5 text-sm"
                  >
                    <input
                      type="radio"
                      checked={values.aggregationType === type}
                      onChange={() => setField("aggregationType", type)}
                      className="border-(--color-border)"
                    />
                    {type === "separate" ? "별도합산" : "종합합산"}
                  </label>
                ))}
              </div>
            </FieldRow>
            <FieldRow label="상업용 임대 경비율" legalDefault="40%">
              <PctInput
                label="상업용 임대소득 경비율"
                value={values.commercialExpenseRatio}
                onChange={(v) => setField("commercialExpenseRatio", v)}
              />
            </FieldRow>
            <FieldRow label="임대외 타소득" legalDefault="0원">
              <KrwInput
                label="임대외 연간 소득"
                value={values.otherAnnualIncome}
                onChange={(v) => setField("otherAnnualIncome", v)}
              />
            </FieldRow>
          </section>

          {/* 수익률 판단 */}
          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-muted)">
              수익률 판단 기준
            </h2>
            <FieldRow label="NPV 할인율" legalDefault="6.5%">
              <PctInput
                label="NPV 할인율"
                value={values.discountRate}
                onChange={(v) => setField("discountRate", v)}
                step={0.1}
                max={50}
              />
            </FieldRow>
            <FieldRow label="요구수익률 (허들)">
              <PctInput
                label="요구수익률"
                value={values.hurdleRate}
                onChange={(v) =>
                  setField("hurdleRate", v === 0 ? undefined : v)
                }
                step={0.1}
                max={50}
              />
            </FieldRow>
          </section>
        </div>

        {/* 우측: 분석 실행 안내 */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 space-y-4">
            <div className="border border-(--color-border) bg-white p-4">
              <p className="mb-2 text-sm font-semibold text-(--color-foreground)">
                분석 준비 완료
              </p>
              <p className="text-xs text-(--color-muted) leading-relaxed">
                모든 단계 입력이 완료되었습니다. 아래 &ldquo;분석 실행&rdquo;
                버튼을 클릭하면 수익률 계산이 시작되고 결과 대시보드로
                이동합니다.
              </p>
            </div>
            <div className="border border-(--color-border) bg-(--color-surface) p-4">
              <p className="mb-2 text-xs font-medium text-(--color-foreground)">
                계산 포함 항목
              </p>
              <ul className="space-y-1 text-xs text-(--color-muted)">
                <li>• Cap Rate / NOI</li>
                <li>• Cash-on-Cash 수익률</li>
                <li>• IRR (내부수익률)</li>
                <li>• NPV (순현재가치)</li>
                <li>• DSCR (부채상환능력)</li>
                <li>• 연도별 현금흐름</li>
                <li>• 재산세·임대소득세·양도소득세</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </WizardLayout>
  );
}
