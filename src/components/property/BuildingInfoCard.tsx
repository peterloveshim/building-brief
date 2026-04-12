"use client";

import { useState } from "react";
import type { BuildingAutofillResult } from "@/types/index";

type BuildingInfoCardProps = {
  data: BuildingAutofillResult;
  onDataChange?: (updated: BuildingAutofillResult) => void;
};

function MetricRow({
  label,
  value,
}: {
  label: string;
  value: string | number | undefined;
}) {
  const isEmpty = value === undefined || value === null || value === "";
  return (
    <div className="flex items-center justify-between border-b border-(--color-border) py-2 last:border-b-0">
      <span className="text-sm text-(--color-muted)">{label}</span>
      <span
        className={`text-sm font-medium tabular-nums ${isEmpty ? "text-(--color-muted-light)" : "text-(--color-foreground)"}`}
      >
        {isEmpty ? "-" : String(value)}
      </span>
    </div>
  );
}

function EditableMetricRow({
  label,
  inputType = "text",
  rawValue,
  unit,
  onChange,
}: {
  label: string;
  inputType?: "text" | "number";
  rawValue: string | number | undefined;
  unit?: string;
  onChange: (value: string | number | undefined) => void;
}) {
  return (
    <div className="flex items-center justify-between border-b border-(--color-border) py-2 last:border-b-0">
      <span className="text-sm text-(--color-muted)">{label}</span>
      <div className="flex items-center gap-1">
        <input
          type={inputType}
          value={rawValue ?? ""}
          onChange={(e) => {
            if (inputType === "number") {
              const num =
                e.target.value === "" ? undefined : Number(e.target.value);
              onChange(num);
            } else {
              onChange(e.target.value || undefined);
            }
          }}
          className="w-36 rounded-none border border-(--color-border) bg-white px-2 py-0.5 text-right text-sm font-medium tabular-nums focus:border-(--color-accent) focus:outline-none"
          aria-label={label}
        />
        {unit && (
          <span className="min-w-[20px] text-xs text-(--color-muted)">
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1 mt-4 text-[10px] font-semibold uppercase tracking-wider text-(--color-muted) first:mt-0">
      {children}
    </p>
  );
}

export function BuildingInfoCard({
  data,
  onDataChange,
}: BuildingInfoCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [localData, setLocalData] = useState<BuildingAutofillResult>(data);

  const handleEdit = () => {
    setLocalData(data);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setLocalData(data);
    setIsEditing(false);
  };

  const handleSave = () => {
    onDataChange?.(localData);
    setIsEditing(false);
  };

  const update = (
    section: keyof BuildingAutofillResult,
    field: string,
    value: unknown,
  ) => {
    setLocalData((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as Record<string, unknown> | undefined),
        [field]: value,
      },
    }));
  };

  const d = isEditing ? localData : data;
  const { building, land, landPrice, zoning, standardPrice, geocoding } = d;

  return (
    <div className="border border-(--color-border) bg-white p-4">
      {/* 헤더 + 수정/저장/취소 버튼 */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold text-(--color-foreground)">
          건물 정보
        </h3>
        {!isEditing ? (
          <button
            type="button"
            onClick={handleEdit}
            className="rounded-none border border-(--color-border) bg-white px-3 py-1 text-xs font-medium text-(--color-foreground) hover:bg-(--color-surface)"
          >
            수정
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-none border border-(--color-border) bg-white px-3 py-1 text-xs font-medium text-(--color-muted) hover:bg-(--color-surface)"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-none bg-(--color-foreground) px-3 py-1 text-xs font-medium text-white hover:opacity-90"
            >
              저장
            </button>
          </div>
        )}
      </div>

      {/* 건물 기본정보 */}
      <SectionTitle>건물 기본정보</SectionTitle>
      {isEditing ? (
        <>
          <EditableMetricRow
            label="주소"
            rawValue={building?.address ?? geocoding?.roadAddress}
            onChange={(v) => update("building", "address", v)}
          />
          <EditableMetricRow
            label="주용도"
            rawValue={building?.mainUsage}
            onChange={(v) => update("building", "mainUsage", v)}
          />
          <EditableMetricRow
            label="지상층수"
            inputType="number"
            rawValue={building?.floors}
            unit="층"
            onChange={(v) => update("building", "floors", v)}
          />
          <EditableMetricRow
            label="건축면적"
            inputType="number"
            rawValue={building?.totalArea}
            unit="㎡"
            onChange={(v) => update("building", "totalArea", v)}
          />
          <EditableMetricRow
            label="사용승인일"
            inputType="number"
            rawValue={building?.builtYear}
            unit="년"
            onChange={(v) => update("building", "builtYear", v)}
          />
        </>
      ) : (
        <>
          <MetricRow
            label="주소"
            value={building?.address ?? geocoding?.roadAddress}
          />
          <MetricRow label="주용도" value={building?.mainUsage} />
          <MetricRow
            label="지상층수"
            value={
              building?.floors !== undefined
                ? `${building.floors}층`
                : undefined
            }
          />
          <MetricRow
            label="건축면적"
            value={
              building?.totalArea !== undefined
                ? `${building.totalArea.toLocaleString()}㎡`
                : undefined
            }
          />
          <MetricRow
            label="사용승인일"
            value={
              building?.builtYear !== undefined
                ? `${building.builtYear}년`
                : undefined
            }
          />
        </>
      )}

      {/* 토지정보 */}
      <SectionTitle>토지정보</SectionTitle>
      {isEditing ? (
        <>
          <EditableMetricRow
            label="지목"
            rawValue={land?.landCategory}
            onChange={(v) => update("land", "landCategory", v)}
          />
          <EditableMetricRow
            label="토지면적"
            inputType="number"
            rawValue={land?.landArea}
            unit="㎡"
            onChange={(v) => update("land", "landArea", v)}
          />
        </>
      ) : (
        <>
          <MetricRow label="지목" value={land?.landCategory} />
          <MetricRow
            label="토지면적"
            value={
              land?.landArea !== undefined
                ? `${land.landArea.toLocaleString()}㎡`
                : undefined
            }
          />
        </>
      )}

      {/* 공시지가 */}
      <SectionTitle>공시지가</SectionTitle>
      {isEditing ? (
        <>
          <EditableMetricRow
            label="개별공시지가"
            inputType="number"
            rawValue={landPrice?.officialLandPrice}
            unit="원/㎡"
            onChange={(v) => update("landPrice", "officialLandPrice", v)}
          />
          <EditableMetricRow
            label="기준연도"
            inputType="number"
            rawValue={landPrice?.priceYear}
            unit="년"
            onChange={(v) => update("landPrice", "priceYear", v)}
          />
          <EditableMetricRow
            label="시가표준액(원/㎡)"
            inputType="number"
            rawValue={standardPrice?.standardPricePerSqm}
            unit="원/㎡"
            onChange={(v) => update("standardPrice", "standardPricePerSqm", v)}
          />
        </>
      ) : (
        <>
          <MetricRow
            label="개별공시지가"
            value={
              landPrice?.officialLandPrice !== undefined
                ? `${landPrice.officialLandPrice.toLocaleString()}원/㎡`
                : undefined
            }
          />
          <MetricRow
            label="기준연도"
            value={
              landPrice?.priceYear !== undefined
                ? `${landPrice.priceYear}년`
                : undefined
            }
          />
          <MetricRow
            label="시가표준액(원/㎡)"
            value={
              standardPrice?.standardPricePerSqm !== undefined
                ? `${standardPrice.standardPricePerSqm.toLocaleString()}원/㎡`
                : undefined
            }
          />
          <MetricRow
            label="총 시가표준액"
            value={
              standardPrice?.standardPriceTotal !== undefined
                ? `${standardPrice.standardPriceTotal.toLocaleString()}원`
                : undefined
            }
          />
        </>
      )}

      {/* 용도지역 */}
      <SectionTitle>용도지역</SectionTitle>
      {isEditing ? (
        <>
          <EditableMetricRow
            label="용도지역"
            rawValue={zoning?.zoningType}
            onChange={(v) => update("zoning", "zoningType", v)}
          />
          <EditableMetricRow
            label="용적률 상한"
            inputType="number"
            rawValue={zoning?.farLimit}
            unit="%"
            onChange={(v) => update("zoning", "farLimit", v)}
          />
          <EditableMetricRow
            label="건폐율 상한"
            inputType="number"
            rawValue={zoning?.bcrLimit}
            unit="%"
            onChange={(v) => update("zoning", "bcrLimit", v)}
          />
        </>
      ) : (
        <>
          <MetricRow label="용도지역" value={zoning?.zoningType} />
          <MetricRow
            label="용적률 상한"
            value={
              zoning?.farLimit !== undefined ? `${zoning.farLimit}%` : undefined
            }
          />
          <MetricRow
            label="건폐율 상한"
            value={
              zoning?.bcrLimit !== undefined ? `${zoning.bcrLimit}%` : undefined
            }
          />
        </>
      )}
    </div>
  );
}
