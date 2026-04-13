"use server";

import { createClient } from "@/lib/supabase/server";
import type {
  Property,
  LeaseUnit,
  FinancingCondition,
  SaleAssumption,
  AnalysisResult,
  CalculationAssumptions,
} from "@/types";
import type { AssumptionTemplate } from "@/components/wizard/types";

// ── 응답 헬퍼 타입 ─────────────────────────────────────────
type ActionSuccess<T> = { data: T };
type ActionError = { error: string };
type ActionResult<T> = ActionSuccess<T> | ActionError;

// ── PropertyWithAnalysis ───────────────────────────────────
export type PropertyWithAnalysis = Property & {
  analysis: Pick<
    AnalysisResult,
    "cap_rate" | "irr" | "cash_on_cash_return"
  > | null;
};

// ── 매물 생성 ──────────────────────────────────────────────
type PropertyCreateInput = Partial<
  Omit<
    Property,
    "id" | "user_id" | "is_favorite" | "tags" | "created_at" | "updated_at"
  >
>;

export async function createProperty(
  data?: PropertyCreateInput,
): Promise<ActionResult<{ id: string }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { data: created, error } = await supabase
    .from("properties")
    .insert({
      user_id: user.id,
      address: data?.address ?? "",
      purchase_price: data?.purchase_price ?? 0,
      land_area: data?.land_area ?? 0,
      building_area: data?.building_area ?? 0,
      floors: data?.floors ?? 1,
      underground_floors: data?.underground_floors ?? 0,
      building_standard_price: data?.building_standard_price ?? 0,
      usage_type: data?.usage_type ?? null,
      built_year: data?.built_year ?? null,
      zoning: data?.zoning ?? null,
      far_limit: data?.far_limit ?? null,
      bcr_limit: data?.bcr_limit ?? null,
      official_land_price: data?.official_land_price ?? null,
      owner_type: data?.owner_type ?? "individual",
      is_favorite: false,
      tags: [],
    })
    .select("id")
    .single();

  if (error || !created) return { error: "매물 생성 중 오류가 발생했습니다." };

  return { data: { id: created.id } };
}

// ── 매물 수정 ──────────────────────────────────────────────
export async function updateProperty(
  id: string,
  data: PropertyCreateInput,
): Promise<ActionResult<{ success: true }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("properties")
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "매물 수정 중 오류가 발생했습니다." };

  return { data: { success: true } };
}

// ── 매물 목록 조회 ─────────────────────────────────────────
export async function getProperties(): Promise<
  ActionResult<PropertyWithAnalysis[]>
> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { data: properties, error } = await supabase
    .from("properties")
    .select("*, analysis_results(cap_rate, irr, cash_on_cash_return)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return { error: "매물 목록 조회 중 오류가 발생했습니다." };

  // lazy creation으로 인해 DB에 저장된 매물은 이미 Step 1 완료(주소+매수가 유효) 상태
  const result: PropertyWithAnalysis[] = (properties ?? []).map((p) => {
    // property_id에 UNIQUE 제약이 생긴 후 PostgREST는 1:1 관계를
    // 배열이 아닌 단일 객체(또는 null)로 반환한다.
    // 구버전 배열 응답과 신버전 객체 응답 모두 호환 처리.
    const raw = p.analysis_results as
      | Pick<AnalysisResult, "cap_rate" | "irr" | "cash_on_cash_return">
      | Pick<AnalysisResult, "cap_rate" | "irr" | "cash_on_cash_return">[]
      | null;
    const analysis = Array.isArray(raw)
      ? raw.length > 0
        ? raw[0]
        : null
      : (raw ?? null);
    const { analysis_results: _, ...prop } = p;
    return {
      ...(prop as Property),
      analysis,
    };
  });

  return { data: result };
}

// ── 위저드 진행 단계 파악 ────────────────────────────────────
// 각 스텝 데이터 존재 여부로 다음 진행할 스텝 번호(2~5)를 반환
// 분석 결과까지 있으면 null 반환 (결과 페이지로 이동)
export async function getNextWizardStep(
  propertyId: string,
): Promise<ActionResult<{ nextStep: 2 | 3 | 4 | 5 | null }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  // 4개 테이블을 병렬 조회 (카운트만 확인)
  const [leaseRes, financingRes, saleRes, analysisRes] = await Promise.all([
    supabase
      .from("lease_units")
      .select("id")
      .eq("property_id", propertyId)
      .limit(1),
    supabase
      .from("financing_conditions")
      .select("id")
      .eq("property_id", propertyId)
      .limit(1),
    supabase
      .from("sale_assumptions")
      .select("id")
      .eq("property_id", propertyId)
      .limit(1),
    supabase
      .from("analysis_results")
      .select("id")
      .eq("property_id", propertyId)
      .limit(1),
  ]);

  if (analysisRes.data && analysisRes.data.length > 0)
    return { data: { nextStep: null } };
  if (!saleRes.data || saleRes.data.length === 0) {
    if (!financingRes.data || financingRes.data.length === 0) {
      if (!leaseRes.data || leaseRes.data.length === 0)
        return { data: { nextStep: 2 } };
      return { data: { nextStep: 3 } };
    }
    return { data: { nextStep: 4 } };
  }
  return { data: { nextStep: 5 } };
}

// ── 단일 매물 조회 ─────────────────────────────────────────
export async function getProperty(id: string): Promise<ActionResult<Property>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) return { error: "매물을 찾을 수 없습니다." };

  return { data: data as Property };
}

// ── 매물 삭제 ──────────────────────────────────────────────
export async function deleteProperty(
  id: string,
): Promise<ActionResult<{ success: true }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("properties")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "매물 삭제 중 오류가 발생했습니다." };

  return { data: { success: true } };
}

// ── 전체 매물 삭제 ────────────────────────────────────────
export async function deleteAllProperties(): Promise<
  ActionResult<{ success: true }>
> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("properties")
    .delete()
    .eq("user_id", user.id);

  if (error) return { error: "전체 삭제 중 오류가 발생했습니다." };

  return { data: { success: true } };
}

// ── 즐겨찾기 토글 ──────────────────────────────────────────
export async function toggleFavorite(
  id: string,
): Promise<ActionResult<{ is_favorite: boolean }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  // 현재 상태 조회
  const { data: current, error: fetchError } = await supabase
    .from("properties")
    .select("is_favorite")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !current) return { error: "매물을 찾을 수 없습니다." };

  const newValue = !current.is_favorite;

  const { error } = await supabase
    .from("properties")
    .update({ is_favorite: newValue, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "즐겨찾기 변경 중 오류가 발생했습니다." };

  return { data: { is_favorite: newValue } };
}

// ── 태그 수정 ──────────────────────────────────────────────
export async function updateTags(
  id: string,
  tags: string[],
): Promise<ActionResult<{ success: true }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("properties")
    .update({ tags, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: "태그 수정 중 오류가 발생했습니다." };

  return { data: { success: true } };
}

// ═══════════════════════════════════════════════════════════
// 임대 호실
// ═══════════════════════════════════════════════════════════

type LeaseUnitInput = Omit<LeaseUnit, "id" | "property_id">;

// ── 임대 호실 일괄 저장 (기존 삭제 후 재삽입) ─────────────
export async function saveLeaseUnits(
  propertyId: string,
  units: LeaseUnitInput[],
): Promise<ActionResult<{ success: true }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  // 기존 호실 삭제
  const { error: deleteError } = await supabase
    .from("lease_units")
    .delete()
    .eq("property_id", propertyId);

  if (deleteError)
    return { error: "임대 데이터 초기화 중 오류가 발생했습니다." };

  if (units.length === 0) return { data: { success: true } };

  const rows = units.map((u) => ({ ...u, property_id: propertyId }));

  const { error } = await supabase.from("lease_units").insert(rows);

  if (error) return { error: "임대 데이터 저장 중 오류가 발생했습니다." };

  return { data: { success: true } };
}

// ── 임대 호실 조회 ─────────────────────────────────────────
export async function getLeaseUnits(
  propertyId: string,
): Promise<ActionResult<LeaseUnit[]>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { data, error } = await supabase
    .from("lease_units")
    .select("*")
    .eq("property_id", propertyId)
    .order("floor", { ascending: true });

  if (error) return { error: "임대 데이터 조회 중 오류가 발생했습니다." };

  return { data: (data ?? []) as LeaseUnit[] };
}

// ═══════════════════════════════════════════════════════════
// 금융 조건
// ═══════════════════════════════════════════════════════════

type FinancingInput = Omit<FinancingCondition, "id" | "property_id">;

// ── 금융 조건 저장 (upsert) ────────────────────────────────
export async function saveFinancingCondition(
  propertyId: string,
  data: FinancingInput,
): Promise<ActionResult<{ success: true }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("financing_conditions")
    .upsert(
      { ...data, property_id: propertyId },
      { onConflict: "property_id" },
    );

  if (error) return { error: "금융 조건 저장 중 오류가 발생했습니다." };

  return { data: { success: true } };
}

// ── 금융 조건 조회 ─────────────────────────────────────────
export async function getFinancingCondition(
  propertyId: string,
): Promise<ActionResult<FinancingCondition | null>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { data, error } = await supabase
    .from("financing_conditions")
    .select("*")
    .eq("property_id", propertyId)
    .single();

  if (error && error.code !== "PGRST116") {
    return { error: "금융 조건 조회 중 오류가 발생했습니다." };
  }

  return { data: (data as FinancingCondition) ?? null };
}

// ═══════════════════════════════════════════════════════════
// 매각 가정
// ═══════════════════════════════════════════════════════════

type SaleAssumptionInput = Omit<SaleAssumption, "id" | "property_id">;

// ── 매각 가정 저장 (upsert) ────────────────────────────────
export async function saveSaleAssumption(
  propertyId: string,
  data: SaleAssumptionInput,
): Promise<ActionResult<{ success: true }>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { error } = await supabase
    .from("sale_assumptions")
    .upsert(
      { ...data, property_id: propertyId },
      { onConflict: "property_id" },
    );

  if (error) return { error: "매각 가정 저장 중 오류가 발생했습니다." };

  return { data: { success: true } };
}

// ── 매각 가정 조회 ─────────────────────────────────────────
export async function getSaleAssumption(
  propertyId: string,
): Promise<ActionResult<SaleAssumption | null>> {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) return { error: "로그인이 필요합니다." };

  const { data, error } = await supabase
    .from("sale_assumptions")
    .select("*")
    .eq("property_id", propertyId)
    .single();

  if (error && error.code !== "PGRST116") {
    return { error: "매각 가정 조회 중 오류가 발생했습니다." };
  }

  return { data: (data as SaleAssumption) ?? null };
}

// ═══════════════════════════════════════════════════════════
// 계산 가정값 (Phase 7 전: localStorage 사용, stub 구현)
// ═══════════════════════════════════════════════════════════

// Phase 7 전까지 DB 저장 없이 클라이언트 localStorage에서 관리
// Server Action은 stub으로 success만 반환
export async function saveAnalysisAssumptions(
  _propertyId: string,
  _assumptions: CalculationAssumptions,
): Promise<ActionResult<{ success: true }>> {
  return { data: { success: true } };
}

// ── 가정값 템플릿 조회 (Phase 7 전: 빈 배열 반환) ──────────
export async function getAssumptionTemplates(): Promise<
  ActionResult<AssumptionTemplate[]>
> {
  return { data: [] };
}
