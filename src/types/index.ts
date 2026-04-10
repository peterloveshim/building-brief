// ── 구독 티어 ──────────────────────────────────────────────
export type SubscriptionTier = "free" | "pro" | "team";

// ── 상환 방식 ──────────────────────────────────────────────
export type RepaymentMethod = "equal_principal" | "equal_payment" | "bullet";

// ── 매각가 가정 방식 ───────────────────────────────────────
export type SalePriceMethod = "annual_growth_rate" | "exit_cap_rate" | "manual";

// ── 구독 상태 ──────────────────────────────────────────────
export type SubscriptionStatus = "active" | "cancelled" | "expired";

// ── User (사용자) ──────────────────────────────────────────
export type User = {
  id: string;
  email: string;
  subscription_tier: SubscriptionTier;
  monthly_analysis_count: number;
  created_at: string;
};

// ── Property (매물) ────────────────────────────────────────
export type Property = {
  id: string;
  user_id: string;
  address: string;
  purchase_price: number;
  land_area: number;
  building_area: number;
  floors: number;
  usage_type: string;
  built_year: number;
  zoning: string;
  far_limit: number;
  bcr_limit: number;
  official_land_price: number;
  is_favorite: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
};

// ── LeaseUnit (임대 호실) ──────────────────────────────────
export type LeaseUnit = {
  id: string;
  property_id: string;
  floor: number;
  unit_number: string;
  area: number;
  monthly_rent: number;
  deposit: number;
  is_vacant: boolean;
};

// ── FinancingCondition (금융 조건) ─────────────────────────
export type FinancingCondition = {
  id: string;
  property_id: string;
  equity: number;
  loan_amount: number;
  interest_rate: number;
  loan_term_months: number;
  grace_period_months: number;
  repayment_method: RepaymentMethod;
};

// ── SaleAssumption (매각 가정) ─────────────────────────────
export type SaleAssumption = {
  id: string;
  property_id: string;
  holding_period_years: number;
  sale_price_method: SalePriceMethod;
  annual_growth_rate: number;
  exit_cap_rate: number;
  manual_sale_price: number;
};

// ── 연도별 현금흐름 ────────────────────────────────────────
export type CashFlow = {
  year: number;
  gross_rental_income: number;
  vacancy_loss: number;
  operating_expenses: number;
  net_operating_income: number;
  debt_service: number;
  net_cash_flow: number;
};

// ── 세금 내역 ──────────────────────────────────────────────
export type TaxDetails = {
  property_tax: number;
  rental_income_tax: number;
  transfer_tax: number;
  total_tax: number;
};

// ── AnalysisResult (분석 결과) ─────────────────────────────
export type AnalysisResult = {
  id: string;
  property_id: string;
  cap_rate: number;
  cash_on_cash_return: number;
  irr: number;
  npv: number;
  monthly_cash_flow: number;
  dscr: number;
  annual_cash_flows: CashFlow[];
  tax_details: TaxDetails;
  calculated_at: string;
};

// ── Subscription (구독) ────────────────────────────────────
export type Subscription = {
  id: string;
  user_id: string;
  tier: SubscriptionTier;
  status: SubscriptionStatus;
};

// ── 시나리오 타입 ──────────────────────────────────────────
export type ScenarioType = "bear" | "base" | "bull";

export type ScenarioParams = {
  type: ScenarioType;
  label: string;
  interest_rate_delta: number;
  vacancy_rate_delta: number;
  rent_delta: number;
};

// ═══════════════════════════════════════════════════════════
// Phase 2: 공공데이터 API 응답 타입
// ═══════════════════════════════════════════════════════════

// ── 건축물대장 (건물 기본정보) ─────────────────────────────
export type BuildingRegisterInfo = {
  floors?: number;
  totalArea?: number;
  mainUsage?: string;
  builtYear?: number;
  address?: string;
};

// ── 토지대장 (토지 기본정보) ──────────────────────────────
export type LandRegisterInfo = {
  landArea?: number;
  landCategory?: string;
  address?: string;
};

// ── 개별공시지가 ───────────────────────────────────────────
export type LandPriceInfo = {
  officialLandPrice?: number;
  priceYear?: number;
};

// ── 건물 시가표준액 ────────────────────────────────────────
export type BuildingStandardPriceInfo = {
  standardPrice?: number;
};

// ── 용도지역/지구 ──────────────────────────────────────────
export type ZoningInfo = {
  zoningType?: string;
  farLimit?: number;
  bcrLimit?: number;
};

// ── 실거래가 항목 ──────────────────────────────────────────
export type RealTransactionItem = {
  price: number;
  area: number;
  floor?: number;
  contractDate: string;
  buildingType?: string;
};

// ── 임대차 실거래가 항목 ───────────────────────────────────
export type LeaseTransactionItem = {
  deposit?: number;
  monthlyRent: number;
  area: number;
  contractDate: string;
};

// ── 지오코딩 결과 ──────────────────────────────────────────
export type GeocodingResult = {
  lat: number;
  lng: number;
  roadAddress?: string;
  jibunAddress?: string;
};

// ── 건물 자동 채움 결과 (부분 응답 허용) ──────────────────
export type BuildingAutofillResult = {
  building?: BuildingRegisterInfo;
  land?: LandRegisterInfo;
  landPrice?: LandPriceInfo;
  zoning?: ZoningInfo;
  standardPrice?: BuildingStandardPriceInfo;
  geocoding?: GeocodingResult;
};

// ── 주변 실거래가 조회 결과 ────────────────────────────────
export type NearbyTransactionResult = {
  realTransactions: RealTransactionItem[];
  leaseTransactions: LeaseTransactionItem[];
  geocoding?: GeocodingResult;
};

// ── 공공 API 에러 ──────────────────────────────────────────
export type PublicApiError = {
  api: string;
  message: string;
  code?: string;
};
