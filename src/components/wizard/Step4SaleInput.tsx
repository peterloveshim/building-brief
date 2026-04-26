"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PriceInput } from "@/components/ui/price-input";
import { WizardLayout } from "./WizardLayout";
import { useWizardStore } from "./store";
import { Step4Schema } from "./schemas";
import type { Step4FormValues } from "./types";
import { saveSaleAssumption } from "@/components/property/actions";

type Step4SaleInputProps = {
  propertyId: string;
  initialData?: Step4FormValues;
};

function formatKrw(won: number): string {
  if (won >= 100_000_000) return `${(won / 100_000_000).toFixed(1)}억원`;
  if (won >= 10_000) return `${Math.floor(won / 10_000).toLocaleString()}만원`;
  return `${won.toLocaleString()}원`;
}

// 예상 매각가 클라이언트 계산 (calculateSalePrice 로직 인라인)
function estimateSalePrice(
  purchasePrice: number,
  data: Step4FormValues,
  finalYearNOI?: number,
): number | null {
  if (!purchasePrice) return null;
  switch (data.sale_price_method) {
    case "annual_growth_rate":
      if (data.annual_growth_rate === undefined) return null;
      return Math.round(
        purchasePrice *
          Math.pow(1 + data.annual_growth_rate, data.holding_period_years),
      );
    case "exit_cap_rate":
      if (!data.exit_cap_rate || !finalYearNOI) return null;
      return Math.round(finalYearNOI / data.exit_cap_rate);
    case "manual":
      return data.manual_sale_price ?? null;
    default:
      return null;
  }
}

const METHOD_LABELS: Record<string, string> = {
  annual_growth_rate: "연평균 상승률",
  exit_cap_rate: "Exit Cap Rate",
  manual: "직접 입력",
};

export function Step4SaleInput({
  propertyId,
  initialData,
}: Step4SaleInputProps) {
  const router = useRouter();
  const { setStep4Data, setSaving, isSaving, step1Data } = useWizardStore();

  const purchasePrice = step1Data?.purchase_price ?? 0;

  const {
    register,
    handleSubmit,
    watch,
    control,
    formState: { errors, isValid },
  } = useForm<Step4FormValues>({
    resolver: zodResolver(Step4Schema),
    defaultValues: initialData ?? {
      holding_period_years: 5,
      sale_price_method: "annual_growth_rate",
      annual_growth_rate: 0.03,
    },
    mode: "onChange",
  });

  const salePriceMethod = watch("sale_price_method");
  const holdingYears = watch("holding_period_years");
  const formValues = watch();

  // 예상 매각가 (exit_cap_rate는 NOI 없으므로 approximate)
  const estimatedPrice = estimateSalePrice(purchasePrice, formValues);
  const priceDelta =
    estimatedPrice !== null && purchasePrice > 0
      ? ((estimatedPrice - purchasePrice) / purchasePrice) * 100
      : null;

  useEffect(() => {
    if (initialData) setStep4Data(initialData);
  }, [initialData, setStep4Data]);

  const onSubmit = async (data: Step4FormValues) => {
    setSaving(true);
    try {
      const payload = {
        holding_period_years: data.holding_period_years,
        sale_price_method: data.sale_price_method,
        annual_growth_rate: data.annual_growth_rate ?? 0,
        exit_cap_rate: data.exit_cap_rate ?? 0,
        manual_sale_price: data.manual_sale_price ?? 0,
      };
      const result = await saveSaleAssumption(propertyId, payload);
      if ("error" in result) {
        alert(result.error);
        return;
      }
      setStep4Data(data);
      router.push(`/wizard/${propertyId}/step5`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <WizardLayout
      currentStep={4}
      title="매각 가정 입력"
      description="보유기간과 매각가 가정 방식을 선택하세요."
      onPrev={() => router.push(`/wizard/${propertyId}/step3`)}
      onNext={handleSubmit(onSubmit)}
      isNextLoading={isSaving}
      isNextDisabled={!isValid}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-(--color-foreground)">
              보유기간
            </h2>

            <div>
              <label
                htmlFor="holding_period"
                className="mb-2 block text-sm font-medium text-(--color-foreground)"
              >
                보유기간 :{" "}
                <span className="font-bold tabular-nums text-(--color-accent)">
                  {holdingYears}년
                </span>
              </label>
              <input
                id="holding_period"
                type="range"
                min={1}
                max={30}
                step={1}
                {...register("holding_period_years", { valueAsNumber: true })}
                className="w-full accent-(--color-accent)"
                aria-label="보유기간 슬라이더"
              />
              <div className="mt-1 flex justify-between text-xs text-(--color-muted)">
                <span>1년</span>
                <span>30년</span>
              </div>
              {errors.holding_period_years && (
                <p className="mt-1 text-xs text-(--color-negative)">
                  {errors.holding_period_years.message}
                </p>
              )}
            </div>
          </section>

          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-(--color-foreground)">
              매각가 가정 방식
            </h2>

            {/* 방식 선택 */}
            <div className="mb-4 flex flex-wrap gap-3">
              {(["annual_growth_rate", "exit_cap_rate", "manual"] as const).map(
                (method) => (
                  <label
                    key={method}
                    className={[
                      "flex cursor-pointer items-center gap-2 border px-4 py-2 text-sm font-medium",
                      salePriceMethod === method
                        ? "border-(--color-foreground) bg-(--color-foreground) text-white"
                        : "border-(--color-border) bg-white text-(--color-foreground) hover:bg-(--color-surface)",
                    ].join(" ")}
                  >
                    <input
                      type="radio"
                      value={method}
                      {...register("sale_price_method")}
                      className="sr-only"
                    />
                    {METHOD_LABELS[method]}
                  </label>
                ),
              )}
            </div>

            {/* 방식별 입력 */}
            {salePriceMethod === "annual_growth_rate" && (
              <div>
                <label
                  htmlFor="annual_growth_rate"
                  className="mb-1 block text-sm font-medium text-(--color-foreground)"
                >
                  연평균 상승률 (소수, 예: 0.03 = 3%/년)
                </label>
                <input
                  id="annual_growth_rate"
                  type="number"
                  step="0.005"
                  min={0}
                  max={1}
                  {...register("annual_growth_rate", { valueAsNumber: true })}
                  className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                />
                {errors.annual_growth_rate && (
                  <p className="mt-1 text-xs text-(--color-negative)">
                    {errors.annual_growth_rate.message}
                  </p>
                )}
              </div>
            )}

            {salePriceMethod === "exit_cap_rate" && (
              <div>
                <label
                  htmlFor="exit_cap_rate"
                  className="mb-1 block text-sm font-medium text-(--color-foreground)"
                >
                  Exit Cap Rate (소수, 예: 0.045 = 4.5%)
                </label>
                <input
                  id="exit_cap_rate"
                  type="number"
                  step="0.001"
                  min={0}
                  max={0.3}
                  {...register("exit_cap_rate", { valueAsNumber: true })}
                  className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                />
                <p className="mt-1 text-xs text-(--color-muted)">
                  최종 연도 NOI ÷ Exit Cap Rate로 매각가 산정 (최종 NOI는 분석
                  실행 시 계산됩니다)
                </p>
                {errors.exit_cap_rate && (
                  <p className="mt-1 text-xs text-(--color-negative)">
                    {errors.exit_cap_rate.message}
                  </p>
                )}
              </div>
            )}

            {salePriceMethod === "manual" && (
              <div>
                <label
                  htmlFor="manual_sale_price"
                  className="mb-1 block text-sm font-medium text-(--color-foreground)"
                >
                  예상 매각가 (만원)
                </label>
                <Controller
                  name="manual_sale_price"
                  control={control}
                  render={({ field }) => (
                    <PriceInput
                      id="manual_sale_price"
                      value={field.value ?? 0}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      manwon
                      className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                      placeholder="예: 500,000"
                    />
                  )}
                />
                {errors.manual_sale_price && (
                  <p className="mt-1 text-xs text-(--color-negative)">
                    {errors.manual_sale_price.message}
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        {/* 우측: 예상 매각가 미리보기 */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 border border-(--color-border) bg-white p-4">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-(--color-muted)">
              예상 매각가 미리보기
            </p>

            {salePriceMethod === "exit_cap_rate" ? (
              <p className="text-sm text-(--color-muted)">
                분석 실행 시 최종 연도 NOI를 기반으로 계산됩니다.
              </p>
            ) : estimatedPrice !== null ? (
              <>
                <p className="text-3xl font-bold tabular-nums text-(--color-foreground)">
                  {formatKrw(estimatedPrice)}
                </p>
                {priceDelta !== null && (
                  <div className="mt-2 flex items-center gap-1">
                    {priceDelta >= 0 ? (
                      <span className="flex items-center gap-1 text-sm font-medium tabular-nums text-(--color-positive)">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3 w-3"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        +{priceDelta.toFixed(1)}%
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-sm font-medium tabular-nums text-(--color-negative)">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3 w-3"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path
                            fillRule="evenodd"
                            d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                        {priceDelta.toFixed(1)}%
                      </span>
                    )}
                    <span className="text-xs text-(--color-muted)">
                      vs 매수가
                    </span>
                  </div>
                )}
                <p className="mt-3 text-xs text-(--color-muted)">
                  {holdingYears}년 후 기준
                </p>
              </>
            ) : (
              <p className="text-sm text-(--color-muted)">
                값을 입력하면 미리보기가 표시됩니다.
              </p>
            )}

            {purchasePrice > 0 && (
              <div className="mt-4 border-t border-(--color-border) pt-4">
                <div className="flex justify-between text-xs">
                  <span className="text-(--color-muted)">매수가</span>
                  <span className="tabular-nums text-(--color-foreground)">
                    {formatKrw(purchasePrice)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </WizardLayout>
  );
}
