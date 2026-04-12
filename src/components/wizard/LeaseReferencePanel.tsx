"use client";

import type { LeaseTransactionItem } from "@/types";

type LeaseReferencePanelProps = {
  leaseTransactions: LeaseTransactionItem[];
};

function formatKrw(won: number): string {
  const man = Math.round(won / 10_000);
  if (man >= 10_000) return `${(man / 10_000).toFixed(1)}억`;
  return `${man.toLocaleString()}만`;
}

export function LeaseReferencePanel({
  leaseTransactions,
}: LeaseReferencePanelProps) {
  if (leaseTransactions.length === 0) {
    return (
      <div className="border border-(--color-border) bg-white p-4">
        <h3 className="mb-2 text-sm font-semibold text-(--color-foreground)">
          주변 임대 참고
        </h3>
        <p className="text-xs text-(--color-muted)">
          주변 임대차 데이터가 없습니다.
        </p>
      </div>
    );
  }

  // 평균 계산 (면적 > 0인 항목만)
  const valid = leaseTransactions.filter((t) => t.area > 0);
  const avgRentPerSqm =
    valid.length > 0
      ? valid.reduce((sum, t) => sum + t.monthlyRent / t.area, 0) / valid.length
      : 0;
  const avgDeposit =
    valid.length > 0
      ? valid.reduce((sum, t) => sum + (t.deposit ?? 0), 0) / valid.length
      : 0;

  return (
    <div className="border border-(--color-border) bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-(--color-foreground)">
        주변 임대 참고
      </h3>

      {/* 요약 */}
      <div className="mb-3 grid grid-cols-2 gap-3 border-b border-(--color-border) pb-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wide text-(--color-muted)">
            평균 월세/㎡
          </p>
          <p className="text-base font-semibold tabular-nums text-(--color-foreground)">
            {avgRentPerSqm > 0 ? `${formatKrw(avgRentPerSqm * 10_000)}` : "-"}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wide text-(--color-muted)">
            평균 보증금
          </p>
          <p className="text-base font-semibold tabular-nums text-(--color-foreground)">
            {avgDeposit > 0 ? formatKrw(avgDeposit) : "-"}
          </p>
        </div>
      </div>

      {/* 목록 */}
      <div className="space-y-1">
        <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-(--color-muted)">
          최근 {leaseTransactions.slice(0, 5).length}건
        </p>
        {leaseTransactions.slice(0, 5).map((t, i) => (
          <div
            key={i}
            className="flex items-center justify-between py-1 text-xs"
          >
            <span className="text-(--color-muted)">
              {t.area}㎡ · {t.contractDate}
            </span>
            <span className="tabular-nums text-(--color-foreground)">
              {t.deposit ? `보증 ${formatKrw(t.deposit)} /` : ""} 월{" "}
              {formatKrw(t.monthlyRent)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
