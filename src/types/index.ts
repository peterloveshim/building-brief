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
  underground_floors: number; // 지하 층수 (기본값 0)
  building_standard_price: number; // 건물 시가표준액 총액 (원/㎡ × 건축면적)
  usage_type: string;
  built_year: number;
  zoning: string;
  far_limit: number;
  bcr_limit: number;
  official_land_price: number;
  is_favorite: boolean;
  tags: string[];
  owner_type: "individual" | "corporation"; // 소유자 유형 (기본 'individual')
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
  acquisition_tax: number; // 취득세 + 지방세 (취득 4.0% + 교육세 0.4% + 농특세 0.2%)
  brokerage_fee: number; // 중개수수료 (상한 0.9%)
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

export type ScenarioResult = {
  type: ScenarioType;
  label: string;
  params: ScenarioParams;
  output: CalculationOutput;
};

// ── PDF 보고서 데이터 타입 ─────────────────────────────────
export type PDFReportData = {
  property: Property;
  leaseUnits: LeaseUnit[];
  financing?: FinancingCondition;
  saleAssumption: SaleAssumption;
  analysisOutput: CalculationOutput;
  userProfile?: { name: string; contact: string; logoUrl?: string };
};

// ═══════════════════════════════════════════════════════════
// Phase 2: 공공데이터 API 응답 타입
// ═══════════════════════════════════════════════════════════

// ── 건축물대장 (건물 기본정보) ─────────────────────────────
export type BuildingRegisterInfo = {
  floors?: number;
  undergroundFloors?: number;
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
  standardPricePerSqm?: number; // API 원본값: 원/㎡
  standardPriceTotal?: number; // 계산값: 원/㎡ × 건축면적(㎡) = 총액(원)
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

// ═══════════════════════════════════════════════════════════
// Phase 3: 수익률 계산 엔진 타입
// ═══════════════════════════════════════════════════════════

// ── 계산 가정값 (생략 시 법정 기본값 자동 적용) ────────────
// 중개사가 자신의 분석 스타일에 맞게 기본값을 override할 수 있음
// 모든 필드는 optional — 미입력 시 calculation-engine.md 기준 기본값 사용
export type CalculationAssumptions = {
  // 운영 가정
  opexRatio?: number; // 운영비율 (기본 0.25 = 25%)
  vacancyRate?: number; // 시장 공실률 추가 (기본 0)
  depositConversionRate?: number; // 보증금 전환율 (기본 0.055 = 연 5.5%)
  annualCapexAmount?: number; // 연간 자본적 지출 CapEx (기본 0)

  // 취득·매각 비용
  acquisitionTaxRate?: number; // 취득세 합산율 (기본 0.046 = 4.6%)
  brokerageFeeRate?: number; // 매입 중개수수료율 (기본 0.009 = 0.9%)
  saleBrokerageFeeRate?: number; // 매각 중개수수료율 (기본 0.009 = 0.9%)
  loanSetupCostRate?: number; // 대출 부대비용율 (기본 0)
  prepaymentPenaltyRate?: number; // 중도상환수수료율 (기본 0)

  // 세금 가정
  ownerType?: "individual" | "corporation"; // 법인/개인 (기본 'individual')
  isRegistered?: boolean; // 임대사업자 등록 여부 (기본 false)
  aggregationType?: "separate" | "comprehensive"; // 종부세 합산유형 (기본 'separate')
  commercialExpenseRatio?: number; // 상업용 임대소득 경비율 (기본 0.40)
  otherAnnualIncome?: number; // 임대외 타소득 (기본 0, 한계세율 반영용)

  // 법인 전용 가정값 (ownerType === 'corporation'일 때만 사용)
  corporateAnnualInterest?: number; // 연간 대출이자 (미입력 시 대출금액×연이율 자동계산)
  corporateAnnualDepreciation?: number; // 연간 감가상각비 (미입력 시 매수가×건물비율÷40 자동계산)
  corporateMaintCost?: number; // 법인 연간 유지비 — 장부기장료·세무신고비 등 (기본 0)
  isNonBusinessLand?: boolean; // 비사업용 토지 해당 여부 — 양도차익 10% 추가과세 (기본 false)
  isVATRegistered?: boolean; // 일반과세 사업자 등록 — 건물분 매입부가세 환급 (기본 false)
  buildingPortionRatio?: number; // 건물 비율 — VAT·감가상각 계산용 (기본 0.6)

  // 수익률 판단 기준
  discountRate?: number; // NPV 할인율 (기본 0.065 = 6.5%)
  hurdleRate?: number; // 요구수익률, IRR 비교 기준 (기본 없음)
};

// ── 계산 엔진 입력 ─────────────────────────────────────────
export type CalculationInput = {
  property: Property;
  leaseUnits: LeaseUnit[];
  financing: FinancingCondition | undefined;
  saleAssumption: SaleAssumption;
  assumptions?: CalculationAssumptions; // 생략 시 법정 기본값 전체 적용
};

// ── 계산 엔진 출력 ─────────────────────────────────────────
// irr: 수렴 실패 시 -1
// dscr: 대출 없는 경우(loan_amount=0) -1
export type CalculationOutput = {
  cap_rate: number;
  cash_on_cash_return: number;
  irr: number;
  npv: number;
  monthly_cash_flow: number;
  dscr: number;
  annual_cash_flows: CashFlow[];
  tax_details: TaxDetails;
  acquisition_cost: number; // 취득 부대비용 합계 (취득세 + 중개수수료), IRR 초기 투자에 반영됨
};
