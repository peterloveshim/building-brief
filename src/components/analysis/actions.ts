"use server";

import { createClient } from "@/lib/supabase/server";
import { calculateAnalysis } from "@/lib/calculations/index";
import type { AnalysisResult, CalculationInput } from "@/types";
import type { AssumptionTemplate } from "@/components/wizard/types";

// ── 응답 타입 ───────────────────────────────────────────────
type AnalysisActionResult = { data: AnalysisResult } | { error: string };

// ── 분석 실행 ───────────────────────────────────────────────
export async function runAnalysis(
  propertyId: string,
): Promise<AnalysisActionResult> {
  const supabase = await createClient();

  // 인증 확인
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "로그인이 필요합니다." };
  }

  // 매물 정보 조회
  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("*")
    .eq("id", propertyId)
    .single();

  if (propertyError || !property) {
    return { error: "매물 정보를 찾을 수 없습니다." };
  }

  // 임대 호실 조회
  const { data: leaseUnits, error: leaseError } = await supabase
    .from("lease_units")
    .select("*")
    .eq("property_id", propertyId);

  if (leaseError) {
    return { error: "임대 데이터 조회 중 오류가 발생했습니다." };
  }

  if (!leaseUnits || leaseUnits.length === 0) {
    return { error: "임대 데이터가 없습니다." };
  }

  // 금융 조건 조회 (없어도 계속 진행)
  const { data: financingData } = await supabase
    .from("financing_conditions")
    .select("*")
    .eq("property_id", propertyId)
    .single();

  // 매각 가정 조회
  const { data: saleAssumption, error: saleError } = await supabase
    .from("sale_assumptions")
    .select("*")
    .eq("property_id", propertyId)
    .single();

  if (saleError || !saleAssumption) {
    return { error: "매각 가정 데이터를 찾을 수 없습니다." };
  }

  // 계산 실행 (Supabase null 필드를 내부 타입으로 매핑)
  const input: CalculationInput = {
    property: {
      ...property,
      underground_floors: property.underground_floors ?? 0,
      building_standard_price: property.building_standard_price ?? 0,
      usage_type: property.usage_type ?? "",
      built_year: property.built_year ?? 0,
      zoning: property.zoning ?? "",
      far_limit: property.far_limit ?? 0,
      bcr_limit: property.bcr_limit ?? 0,
      official_land_price: property.official_land_price ?? 0,
      owner_type:
        (property.owner_type as "individual" | "corporation") ?? "individual",
    },
    leaseUnits,
    financing: financingData ?? undefined,
    saleAssumption,
  };

  const output = calculateAnalysis(input);

  // analysis_results upsert (property_id 기준)
  const { data: saved, error: saveError } = await supabase
    .from("analysis_results")
    .upsert(
      {
        property_id: propertyId,
        cap_rate: output.cap_rate,
        cash_on_cash_return: output.cash_on_cash_return,
        irr: output.irr,
        npv: Math.round(output.npv),
        monthly_cash_flow: Math.round(output.monthly_cash_flow),
        dscr: output.dscr,
        annual_cash_flows: output.annual_cash_flows,
        tax_details: output.tax_details,
        calculated_at: new Date().toISOString(),
      },
      { onConflict: "property_id" },
    )
    .select()
    .single();

  if (saveError || !saved) {
    return { error: "분석 결과 저장 중 오류가 발생했습니다." };
  }

  return { data: saved as AnalysisResult };
}

// ── 분석 결과 조회 ─────────────────────────────────────────
export async function getAnalysisResult(
  propertyId: string,
): Promise<{ data: AnalysisResult | null } | { error: string }> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "로그인이 필요합니다." };
  }

  const { data, error } = await supabase
    .from("analysis_results")
    .select("*")
    .eq("property_id", propertyId)
    .single();

  if (error && error.code !== "PGRST116") {
    // PGRST116: 결과 없음 (정상 케이스)
    return { error: "분석 결과 조회 중 오류가 발생했습니다." };
  }

  return { data: (data as AnalysisResult) ?? null };
}

// ── 가정값 템플릿 조회 (Phase 7 전: 빈 배열 반환) ──────────
// 클라이언트는 localStorage(useAssumptionTemplateStore)에서 직접 읽음
export async function getAssumptionTemplates(): Promise<
  | {
      data: AssumptionTemplate[];
    }
  | { error: string }
> {
  return { data: [] };
}
