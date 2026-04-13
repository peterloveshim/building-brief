import Link from "next/link";
import { ArrowUpIcon, ArrowDownIcon, Check } from "lucide-react";
import { Header } from "@/components/shared/Header";
import { BuildingIllustration } from "@/components/shared/BuildingIllustration";
import { createClient } from "@/lib/supabase/server";

export const metadata = {
  title: "Building Brief — 건물 수익성 분석",
  description:
    "다중 시나리오 비교, 파라미터 시뮬레이션, 금융 KPI 시각화로 부동산 투자 의사결정을 지원하는 수익성 분석 서비스",
};

// ── 헬퍼 컴포넌트 ──────────────────────────────────────────────

type TrendBadgeProps = {
  value: string;
  direction: "up" | "down";
};

function TrendBadge({ value, direction }: TrendBadgeProps) {
  const isUp = direction === "up";
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-[10px] font-semibold tabular-nums ${
        isUp ? "text-(--color-positive)" : "text-(--color-negative)"
      }`}
    >
      {isUp ? (
        <ArrowUpIcon className="h-2.5 w-2.5" aria-hidden="true" />
      ) : (
        <ArrowDownIcon className="h-2.5 w-2.5" aria-hidden="true" />
      )}
      {value}
    </span>
  );
}

// ── KPI 지표 ────────────────────────────────────────────────────

const KPI_STATS = [
  { label: "Cap Rate", value: "5.80%", trend: "+0.12%", dir: "up" as const },
  {
    label: "Cash-on-Cash",
    value: "7.20%",
    trend: "+0.34%",
    dir: "up" as const,
  },
  {
    label: "Unlevered IRR",
    value: "8.40%",
    trend: "+0.21%",
    dir: "up" as const,
  },
  { label: "DSCR", value: "1.42", trend: "-0.03", dir: "down" as const },
  { label: "Payback", value: "22y", trend: "-1y", dir: "up" as const },
] as const;

// ── Feature 프리뷰 컴포넌트 ─────────────────────────────────────

function ScenarioTablePreview() {
  const rows = [
    { metric: "NOI", bear: "$14.2M", base: "$16.8M", bull: "$19.1M" },
    { metric: "IRR", bear: "6.1%", base: "8.4%", bull: "10.9%" },
    { metric: "Cap Rate", bear: "4.8%", base: "5.8%", bull: "6.7%" },
  ];
  return (
    <div
      className="h-full bg-(--color-surface) p-5 flex flex-col"
      aria-hidden="true"
    >
      <div className="grid grid-cols-4 text-xs font-semibold uppercase tracking-wider text-(--color-muted) border-b border-(--color-border) pb-2">
        <span>Metric</span>
        <span className="text-center">Bear</span>
        <span className="text-center border-x border-(--color-foreground) mx-1">
          Base
        </span>
        <span className="text-center">Bull</span>
      </div>
      <div className="flex-1 flex flex-col justify-between pt-3">
        {rows.map((r) => (
          <div
            key={r.metric}
            className="grid grid-cols-4 text-xs tabular-nums items-center"
          >
            <span className="text-(--color-muted)">{r.metric}</span>
            <span className="text-center font-medium">{r.bear}</span>
            <span className="text-center font-bold border-x border-(--color-foreground) mx-1 text-(--color-accent)">
              {r.base}
            </span>
            <span className="text-center font-medium">{r.bull}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const KPI_GAUGES = [
  { label: "Cap Rate", value: "5.8%", pct: 58 },
  { label: "IRR", value: "8.4%", pct: 72 },
  { label: "DSCR", value: "1.42", pct: 71 },
  { label: "CoC Return", value: "7.2%", pct: 65 },
];

function KpiGaugePreview() {
  return (
    <div
      className="h-full bg-(--color-surface) p-5 flex flex-col justify-between"
      aria-hidden="true"
    >
      {KPI_GAUGES.map(({ label, value, pct }) => (
        <div key={label} className="flex items-center gap-3">
          <span className="w-20 text-xs text-(--color-muted) shrink-0">
            {label}
          </span>
          <div className="flex-1 h-2 bg-(--color-surface-alt)">
            <div
              className="h-full bg-(--color-foreground)"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="w-10 text-right text-xs font-semibold tabular-nums">
            {value}
          </span>
        </div>
      ))}
    </div>
  );
}

const SLIDER_PARAMS = [
  { label: "임대율", value: "92.5%", pct: 92.5 },
  { label: "공실률", value: "7.8%", pct: 7.8 },
  { label: "금리", value: "4.25%", pct: 42.5 },
];

function ParameterSliderPreview() {
  return (
    <div
      className="h-full bg-(--color-surface) p-5 flex flex-col justify-between"
      aria-hidden="true"
    >
      {SLIDER_PARAMS.map(({ label, value, pct }) => (
        <div key={label} className="flex flex-col gap-1.5">
          <div className="flex justify-between">
            <span className="text-xs text-(--color-muted)">{label}</span>
            <span className="text-xs font-semibold tabular-nums">{value}</span>
          </div>
          <div className="relative h-1.5 bg-(--color-surface-alt)">
            <div
              className="absolute inset-y-0 left-0 bg-(--color-foreground)"
              style={{ width: `${pct}%` }}
            />
            <div
              className="absolute top-1/2 h-3 w-3 -translate-y-1/2 border border-(--color-border-strong) bg-white"
              style={{ left: `calc(${pct}% - 6px)` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── 메인 페이지 ─────────────────────────────────────────────────

const FEATURES = [
  {
    label: "다중 시나리오 비교",
    description:
      "Bear / Base / Bull 3가지 시나리오를 나란히 비교하여 투자 리스크를 한눈에 파악합니다.",
    preview: <ScenarioTablePreview />,
  },
  {
    label: "핵심 금융 KPI",
    description:
      "Cap Rate, Cash-on-Cash Return, IRR, NPV, DSCR를 자동 산출하여 수익성을 정확하게 평가합니다.",
    preview: <KpiGaugePreview />,
  },
  {
    label: "파라미터 시뮬레이션",
    description:
      "임대율, 공실, 금리, 매각 가정 등을 실시간으로 조정하며 결과 변화를 즉시 확인합니다.",
    preview: <ParameterSliderPreview />,
  },
] as const;

const WORKFLOW = [
  {
    step: "01",
    label: "건물 등록",
    desc: "주소, 연면적, 층수, 취득가액 등 기본 정보를 입력합니다.",
  },
  {
    step: "02",
    label: "파라미터 설정",
    desc: "임대율, 공실, 금리, 매각 Cap Rate 등 가정값을 조정합니다.",
  },
  {
    step: "03",
    label: "시나리오 비교",
    desc: "Bear / Base / Bull 분석 결과를 나란히 비교하고 PDF로 내보냅니다.",
  },
] as const;

const CTA_BENEFITS = [
  "모든 기능 무료 (베타 기간)",
  "시나리오 3개 동시 분석",
  "즉시 이용 가능 · 설치 불필요",
] as const;

export default async function LandingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />

      {/* ── Hero ── */}
      <section className="border-b border-(--color-border) px-6 py-16">
        <div className="mx-auto max-w-screen-2xl">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
            {/* 좌: 텍스트 + 버튼 */}
            <div>
              <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-(--color-foreground)">
                건물 수익성 분석을
                <br />더 빠르고 정확하게
              </h1>
              <p className="mt-4 max-w-xl text-base text-(--color-muted)">
                다중 시나리오 비교, 파라미터 시뮬레이션, 금융 KPI 시각화로
                부동산 투자 의사결정의 복잡성을 제거합니다.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                {user ? (
                  <Link
                    href="/properties"
                    className="rounded-none bg-(--color-foreground) px-6 py-3 text-sm font-medium text-white hover:opacity-90"
                  >
                    매물 목록 보기
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/signup"
                      className="rounded-none bg-(--color-foreground) px-6 py-3 text-sm font-medium text-white hover:opacity-90"
                    >
                      무료 베타 참여하기
                    </Link>
                    <Link
                      href="/login"
                      className="rounded-none border border-(--color-border) bg-white px-6 py-3 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface)"
                    >
                      로그인
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* 우: 꼬마빌딩 일러스트 */}
            <div className="hidden justify-end lg:flex" aria-hidden="true">
              <BuildingIllustration />
            </div>
          </div>
        </div>
      </section>

      {/* ── KPI Stats ── */}
      <section className="border-b border-(--color-border) bg-(--color-surface) px-6 py-8">
        <div className="mx-auto max-w-screen-2xl">
          <div className="grid grid-cols-2 divide-x divide-(--color-border) md:grid-cols-3 lg:grid-cols-5">
            {KPI_STATS.map(({ label, value, trend, dir }) => (
              <div
                key={label}
                className="flex flex-col gap-1 px-6 py-2 first:pl-0 last:border-r-0"
              >
                <span className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
                  {label}
                </span>
                <span className="text-xl font-semibold tabular-nums text-(--color-foreground)">
                  {value}
                </span>
                <TrendBadge value={trend} direction={dir} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="border-b border-(--color-border) px-6 py-20">
        <div className="mx-auto max-w-screen-2xl">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            Features
          </p>
          <h2 className="mt-2 text-2xl font-bold text-(--color-foreground)">
            투자 분석에 필요한 모든 것
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-px border border-(--color-border) bg-(--color-border) md:grid-cols-3">
            {FEATURES.map(({ label, description, preview }) => (
              <div key={label} className="flex flex-col bg-white">
                <div className="h-44">{preview}</div>
                <div className="p-6">
                  <p className="text-sm font-semibold text-(--color-foreground)">
                    {label}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-(--color-muted)">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Workflow ── */}
      <section className="border-b border-(--color-border) px-6 py-20">
        <div className="mx-auto max-w-screen-2xl">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            How It Works
          </p>
          <h2 className="mt-2 text-2xl font-bold text-(--color-foreground)">
            3단계로 완성하는 수익성 분석
          </h2>

          <div className="mt-10 grid grid-cols-1 divide-y divide-(--color-border) border border-(--color-border) md:grid-cols-3 md:divide-x md:divide-y-0">
            {WORKFLOW.map(({ step, label, desc }) => (
              <div key={step} className="bg-white p-8">
                <span className="text-4xl font-bold tabular-nums text-(--color-border-strong)">
                  {step}
                </span>
                <p className="mt-4 text-sm font-semibold text-(--color-foreground)">
                  {label}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-(--color-muted)">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="border-b border-(--color-border) bg-(--color-surface) px-6 py-20">
        <div className="mx-auto max-w-screen-2xl text-center">
          <h2 className="text-2xl font-bold text-(--color-foreground)">
            지금 바로 시작하세요
          </h2>
          <p className="mt-2 text-sm text-(--color-muted)">
            베타 기간에는 무료로 모든 기능을 이용할 수 있습니다.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
            {CTA_BENEFITS.map((benefit) => (
              <span
                key={benefit}
                className="inline-flex items-center gap-1.5 text-sm text-(--color-muted)"
              >
                <Check
                  className="h-3.5 w-3.5 text-(--color-positive)"
                  aria-hidden="true"
                />
                {benefit}
              </span>
            ))}
          </div>

          <Link
            href={user ? "/properties" : "/signup"}
            className="mt-8 inline-block rounded-none bg-(--color-foreground) px-8 py-3 text-sm font-medium text-white hover:opacity-90"
          >
            {user ? "매물 목록 보기" : "무료 베타 참여하기"}
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="px-6 py-6">
        <div className="mx-auto max-w-screen-2xl">
          <p className="text-xs text-(--color-muted)">
            © 2026 Building Brief. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
