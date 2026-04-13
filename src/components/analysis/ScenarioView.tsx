"use client";

import { useState, useCallback } from "react";
import type { CalculationInput } from "@/types";
import {
  generateScenarios,
  SCENARIO_SLIDER_DEFAULTS,
} from "@/lib/calculations/scenario";
import { ScenarioSliders } from "./ScenarioSliders";
import { ScenarioComparison } from "./ScenarioComparison";
import { ScenarioChart } from "./ScenarioChart";

type ScenarioViewProps = {
  baseInput: CalculationInput;
};

export function ScenarioView({ baseInput }: ScenarioViewProps) {
  const [sliderValues, setSliderValues] = useState({
    interestRateDelta: SCENARIO_SLIDER_DEFAULTS.interestRateDelta,
    vacancyRateDelta: SCENARIO_SLIDER_DEFAULTS.vacancyRateDelta,
    rentDelta: SCENARIO_SLIDER_DEFAULTS.rentDelta,
  });

  const scenarios = generateScenarios(baseInput, {
    interest_rate_delta: sliderValues.interestRateDelta,
    vacancy_rate_delta: sliderValues.vacancyRateDelta,
    rent_delta: sliderValues.rentDelta,
  });

  const handleSliderChange = useCallback((values: typeof sliderValues) => {
    setSliderValues(values);
  }, []);

  return (
    <div className="space-y-6">
      {/* 슬라이더 */}
      <ScenarioSliders values={sliderValues} onChange={handleSliderChange} />

      {/* 3열 비교 카드 */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-(--color-muted)">
          시나리오별 핵심 지표
        </h2>
        <ScenarioComparison scenarios={scenarios} />
      </section>

      {/* 비교 차트 */}
      <ScenarioChart scenarios={scenarios} />
    </div>
  );
}
