import Link from "next/link";
import { PropertyCard } from "./PropertyCard";
import type { PropertyWithAnalysis } from "./actions";

type PropertyListProps = {
  properties: PropertyWithAnalysis[];
};

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center border border-(--color-border) bg-white py-24 text-center">
      <div className="mb-4 text-4xl" aria-hidden="true">
        🏢
      </div>
      <h2 className="mb-2 text-lg font-semibold text-(--color-foreground)">
        분석할 매물이 없습니다
      </h2>
      <p className="mb-6 text-sm text-(--color-muted)">
        새 분석을 시작하여 꼬마빌딩 수익률을 계산해보세요.
      </p>
      <Link
        href="/wizard/new"
        className="bg-(--color-foreground) px-6 py-2 text-sm font-medium text-white hover:bg-(--color-foreground)/90"
      >
        + 새 분석 시작
      </Link>
    </div>
  );
}

export function PropertyList({ properties }: PropertyListProps) {
  if (properties.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <PropertyCard key={property.id} property={property} />
      ))}
    </div>
  );
}
