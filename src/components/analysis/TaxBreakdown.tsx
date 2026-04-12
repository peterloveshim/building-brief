import type { TaxDetails } from "@/types";

function formatKrw(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 100_000_000) return `${(abs / 100_000_000).toFixed(1)}억원`;
  if (abs >= 10_000) return `${Math.floor(abs / 10_000).toLocaleString()}만원`;
  return `${abs.toLocaleString()}원`;
}

type TaxRowProps = {
  label: string;
  value: number;
  sublabel?: string;
  isTotal?: boolean;
};

function TaxRow({ label, value, sublabel, isTotal = false }: TaxRowProps) {
  return (
    <div
      className={`flex items-center justify-between py-2.5 ${
        isTotal
          ? "border-t-2 border-(--color-border-strong) font-semibold"
          : "border-b border-(--color-border)"
      }`}
    >
      <div>
        <span
          className={`text-sm ${isTotal ? "text-(--color-foreground)" : "text-(--color-muted)"}`}
        >
          {label}
        </span>
        {sublabel && (
          <span className="ml-2 text-[10px] text-(--color-muted-light)">
            {sublabel}
          </span>
        )}
      </div>
      <span
        className={`text-sm tabular-nums ${
          isTotal
            ? "text-(--color-foreground)"
            : value > 0
              ? "text-(--color-negative)"
              : "text-(--color-muted)"
        }`}
      >
        {value > 0 ? `-${formatKrw(value)}` : "0원"}
      </span>
    </div>
  );
}

type TaxBreakdownProps = {
  taxDetails: TaxDetails;
};

export function TaxBreakdown({ taxDetails }: TaxBreakdownProps) {
  const {
    acquisition_tax,
    brokerage_fee,
    property_tax,
    rental_income_tax,
    transfer_tax,
    total_tax,
  } = taxDetails;

  return (
    <div className="border border-(--color-border) bg-white">
      {/* 헤더 */}
      <div className="border-b border-(--color-border) px-6 py-4">
        <h3 className="text-base font-semibold text-(--color-foreground)">
          세금 내역
        </h3>
        <p className="mt-0.5 text-xs text-(--color-muted)">
          2026년 기준 세율 적용 · 상업용 꼬마빌딩 기준
        </p>
      </div>

      <div className="divide-y divide-(--color-border)">
        {/* 취득 비용 섹션 */}
        <div className="px-6 py-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            취득 비용 (1회)
          </p>
          <TaxRow
            label="취득세"
            value={acquisition_tax}
            sublabel="4.0% + 교육세 0.4% + 농특세 0.2%"
          />
          <TaxRow
            label="중개수수료"
            value={brokerage_fee}
            sublabel="상한 0.9%"
          />
        </div>

        {/* 보유 비용 섹션 */}
        <div className="px-6 py-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            보유 비용 (연간)
          </p>
          <TaxRow
            label="재산세 · 종부세"
            value={property_tax}
            sublabel="상업용 별도합산 기준"
          />
          <TaxRow
            label="임대소득세"
            value={rental_income_tax}
            sublabel="상업용 종합과세"
          />
        </div>

        {/* 매각 비용 섹션 */}
        <div className="px-6 py-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            매각 비용 (1회)
          </p>
          <TaxRow
            label="양도소득세"
            value={transfer_tax}
            sublabel="장기보유특별공제 적용"
          />
        </div>
      </div>

      {/* 합계 */}
      <div className="px-6 py-4">
        <TaxRow label="총 세금 합계" value={total_tax} isTotal />
      </div>
    </div>
  );
}
