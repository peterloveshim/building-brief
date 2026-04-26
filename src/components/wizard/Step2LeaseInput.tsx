"use client";

import { useFieldArray, useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PriceInput } from "@/components/ui/price-input";
import { WizardLayout } from "./WizardLayout";
import { LeaseReferencePanel } from "./LeaseReferencePanel";
import { useWizardStore } from "./store";
import { Step2Schema } from "./schemas";
import type { Step2FormValues, LeaseUnitFormValues } from "./types";
import { saveLeaseUnits } from "@/components/property/actions";

type Step2LeaseInputProps = {
  propertyId: string;
  initialData?: Step2FormValues;
  /** 지상 층수 (예: 5 → 1~5층 선택 가능) */
  aboveGroundFloors?: number;
  /** 지하 층수 (예: 2 → 지하 1층(-1), 지하 2층(-2) 선택 가능) */
  undergroundFloors?: number;
};

const DEFAULT_UNIT: LeaseUnitFormValues = {
  floor: 1,
  unit_number: "",
  area: 0,
  monthly_rent: 0,
  deposit: 0,
  is_vacant: false,
};

function formatKrw(won: number): string {
  const man = Math.round(won / 10_000);
  if (man >= 10_000) return `${(man / 10_000).toFixed(1)}억원`;
  return `${man.toLocaleString()}만원`;
}

/** 층 옵션 생성: 지하 → 지상 순서 */
function buildFloorOptions(
  aboveGround: number,
  underground: number,
): { value: number; label: string }[] {
  const options: { value: number; label: string }[] = [];

  // 지하층: -1, -2, ... (내림차순으로 표시)
  for (let f = -1; f >= -underground; f--) {
    options.push({ value: f, label: `지하 ${Math.abs(f)}층` });
  }

  // 지상층: 1, 2, ...
  for (let f = 1; f <= aboveGround; f++) {
    options.push({ value: f, label: `${f}층` });
  }

  return options;
}

export function Step2LeaseInput({
  propertyId,
  initialData,
  aboveGroundFloors = 0,
  undergroundFloors = 0,
}: Step2LeaseInputProps) {
  const router = useRouter();
  const { setStep2Data, setSaving, isSaving, nearbyTransactions } =
    useWizardStore();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isValid },
  } = useForm<Step2FormValues>({
    resolver: zodResolver(Step2Schema),
    defaultValues: initialData ?? { units: [{ ...DEFAULT_UNIT }] },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({ control, name: "units" });
  const units = watch("units");

  // 셀렉트 옵션 생성
  const floorOptions = buildFloorOptions(aboveGroundFloors, undergroundFloors);
  const hasFloorData = floorOptions.length > 0;

  // 합산 계산
  const summary = units.reduce(
    (acc, u) => ({
      totalArea: acc.totalArea + (u.area ?? 0),
      totalMonthlyRent:
        acc.totalMonthlyRent + (u.is_vacant ? 0 : (u.monthly_rent ?? 0)),
      totalDeposit: acc.totalDeposit + (u.is_vacant ? 0 : (u.deposit ?? 0)),
      occupiedCount: acc.occupiedCount + (u.is_vacant ? 0 : 1),
    }),
    { totalArea: 0, totalMonthlyRent: 0, totalDeposit: 0, occupiedCount: 0 },
  );

  useEffect(() => {
    if (initialData) setStep2Data(initialData);
  }, [initialData, setStep2Data]);

  const onSubmit = async (data: Step2FormValues) => {
    setSaving(true);
    try {
      const result = await saveLeaseUnits(propertyId, data.units);
      if ("error" in result) {
        alert(result.error);
        return;
      }
      setStep2Data(data);
      router.push(`/wizard/${propertyId}/step3`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <WizardLayout
      currentStep={2}
      title="임대 현황 입력"
      description="호실별 임대 현황을 입력하세요. 공실은 공실 체크를 선택하세요."
      onPrev={() => router.push(`/wizard/${propertyId}/step1`)}
      onNext={handleSubmit(onSubmit)}
      isNextLoading={isSaving}
      isNextDisabled={!isValid}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* 좌측: 임대 현황 테이블 */}
        <div className="space-y-4 lg:col-span-3">
          {/* 층 정보 안내 배너 */}
          {hasFloorData && (
            <div className="border border-(--color-border) bg-(--color-surface) px-4 py-2 text-xs text-(--color-muted)">
              건물 정보 기준: 지상{" "}
              <span className="font-semibold text-(--color-foreground)">
                {aboveGroundFloors}층
              </span>
              {undergroundFloors > 0 && (
                <>
                  , 지하{" "}
                  <span className="font-semibold text-(--color-foreground)">
                    {undergroundFloors}층
                  </span>
                </>
              )}
            </div>
          )}

          <section className="border border-(--color-border) bg-white">
            <div className="border-b border-(--color-border) px-6 py-4">
              <h2 className="text-base font-semibold text-(--color-foreground)">
                임대 호실 목록
              </h2>
            </div>

            {/* 테이블 헤더 */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-(--color-surface)">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-(--color-muted) w-28">
                      층
                    </th>
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-(--color-muted) w-24">
                      호수
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted) w-24">
                      면적(㎡)
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted) w-28">
                      월세(만원)
                    </th>
                    <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted) w-28">
                      보증금(만원)
                    </th>
                    <th className="px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide text-(--color-muted) w-16">
                      공실
                    </th>
                    <th className="px-3 py-2 w-10" aria-label="삭제" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--color-border)">
                  {fields.map((field, index) => (
                    <tr
                      key={field.id}
                      className="hover:bg-(--color-surface)/50"
                    >
                      {/* 층 — 층 데이터 있으면 셀렉트, 없으면 숫자 입력 */}
                      <td className="px-3 py-2">
                        {hasFloorData ? (
                          <select
                            {...register(`units.${index}.floor`, {
                              valueAsNumber: true,
                            })}
                            className="w-full border border-(--color-border) bg-white px-2 py-1 text-sm focus:border-(--color-accent) focus:outline-none"
                            aria-label={`${index + 1}번 호실 층`}
                          >
                            {floorOptions.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="number"
                            {...register(`units.${index}.floor`, {
                              valueAsNumber: true,
                            })}
                            className="w-full border border-(--color-border) bg-white px-2 py-1 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                            placeholder="예: 1, -1"
                            aria-label={`${index + 1}번 호실 층`}
                          />
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          {...register(`units.${index}.unit_number`)}
                          className="w-full border border-(--color-border) bg-white px-2 py-1 text-sm focus:border-(--color-accent) focus:outline-none"
                          placeholder="예: 101"
                          aria-label={`${index + 1}번 호실 호수`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          step="0.01"
                          {...register(`units.${index}.area`, {
                            valueAsNumber: true,
                          })}
                          className="w-full border border-(--color-border) bg-white px-2 py-1 text-right text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                          aria-label={`${index + 1}번 호실 면적`}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Controller
                          name={`units.${index}.monthly_rent`}
                          control={control}
                          render={({ field }) => (
                            <PriceInput
                              value={field.value ?? 0}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              manwon
                              className="w-full border border-(--color-border) bg-white px-2 py-1 text-right text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                              aria-label={`${index + 1}번 호실 월세`}
                            />
                          )}
                        />
                      </td>
                      <td className="px-3 py-2">
                        <Controller
                          name={`units.${index}.deposit`}
                          control={control}
                          render={({ field }) => (
                            <PriceInput
                              value={field.value ?? 0}
                              onChange={field.onChange}
                              onBlur={field.onBlur}
                              manwon
                              className="w-full border border-(--color-border) bg-white px-2 py-1 text-right text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                              aria-label={`${index + 1}번 호실 보증금`}
                            />
                          )}
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        <input
                          type="checkbox"
                          {...register(`units.${index}.is_vacant`)}
                          className="h-4 w-4 border-(--color-border)"
                          aria-label={`${index + 1}번 호실 공실`}
                        />
                      </td>
                      <td className="px-3 py-2 text-center">
                        {fields.length > 1 && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="text-(--color-muted) hover:text-(--color-negative)"
                            aria-label={`${index + 1}번 호실 삭제`}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 행 추가 버튼 */}
            <div className="border-t border-(--color-border) px-6 py-3">
              <button
                type="button"
                onClick={() => append({ ...DEFAULT_UNIT })}
                className="text-sm font-medium text-(--color-accent) hover:underline"
              >
                + 호실 추가
              </button>
            </div>

            {errors.units?.root && (
              <p className="px-6 pb-3 text-xs text-(--color-negative)">
                {errors.units.root.message}
              </p>
            )}
          </section>

          {/* 합산 요약 */}
          <section className="border border-(--color-border) bg-white p-4">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-(--color-muted)">
                  임대 호실
                </p>
                <p className="text-xl font-semibold tabular-nums text-(--color-foreground)">
                  {fields.length}호실
                </p>
                <p className="text-xs text-(--color-muted)">
                  {summary.occupiedCount}개 임대 중
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-(--color-muted)">
                  총 면적
                </p>
                <p className="text-xl font-semibold tabular-nums text-(--color-foreground)">
                  {summary.totalArea.toFixed(1)}㎡
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-(--color-muted)">
                  월 임대 합계
                </p>
                <p className="text-xl font-semibold tabular-nums text-(--color-foreground)">
                  {formatKrw(summary.totalMonthlyRent)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-(--color-muted)">
                  보증금 합계
                </p>
                <p className="text-xl font-semibold tabular-nums text-(--color-foreground)">
                  {formatKrw(summary.totalDeposit)}
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* 우측: 주변 임대 참고 */}
        <div className="lg:col-span-1">
          <div className="sticky top-6">
            <LeaseReferencePanel
              leaseTransactions={nearbyTransactions?.leaseTransactions ?? []}
            />
          </div>
        </div>
      </div>
    </WizardLayout>
  );
}
