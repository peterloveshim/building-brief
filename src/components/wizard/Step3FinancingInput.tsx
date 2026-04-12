"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useCallback } from "react";
import { WizardLayout } from "./WizardLayout";
import { useWizardStore } from "./store";
import { Step3Schema } from "./schemas";
import type { Step3FormValues } from "./types";
import { saveFinancingCondition } from "@/components/property/actions";
import {
  calculateLoanSchedule,
  calculateAnnualDebtService,
} from "@/lib/calculations/loan";
import { calculateNOI } from "@/lib/calculations/noi";
import { calculateDSCR } from "@/lib/calculations/dscr";

type Step3FinancingInputProps = {
  propertyId: string;
  initialData?: Step3FormValues;
};

const REPAYMENT_LABELS: Record<string, string> = {
  equal_payment: "원리금균등",
  equal_principal: "원금균등",
  bullet: "만기일시",
};

function formatKrw(won: number): string {
  if (won >= 100_000_000) return `${(won / 100_000_000).toFixed(1)}억원`;
  if (won >= 10_000) return `${Math.floor(won / 10_000).toLocaleString()}만원`;
  return `${won.toLocaleString()}원`;
}

function pct(decimal: number): string {
  return `${(decimal * 100).toFixed(1)}%`;
}

export function Step3FinancingInput({
  propertyId,
  initialData,
}: Step3FinancingInputProps) {
  const router = useRouter();
  const { setStep3Data, setSaving, isSaving, step1Data, step2Data } =
    useWizardStore();

  const purchasePrice = step1Data?.purchase_price ?? 0;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
  } = useForm<Step3FormValues>({
    resolver: zodResolver(Step3Schema),
    defaultValues: initialData ?? {
      equity: purchasePrice,
      loan_amount: 0,
      interest_rate: 0.045,
      loan_term_months: 240,
      grace_period_months: 0,
      repayment_method: "equal_payment",
    },
    mode: "onChange",
  });

  const equity = watch("equity");
  const loanAmount = watch("loan_amount");
  const interestRate = watch("interest_rate");
  const termMonths = watch("loan_term_months");
  const gracePeriod = watch("grace_period_months");
  const repaymentMethod = watch("repayment_method");

  // 자기자본 변경 → 대출금액 자동 계산
  const handleEquityChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseFloat(e.target.value) || 0;
      setValue("equity", val, { shouldValidate: true });
      if (purchasePrice > 0) {
        setValue("loan_amount", Math.max(0, purchasePrice - val), {
          shouldValidate: true,
        });
      }
    },
    [setValue, purchasePrice],
  );

  // 대출금액 변경 → 자기자본 자동 계산
  const handleLoanChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseFloat(e.target.value) || 0;
      setValue("loan_amount", val, { shouldValidate: true });
      if (purchasePrice > 0) {
        setValue("equity", Math.max(0, purchasePrice - val), {
          shouldValidate: true,
        });
      }
    },
    [setValue, purchasePrice],
  );

  // LTV 변경 → 대출금액, 자기자본 자동 계산
  const handleLtvChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const ltv = parseFloat(e.target.value) || 0;
      if (purchasePrice > 0) {
        const loan = Math.round((purchasePrice * ltv) / 100);
        setValue("loan_amount", loan, { shouldValidate: true });
        setValue("equity", Math.max(0, purchasePrice - loan), {
          shouldValidate: true,
        });
      }
    },
    [setValue, purchasePrice],
  );

  // DSCR 실시간 계산
  let dscr: number | null = null;
  let annualDebtService = 0;
  if (loanAmount > 0 && interestRate > 0 && termMonths > 0) {
    try {
      const schedule = calculateLoanSchedule(
        loanAmount,
        interestRate,
        termMonths,
        gracePeriod ?? 0,
        repaymentMethod,
      );
      annualDebtService = calculateAnnualDebtService(schedule);
    } catch {
      annualDebtService = 0;
    }
  }

  if (step2Data?.units && step2Data.units.length > 0 && annualDebtService > 0) {
    // step2Data를 LeaseUnit 형태로 변환 (id, property_id 없어도 NOI 계산 가능)
    const leaseUnitsForNoi = step2Data.units.map((u, i) => ({
      id: String(i),
      property_id: propertyId,
      ...u,
    }));
    const noiResult = calculateNOI(leaseUnitsForNoi, 0, 0.25);
    dscr = calculateDSCR(noiResult.noi, annualDebtService);
  }

  const ltv = purchasePrice > 0 ? (loanAmount / purchasePrice) * 100 : 0;

  useEffect(() => {
    if (initialData) setStep3Data(initialData);
  }, [initialData, setStep3Data]);

  const onSubmit = async (data: Step3FormValues) => {
    setSaving(true);
    try {
      const result = await saveFinancingCondition(propertyId, data);
      if ("error" in result) {
        alert(result.error);
        return;
      }
      setStep3Data(data);
      router.push(`/wizard/${propertyId}/step4`);
    } finally {
      setSaving(false);
    }
  };

  const dscrVariant =
    dscr === null
      ? "neutral"
      : dscr < 1.0
        ? "negative"
        : dscr < 1.2
          ? "warning"
          : "positive";

  return (
    <WizardLayout
      currentStep={3}
      title="금융 조건 입력"
      description="대출 조건을 입력하세요. 대출 없이 전액 자기자본으로 매수하는 경우 대출금액을 0으로 입력하세요."
      onPrev={() => router.push(`/wizard/${propertyId}/step2`)}
      onNext={handleSubmit(onSubmit)}
      isNextLoading={isSaving}
      isNextDisabled={!isValid}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-(--color-foreground)">
              자금 구성
            </h2>

            {/* 매수가 표시 (읽기 전용) */}
            {purchasePrice > 0 && (
              <div className="mb-4 border-b border-(--color-border) pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-(--color-muted)">매수가</span>
                  <span className="text-sm font-semibold tabular-nums text-(--color-foreground)">
                    {formatKrw(purchasePrice)}
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {/* 자기자본 */}
              <div>
                <label
                  htmlFor="equity"
                  className="mb-1 block text-sm font-medium text-(--color-foreground)"
                >
                  자기자본 (원)
                </label>
                <input
                  id="equity"
                  type="number"
                  step="10000000"
                  value={equity}
                  onChange={handleEquityChange}
                  className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                />
                {errors.equity && (
                  <p className="mt-1 text-xs text-(--color-negative)">
                    {errors.equity.message}
                  </p>
                )}
                {equity > 0 && (
                  <p className="mt-1 text-xs text-(--color-muted)">
                    {formatKrw(equity)}
                  </p>
                )}
              </div>

              {/* 대출금액 + LTV */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="loan_amount"
                    className="mb-1 block text-sm font-medium text-(--color-foreground)"
                  >
                    대출금액 (원)
                  </label>
                  <input
                    id="loan_amount"
                    type="number"
                    step="10000000"
                    value={loanAmount}
                    onChange={handleLoanChange}
                    className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                  />
                  {loanAmount > 0 && (
                    <p className="mt-1 text-xs text-(--color-muted)">
                      {formatKrw(loanAmount)}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="ltv"
                    className="mb-1 block text-sm font-medium text-(--color-foreground)"
                  >
                    LTV (%)
                  </label>
                  <input
                    id="ltv"
                    type="number"
                    step="0.1"
                    min={0}
                    max={100}
                    value={ltv.toFixed(1)}
                    onChange={handleLtvChange}
                    className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 대출 조건 (대출금 > 0인 경우만 표시) */}
          {loanAmount > 0 && (
            <section className="border border-(--color-border) bg-white p-6">
              <h2 className="mb-4 text-base font-semibold text-(--color-foreground)">
                대출 조건
              </h2>
              <div className="space-y-4">
                {/* 금리 */}
                <div>
                  <label
                    htmlFor="interest_rate"
                    className="mb-1 block text-sm font-medium text-(--color-foreground)"
                  >
                    연이율 (소수, 예: 0.045 = 4.5%)
                  </label>
                  <input
                    id="interest_rate"
                    type="number"
                    step="0.001"
                    min={0}
                    max={1}
                    {...register("interest_rate", { valueAsNumber: true })}
                    className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                  />
                  {interestRate > 0 && (
                    <p className="mt-1 text-xs text-(--color-muted)">
                      {pct(interestRate)}
                    </p>
                  )}
                  {errors.interest_rate && (
                    <p className="mt-1 text-xs text-(--color-negative)">
                      {errors.interest_rate.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* 대출만기 */}
                  <div>
                    <label
                      htmlFor="loan_term_months"
                      className="mb-1 block text-sm font-medium text-(--color-foreground)"
                    >
                      대출만기 (개월)
                    </label>
                    <input
                      id="loan_term_months"
                      type="number"
                      step="12"
                      {...register("loan_term_months", { valueAsNumber: true })}
                      className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                    />
                    {termMonths > 0 && (
                      <p className="mt-1 text-xs text-(--color-muted)">
                        {Math.floor(termMonths / 12)}년 {termMonths % 12}개월
                      </p>
                    )}
                  </div>

                  {/* 거치기간 */}
                  <div>
                    <label
                      htmlFor="grace_period_months"
                      className="mb-1 block text-sm font-medium text-(--color-foreground)"
                    >
                      거치기간 (개월)
                    </label>
                    <input
                      id="grace_period_months"
                      type="number"
                      step="12"
                      {...register("grace_period_months", {
                        valueAsNumber: true,
                      })}
                      className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                    />
                  </div>
                </div>

                {/* 상환방식 */}
                <div>
                  <p className="mb-2 text-sm font-medium text-(--color-foreground)">
                    상환방식
                  </p>
                  <div className="flex gap-4">
                    {(
                      ["equal_payment", "equal_principal", "bullet"] as const
                    ).map((method) => (
                      <label
                        key={method}
                        className="flex cursor-pointer items-center gap-2"
                      >
                        <input
                          type="radio"
                          value={method}
                          {...register("repayment_method")}
                          className="border-(--color-border)"
                        />
                        <span className="text-sm">
                          {REPAYMENT_LABELS[method]}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* 우측: DSCR 요약 */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 space-y-4">
            {/* DSCR 카드 */}
            <div className="border border-(--color-border) bg-white p-4">
              <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-(--color-muted)">
                DSCR (부채상환능력지수)
              </p>
              {dscr !== null ? (
                <>
                  <p
                    className={`text-3xl font-bold tabular-nums ${
                      dscrVariant === "positive"
                        ? "text-(--color-positive)"
                        : dscrVariant === "warning"
                          ? "text-(--color-warning)"
                          : "text-(--color-negative)"
                    }`}
                  >
                    {dscr.toFixed(2)}
                  </p>
                  <div className="mt-2">
                    {dscrVariant === "positive" && (
                      <span className="bg-(--color-positive-bg) px-2 py-0.5 text-[10px] font-semibold text-(--color-positive)">
                        양호 (1.2 이상)
                      </span>
                    )}
                    {dscrVariant === "warning" && (
                      <span className="bg-(--color-warning-bg) px-2 py-0.5 text-[10px] font-semibold text-(--color-warning)">
                        주의 (1.0~1.2)
                      </span>
                    )}
                    {dscrVariant === "negative" && (
                      <span className="bg-(--color-negative-bg) px-2 py-0.5 text-[10px] font-semibold text-(--color-negative)">
                        위험 (1.0 미만)
                      </span>
                    )}
                  </div>
                  {annualDebtService > 0 && (
                    <p className="mt-3 text-xs text-(--color-muted)">
                      연간 원리금: {formatKrw(annualDebtService)}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-2xl font-bold text-(--color-muted)">
                  {loanAmount === 0 ? "N/A (무대출)" : "—"}
                </p>
              )}
            </div>

            {/* 안내 */}
            <div className="border border-(--color-border) bg-(--color-surface) p-4">
              <p className="text-xs font-medium text-(--color-foreground)">
                DSCR 기준
              </p>
              <ul className="mt-2 space-y-1 text-xs text-(--color-muted)">
                <li>
                  <span className="text-(--color-positive)">1.2 이상</span> —
                  안정적
                </li>
                <li>
                  <span className="text-(--color-warning)">1.0 ~ 1.2</span> —
                  주의
                </li>
                <li>
                  <span className="text-(--color-negative)">1.0 미만</span> —
                  NOI로 원리금 미충당
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </WizardLayout>
  );
}
