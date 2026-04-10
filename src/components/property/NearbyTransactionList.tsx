"use client";

import type { RealTransactionItem, LeaseTransactionItem } from "@/types/index";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

type NearbyTransactionListProps = {
  realTransactions: RealTransactionItem[];
  leaseTransactions: LeaseTransactionItem[];
};

// 만원 단위 포맷 (1억 이상은 억 표시)
function formatPrice(won: number): string {
  const man = Math.round(won / 10000);
  if (man >= 10000) {
    const eok = Math.floor(man / 10000);
    const remainder = man % 10000;
    return remainder > 0
      ? `${eok.toLocaleString()}억 ${remainder.toLocaleString()}만원`
      : `${eok.toLocaleString()}억원`;
  }
  return `${man.toLocaleString()}만원`;
}

function EmptyState() {
  return (
    <div className="flex h-24 items-center justify-center text-sm text-(--color-muted)">
      주변 거래 데이터가 없습니다
    </div>
  );
}

function RealTransactionTable({ items }: { items: RealTransactionItem[] }) {
  if (items.length === 0) return <EmptyState />;

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="bg-(--color-surface)">
          <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
            계약일
          </th>
          <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
            면적(㎡)
          </th>
          <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
            거래가
          </th>
          <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
            층
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-(--color-border)">
        {items.map((item, i) => (
          <tr key={i} className="hover:bg-(--color-surface)">
            <td className="px-3 py-2 text-(--color-muted)">
              {item.contractDate || "-"}
            </td>
            <td className="px-3 py-2 text-right tabular-nums">
              {item.area.toFixed(1)}
            </td>
            <td className="px-3 py-2 text-right tabular-nums font-medium">
              {formatPrice(item.price)}
            </td>
            <td className="px-3 py-2 text-right tabular-nums text-(--color-muted)">
              {item.floor !== undefined ? `${item.floor}F` : "-"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LeaseTransactionTable({ items }: { items: LeaseTransactionItem[] }) {
  if (items.length === 0) return <EmptyState />;

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="bg-(--color-surface)">
          <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
            계약일
          </th>
          <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
            면적(㎡)
          </th>
          <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
            보증금
          </th>
          <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
            월세
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-(--color-border)">
        {items.map((item, i) => (
          <tr key={i} className="hover:bg-(--color-surface)">
            <td className="px-3 py-2 text-(--color-muted)">
              {item.contractDate || "-"}
            </td>
            <td className="px-3 py-2 text-right tabular-nums">
              {item.area.toFixed(1)}
            </td>
            <td className="px-3 py-2 text-right tabular-nums">
              {item.deposit !== undefined ? formatPrice(item.deposit) : "-"}
            </td>
            <td className="px-3 py-2 text-right tabular-nums font-medium">
              {item.monthlyRent > 0 ? formatPrice(item.monthlyRent) : "-"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function NearbyTransactionList({
  realTransactions,
  leaseTransactions,
}: NearbyTransactionListProps) {
  return (
    <div className="border border-(--color-border) bg-white">
      <div className="border-b border-(--color-border) px-4 py-3">
        <h3 className="text-base font-semibold text-(--color-foreground)">
          주변 실거래가
        </h3>
      </div>
      <Tabs defaultValue="real" className="p-0">
        <div className="border-b border-(--color-border) px-4">
          <TabsList
            variant="line"
            className="h-auto gap-0 rounded-none bg-transparent p-0"
          >
            <TabsTrigger
              value="real"
              className="rounded-none px-4 py-2.5 text-sm"
            >
              매매
              {realTransactions.length > 0 && (
                <span className="ml-1.5 text-xs tabular-nums text-(--color-muted)">
                  {realTransactions.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="lease"
              className="rounded-none px-4 py-2.5 text-sm"
            >
              임대차
              {leaseTransactions.length > 0 && (
                <span className="ml-1.5 text-xs tabular-nums text-(--color-muted)">
                  {leaseTransactions.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="real" className="m-0">
          <RealTransactionTable items={realTransactions} />
        </TabsContent>
        <TabsContent value="lease" className="m-0">
          <LeaseTransactionTable items={leaseTransactions} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
