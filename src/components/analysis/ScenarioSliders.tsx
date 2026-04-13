"use client";

import { useCallback, useRef } from "react";
import { Slider } from "@/components/ui/slider";
import { SCENARIO_SLIDER_RANGES } from "@/lib/calculations/scenario";

type SliderValues = {
  interestRateDelta: number;
  vacancyRateDelta: number;
  rentDelta: number;
};

type ScenarioSlidersProps = {
  values: SliderValues;
  onChange: (values: SliderValues) => void;
};

export function ScenarioSliders({ values, onChange }: ScenarioSlidersProps) {
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback(
    (field: keyof SliderValues, newVal: number) => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
      debounceTimer.current = setTimeout(() => {
        onChange({ ...values, [field]: newVal });
      }, 300);
    },
    [values, onChange],
  );

  const pct = (v: number) => `${(v * 100).toFixed(1)}%p`;
  const pctPlain = (v: number) => `${(v * 100).toFixed(0)}%`;

  return (
    <div className="border border-(--color-border) bg-white p-6">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-(--color-foreground)">
        시나리오 조정 변수
      </h3>
      <p className="mb-6 text-xs text-(--color-muted)">
        슬라이더를 조정하면 비관/기준/낙관 시나리오가 실시간으로 재계산됩니다.
      </p>

      <div className="space-y-6">
        {/* 금리 변동 */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-(--color-foreground)">
              금리 변동폭
            </label>
            <span className="text-sm font-semibold tabular-nums text-(--color-accent)">
              ±{pct(values.interestRateDelta)}
            </span>
          </div>
          <Slider
            min={SCENARIO_SLIDER_RANGES.interestRate.min}
            max={SCENARIO_SLIDER_RANGES.interestRate.max}
            step={SCENARIO_SLIDER_RANGES.interestRate.step}
            defaultValue={[values.interestRateDelta]}
            onValueChange={(v) => handleChange("interestRateDelta", v[0])}
            className="w-full"
            aria-label="금리 변동폭"
          />
          <div className="mt-1 flex justify-between text-[10px] text-(--color-muted)">
            <span>0%p</span>
            <span className="text-(--color-negative)">
              비관: +{pct(values.interestRateDelta)} / 낙관: -
              {pct(values.interestRateDelta)}
            </span>
            <span>+3%p</span>
          </div>
        </div>

        {/* 공실률 추가 */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-(--color-foreground)">
              공실률 추가 (비관 시나리오)
            </label>
            <span className="text-sm font-semibold tabular-nums text-(--color-accent)">
              +{pctPlain(values.vacancyRateDelta)}
            </span>
          </div>
          <Slider
            min={SCENARIO_SLIDER_RANGES.vacancyRate.min}
            max={SCENARIO_SLIDER_RANGES.vacancyRate.max}
            step={SCENARIO_SLIDER_RANGES.vacancyRate.step}
            defaultValue={[values.vacancyRateDelta]}
            onValueChange={(v) => handleChange("vacancyRateDelta", v[0])}
            className="w-full"
            aria-label="공실률 추가"
          />
          <div className="mt-1 flex justify-between text-[10px] text-(--color-muted)">
            <span>0%</span>
            <span>+20%</span>
          </div>
        </div>

        {/* 임대료 변동 */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-(--color-foreground)">
              임대료 변동폭
            </label>
            <span className="text-sm font-semibold tabular-nums text-(--color-accent)">
              ±{pctPlain(values.rentDelta)}
            </span>
          </div>
          <Slider
            min={SCENARIO_SLIDER_RANGES.rentDelta.min}
            max={SCENARIO_SLIDER_RANGES.rentDelta.max}
            step={SCENARIO_SLIDER_RANGES.rentDelta.step}
            defaultValue={[values.rentDelta]}
            onValueChange={(v) => handleChange("rentDelta", v[0])}
            className="w-full"
            aria-label="임대료 변동폭"
          />
          <div className="mt-1 flex justify-between text-[10px] text-(--color-muted)">
            <span>0%</span>
            <span className="text-(--color-negative)">
              비관: -{pctPlain(values.rentDelta)} / 낙관: +
              {pctPlain(values.rentDelta)}
            </span>
            <span>±20%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
