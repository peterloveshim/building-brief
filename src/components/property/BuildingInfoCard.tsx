import type { BuildingAutofillResult } from "@/types/index";

type BuildingInfoCardProps = {
  data: BuildingAutofillResult;
  onFieldChange?: (field: string, value: unknown) => void;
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

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-1 mt-4 text-[10px] font-semibold uppercase tracking-wider text-(--color-muted) first:mt-0">
      {children}
    </p>
  );
}

export function BuildingInfoCard({ data }: BuildingInfoCardProps) {
  const { building, land, landPrice, zoning, standardPrice, geocoding } = data;

  return (
    <div className="border border-(--color-border) bg-white p-4">
      <h3 className="mb-3 text-base font-semibold text-(--color-foreground)">
        건물 정보
      </h3>

      {/* 건물 기본정보 */}
      <SectionTitle>건물 기본정보</SectionTitle>
      <MetricRow
        label="주소"
        value={building?.address ?? geocoding?.roadAddress}
      />
      <MetricRow label="주용도" value={building?.mainUsage} />
      <MetricRow
        label="지상층수"
        value={
          building?.floors !== undefined ? `${building.floors}층` : undefined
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

      {/* 토지정보 */}
      <SectionTitle>토지정보</SectionTitle>
      <MetricRow label="지목" value={land?.landCategory} />
      <MetricRow
        label="토지면적"
        value={
          land?.landArea !== undefined
            ? `${land.landArea.toLocaleString()}㎡`
            : undefined
        }
      />

      {/* 공시지가 */}
      <SectionTitle>공시지가</SectionTitle>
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
        label="건물 시가표준액"
        value={
          standardPrice?.standardPrice !== undefined
            ? `${standardPrice.standardPrice.toLocaleString()}원`
            : undefined
        }
      />

      {/* 용도지역 */}
      <SectionTitle>용도지역</SectionTitle>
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
    </div>
  );
}
