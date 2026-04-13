import type {
  CalculationAssumptions,
  RepaymentMethod,
  SalePriceMethod,
} from "@/types";

// ── 위저드 단계 ────────────────────────────────────────────
export type WizardStep = 0 | 1 | 2 | 3 | 4 | 5;

// ── Step0: 소유자 유형 선택 ────────────────────────────────
export type Step0FormValues = {
  owner_type: "individual" | "corporation";
};

// ── Step1: 매물 기본정보 ───────────────────────────────────
export type Step1FormValues = {
  address: string;
  purchase_price: number;
  land_area: number;
  building_area: number;
  floors: number;
  underground_floors?: number;
  building_standard_price?: number;
  usage_type?: string;
  built_year?: number;
  zoning?: string;
  far_limit?: number;
  bcr_limit?: number;
  official_land_price?: number;
};

// ── Step2: 임대 현황 ────────────────────────────────────────
export type LeaseUnitFormValues = {
  floor: number;
  unit_number: string;
  area: number;
  monthly_rent: number;
  deposit: number;
  is_vacant: boolean;
};

export type Step2FormValues = {
  units: LeaseUnitFormValues[];
};

// ── Step3: 금융 조건 ────────────────────────────────────────
export type Step3FormValues = {
  equity: number;
  loan_amount: number;
  interest_rate: number;
  loan_term_months: number;
  grace_period_months: number;
  repayment_method: RepaymentMethod;
};

// ── Step4: 매각 가정 ────────────────────────────────────────
export type Step4FormValues = {
  holding_period_years: number;
  sale_price_method: SalePriceMethod;
  annual_growth_rate?: number;
  exit_cap_rate?: number;
  manual_sale_price?: number;
};

// ── Step5: 계산 가정값 (CalculationAssumptions 폼 버전) ──────
export type Step5FormValues = CalculationAssumptions;

// ── 가정값 템플릿 (localStorage 저장) ──────────────────────
export type AssumptionTemplate = {
  id: string;
  name: string;
  data: Step5FormValues;
  createdAt: string;
};

// ── 위저드 전체 상태 ────────────────────────────────────────
export type WizardState = {
  currentStep: WizardStep;
  propertyId: string | null;
  step0Data: Step0FormValues | null;
  step1Data: Step1FormValues | null;
  step2Data: Step2FormValues | null;
  step3Data: Step3FormValues | null;
  step4Data: Step4FormValues | null;
  step5Data: Step5FormValues | null;
  isSaving: boolean;
};
