import type { CashFlow } from "@/types";

function formatKrw(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "+";
  if (abs >= 100_000_000) return `${sign}${(abs / 100_000_000).toFixed(1)}억`;
  if (abs >= 10_000)
    return `${sign}${Math.floor(abs / 10_000).toLocaleString()}만`;
  return `${sign}${abs.toLocaleString()}`;
}

function NumCell({
  value,
  highlight = false,
}: {
  value: number;
  highlight?: boolean;
}) {
  const color =
    value > 0
      ? "text-(--color-positive)"
      : value < 0
        ? "text-(--color-negative)"
        : "text-(--color-muted)";

  return (
    <td
      className={`px-3 py-2 text-right text-sm tabular-nums ${highlight ? "font-semibold" : ""} ${color}`}
    >
      {formatKrw(value)}
    </td>
  );
}

type CashFlowTableProps = {
  cashFlows: CashFlow[];
};

export function CashFlowTable({ cashFlows }: CashFlowTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-(--color-surface)">
          <tr>
            <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
              연도
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
              총임대수입
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
              공실손실
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
              운영비용
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
              NOI
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
              원리금
            </th>
            <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
              순현금흐름
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-(--color-border)">
          {cashFlows.map((cf) => (
            <tr key={cf.year} className="hover:bg-(--color-surface)/50">
              <td className="px-3 py-2 text-sm font-medium tabular-nums text-(--color-foreground)">
                {cf.year}년
              </td>
              <NumCell value={cf.gross_rental_income} />
              <NumCell value={-cf.vacancy_loss} />
              <NumCell value={-cf.operating_expenses} />
              <NumCell value={cf.net_operating_income} />
              <NumCell value={-cf.debt_service} />
              <NumCell value={cf.net_cash_flow} highlight />
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-(--color-border-strong)">
          <tr className="bg-(--color-surface)">
            <td className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-(--color-muted)">
              합계
            </td>
            <NumCell
              value={cashFlows.reduce((s, c) => s + c.gross_rental_income, 0)}
              highlight
            />
            <NumCell
              value={-cashFlows.reduce((s, c) => s + c.vacancy_loss, 0)}
              highlight
            />
            <NumCell
              value={-cashFlows.reduce((s, c) => s + c.operating_expenses, 0)}
              highlight
            />
            <NumCell
              value={cashFlows.reduce((s, c) => s + c.net_operating_income, 0)}
              highlight
            />
            <NumCell
              value={-cashFlows.reduce((s, c) => s + c.debt_service, 0)}
              highlight
            />
            <NumCell
              value={cashFlows.reduce((s, c) => s + c.net_cash_flow, 0)}
              highlight
            />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
