"use client";

import { useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { AddressSearch } from "@/components/property/AddressSearch";
import { BuildingInfoCard } from "@/components/property/BuildingInfoCard";
import { NaverMapView } from "@/components/property/NaverMapView";
import { NearbyTransactionList } from "@/components/property/NearbyTransactionList";
import { PriceInput } from "@/components/ui/price-input";
import { WizardLayout } from "./WizardLayout";
import { useWizardStore } from "./store";
import { Step1Schema } from "./schemas";
import type { Step1FormValues } from "./types";
import { createProperty, updateProperty } from "@/components/property/actions";
import type { BuildingAutofillResult, NearbyTransactionResult } from "@/types";

type Step1PropertyInputProps = {
  /** undefined이면 신규 위저드 — 제출 시 createProperty() 호출 */
  propertyId?: string;
  initialData?: Step1FormValues;
};

// 만원 단위 포맷 표시
function formatKrw(value: number): string {
  if (value >= 100_000_000) {
    return `${(value / 100_000_000).toFixed(1)}억원`;
  }
  if (value >= 10_000) {
    return `${Math.floor(value / 10_000).toLocaleString()}만원`;
  }
  return `${value.toLocaleString()}원`;
}

export function Step1PropertyInput({
  propertyId,
  initialData,
}: Step1PropertyInputProps) {
  const router = useRouter();
  const {
    step0Data,
    setStep1Data,
    setPropertyId,
    setAutofillData,
    setNearbyTransactions,
    setSaving,
    autofillData,
    nearbyTransactions,
    isSaving,
  } = useWizardStore();

  const {
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<Step1FormValues>({
    resolver: zodResolver(Step1Schema),
    defaultValues: initialData ?? {
      address: "",
      purchase_price: 0,
      land_area: 0,
      building_area: 0,
      floors: 1,
    },
    // onTouched: 필드를 터치한 뒤부터 실시간 검증
    // submitCount > 0이면 onSubmit 이후 모든 필드 재검증
    mode: "onTouched",
  });

  const purchasePrice = watch("purchase_price");

  // 주소 선택 핸들러
  const handleAddressSelect = useCallback(
    async (address: string) => {
      setValue("address", address, { shouldValidate: true });

      try {
        // 건물 자동채움 API 호출
        const [autofillRes, nearbyRes] = await Promise.all([
          fetch(
            `/api/property/autofill?address=${encodeURIComponent(address)}`,
          ),
          fetch(
            `/api/reference-data/nearby?address=${encodeURIComponent(address)}`,
          ),
        ]);

        if (autofillRes.ok) {
          const json = (await autofillRes.json()) as {
            data: BuildingAutofillResult;
          };
          const autofillData = json.data;
          setAutofillData(autofillData);

          // 자동 채움 데이터를 폼에 반영
          if (autofillData.building?.floors)
            setValue("floors", autofillData.building.floors);
          if (autofillData.building?.undergroundFloors !== undefined)
            setValue(
              "underground_floors",
              autofillData.building.undergroundFloors,
            );
          if (autofillData.standardPrice?.standardPriceTotal !== undefined)
            setValue(
              "building_standard_price",
              autofillData.standardPrice.standardPriceTotal,
            );
          if (autofillData.building?.totalArea)
            setValue("building_area", autofillData.building.totalArea);
          if (autofillData.land?.landArea)
            setValue("land_area", autofillData.land.landArea);
          if (autofillData.building?.mainUsage)
            setValue("usage_type", autofillData.building.mainUsage);
          if (autofillData.building?.builtYear)
            setValue("built_year", autofillData.building.builtYear);
          if (autofillData.zoning?.zoningType)
            setValue("zoning", autofillData.zoning.zoningType);
          if (autofillData.zoning?.farLimit)
            setValue("far_limit", autofillData.zoning.farLimit);
          if (autofillData.zoning?.bcrLimit)
            setValue("bcr_limit", autofillData.zoning.bcrLimit);
          if (autofillData.landPrice?.officialLandPrice)
            setValue(
              "official_land_price",
              autofillData.landPrice.officialLandPrice,
            );
        }

        if (nearbyRes.ok) {
          const nearbyData: NearbyTransactionResult = await nearbyRes.json();
          setNearbyTransactions(nearbyData);
        }
      } catch {
        // 자동 채움 실패 시 무시 (수동 입력 가능)
      }
    },
    [setValue, setAutofillData, setNearbyTransactions],
  );

  // 자동채움 데이터 업데이트 핸들러
  const handleAutofillChange = useCallback(
    (updated: BuildingAutofillResult) => {
      setAutofillData(updated);
      if (updated.building?.floors) setValue("floors", updated.building.floors);
      if (updated.building?.totalArea)
        setValue("building_area", updated.building.totalArea);
      if (updated.land?.landArea) setValue("land_area", updated.land.landArea);
    },
    [setValue, setAutofillData],
  );

  // 초기 데이터 복원 시 스토어 동기화
  useEffect(() => {
    if (initialData) {
      setStep1Data(initialData);
    }
  }, [initialData, setStep1Data]);

  const onSubmit = async (data: Step1FormValues) => {
    setSaving(true);
    try {
      if (propertyId) {
        // 재진입: 기존 매물 수정
        const result = await updateProperty(propertyId, data);
        if ("error" in result) {
          alert(result.error);
          return;
        }
        setStep1Data(data);
        router.push(`/wizard/${propertyId}/step2`);
      } else {
        // 신규: 매물을 처음 생성 (Step0의 owner_type + Step1 데이터 전달)
        const result = await createProperty({
          ...data,
          owner_type: step0Data?.owner_type ?? "individual",
        });
        if ("error" in result) {
          alert(result.error);
          return;
        }
        const newPropertyId = result.data.id;
        setStep1Data(data);
        setPropertyId(newPropertyId);
        router.push(`/wizard/${newPropertyId}/step2`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <WizardLayout
      currentStep={1}
      title="매물 정보 입력"
      description="분석할 매물의 주소와 기본 정보를 입력하세요."
      onNext={handleSubmit(onSubmit)}
      onPrev={() =>
        router.push(
          propertyId ? `/wizard/${propertyId}/step0` : "/wizard/new/step0",
        )
      }
      isNextLoading={isSaving}
      isNextDisabled={isSaving}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 좌측: 입력 폼 */}
        <div className="space-y-6 lg:col-span-2">
          {/* 주소 검색 */}
          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-(--color-foreground)">
              주소 검색
            </h2>
            <AddressSearch
              onSelect={handleAddressSelect}
              placeholder="도로명 또는 지번 주소를 입력하세요"
              initialValue={initialData?.address}
            />
            {errors.address && (
              <p className="mt-1 text-xs text-(--color-negative)">
                {errors.address.message}
              </p>
            )}
          </section>

          {/* 매수 희망가 */}
          <section className="border border-(--color-border) bg-white p-6">
            <h2 className="mb-4 text-base font-semibold text-(--color-foreground)">
              매수 희망가
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label
                  htmlFor="purchase_price"
                  className="mb-1 block text-sm font-medium text-(--color-foreground)"
                >
                  매수가 (만원)
                </label>
                <Controller
                  name="purchase_price"
                  control={control}
                  render={({ field }) => (
                    <PriceInput
                      id="purchase_price"
                      value={field.value ?? 0}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      manwon
                      className="w-full border border-(--color-border) bg-white px-3 py-2 text-sm tabular-nums focus:border-(--color-accent) focus:outline-none"
                      placeholder="예: 800,000"
                      aria-describedby="purchase_price_display"
                    />
                  )}
                />
                {errors.purchase_price && (
                  <p className="mt-1 text-xs text-(--color-negative)">
                    {errors.purchase_price.message}
                  </p>
                )}
              </div>
              {purchasePrice > 0 && (
                <div className="mt-5 text-right">
                  <p
                    id="purchase_price_display"
                    className="text-lg font-bold tabular-nums text-(--color-foreground)"
                  >
                    {formatKrw(purchasePrice)}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* 건물 정보 */}
          {autofillData && (
            <BuildingInfoCard
              data={autofillData}
              onDataChange={handleAutofillChange}
            />
          )}

          {/* 주변 실거래가 */}
          {nearbyTransactions &&
            nearbyTransactions.realTransactions.length > 0 && (
              <section className="border border-(--color-border) bg-white p-6">
                <h2 className="mb-4 text-base font-semibold text-(--color-foreground)">
                  주변 실거래가 참고
                </h2>
                <NearbyTransactionList
                  realTransactions={nearbyTransactions.realTransactions}
                  leaseTransactions={nearbyTransactions.leaseTransactions}
                />
              </section>
            )}
        </div>

        {/* 우측: 지도 */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 border border-(--color-border) bg-white">
            <div className="border-b border-(--color-border) px-4 py-3">
              <h2 className="text-sm font-semibold text-(--color-foreground)">
                위치 확인
              </h2>
            </div>
            <NaverMapView
              center={
                autofillData?.geocoding
                  ? {
                      lat: autofillData.geocoding.lat,
                      lng: autofillData.geocoding.lng,
                    }
                  : undefined
              }
              markers={
                autofillData?.geocoding
                  ? [
                      {
                        lat: autofillData.geocoding.lat,
                        lng: autofillData.geocoding.lng,
                        label: "매물",
                        type: "building" as const,
                      },
                    ]
                  : undefined
              }
            />
          </div>
        </div>
      </div>
    </WizardLayout>
  );
}
