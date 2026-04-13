"use client";

import { usePathname, useRouter } from "next/navigation";

type Props = {
  propertyId: string;
};

const TABS = [
  { id: "result", label: "분석 결과" },
  { id: "scenarios", label: "시나리오 비교" },
] as const;

export function PropertyDetailTabs({ propertyId }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  const active = pathname.endsWith("/scenarios") ? "scenarios" : "result";

  return (
    <div className="inline-flex items-center gap-x-2" role="tablist">
      {TABS.map((tab, index) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => router.push(`/properties/${propertyId}/${tab.id}`)}
            className={[
              "px-4 py-1.5 text-sm font-medium transition-colors border border-(--color-border)",
              index < TABS.length - 1 ? "border-r border-(--color-border)" : "",
              isActive
                ? "bg-(--color-foreground) font-semibold text-white"
                : "text-(--color-muted) hover:bg-(--color-surface) hover:text-(--color-foreground)",
            ].join(" ")}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
