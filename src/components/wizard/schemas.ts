import { z } from "zod";
import type { Step5FormValues } from "./types";

// ── Step0: 소유자 유형 선택 ────────────────────────────────
export const Step0Schema = z.object({
  owner_type: z.enum(["individual", "corporation"] as const, {
    error: "소유자 유형을 선택하세요",
  }),
});

// ── Step1: 매물 기본정보 ───────────────────────────────────
export const Step1Schema = z.object({
  address: z.string().min(1, "주소를 입력하세요"),
  purchase_price: z
    .number("매수가를 입력하세요")
    .positive("매수가는 0보다 커야 합니다"),
  land_area: z.number("토지면적을 입력하세요").min(0, "0 이상이어야 합니다"),
  building_area: z
    .number("건물면적을 입력하세요")
    .min(0, "0 이상이어야 합니다"),
  floors: z
    .number("층수를 입력하세요")
    .int("정수여야 합니다")
    .min(1, "1층 이상이어야 합니다"),
  underground_floors: z
    .number()
    .int("정수여야 합니다")
    .min(0, "0 이상이어야 합니다")
    .optional(),
  building_standard_price: z.number().min(0).optional(),
  usage_type: z.string().optional(),
  built_year: z.number().int().min(1900).max(2030).optional(),
  zoning: z.string().optional(),
  far_limit: z.number().min(0).optional(),
  bcr_limit: z.number().min(0).optional(),
  official_land_price: z.number().min(0).optional(),
});

// ── Step2: 임대 현황 ────────────────────────────────────────
export const LeaseUnitSchema = z.object({
  floor: z
    .number("층을 입력하세요")
    .int("정수여야 합니다")
    .refine(
      (n) => n !== 0,
      "0층은 없습니다 (지하층은 음수로 입력: -1 = 지하 1층)",
    ),
  unit_number: z.string().min(1, "호수를 입력하세요"),
  area: z.number("면적을 입력하세요").min(0, "0 이상이어야 합니다"),
  monthly_rent: z.number("월세를 입력하세요").min(0, "0 이상이어야 합니다"),
  deposit: z.number("보증금을 입력하세요").min(0, "0 이상이어야 합니다"),
  is_vacant: z.boolean(),
});

export const Step2Schema = z.object({
  units: z
    .array(LeaseUnitSchema)
    .min(1, "최소 1개 이상의 임대 호실이 필요합니다"),
});

// ── Step3: 금융 조건 ────────────────────────────────────────
export const Step3Schema = z.object({
  equity: z
    .number("자기자본을 입력하세요")
    .positive("자기자본은 0보다 커야 합니다"),
  loan_amount: z.number("대출금액을 입력하세요").min(0, "0 이상이어야 합니다"),
  interest_rate: z
    .number("금리를 입력하세요")
    .min(0, "0 이상이어야 합니다")
    .max(1, "1 이하여야 합니다 (예: 0.045 = 4.5%)"),
  loan_term_months: z
    .number("대출만기를 입력하세요")
    .int("정수여야 합니다")
    .min(1, "1개월 이상이어야 합니다")
    .max(600, "600개월 이하여야 합니다"),
  grace_period_months: z
    .number("거치기간을 입력하세요")
    .int("정수여야 합니다")
    .min(0, "0 이상이어야 합니다"),
  repayment_method: z.enum(
    ["equal_principal", "equal_payment", "bullet"] as const,
    {
      error: "상환방식을 선택하세요",
    },
  ),
});

// ── Step4: 매각 가정 ────────────────────────────────────────
export const Step4Schema = z
  .object({
    holding_period_years: z
      .number("보유기간을 입력하세요")
      .int("정수여야 합니다")
      .min(1, "1년 이상이어야 합니다")
      .max(30, "30년 이하여야 합니다"),
    sale_price_method: z.enum(
      ["annual_growth_rate", "exit_cap_rate", "manual"] as const,
      {
        error: "매각가 가정 방식을 선택하세요",
      },
    ),
    annual_growth_rate: z.number().min(0).max(1).optional(),
    exit_cap_rate: z.number().min(0).max(1).optional(),
    manual_sale_price: z.number().positive().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.sale_price_method === "annual_growth_rate" &&
      data.annual_growth_rate === undefined
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "연평균 상승률을 입력하세요",
        path: ["annual_growth_rate"],
      });
    }
    if (
      data.sale_price_method === "exit_cap_rate" &&
      data.exit_cap_rate === undefined
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Exit Cap Rate를 입력하세요",
        path: ["exit_cap_rate"],
      });
    }
    if (data.sale_price_method === "manual" && !data.manual_sale_price) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "예상 매각가를 입력하세요",
        path: ["manual_sale_price"],
      });
    }
  });

// ── Step5: 계산 가정값 (모두 optional, 미입력 시 법정 기본값) ──
export const Step5Schema = z.object({
  // 운영 가정
  opexRatio: z.number().min(0).max(1).optional(),
  vacancyRate: z.number().min(0).max(1).optional(),
  depositConversionRate: z.number().min(0).max(1).optional(),
  annualCapexAmount: z.number().min(0).optional(),
  // 취득·매각 비용
  acquisitionTaxRate: z.number().min(0).max(0.1).optional(),
  brokerageFeeRate: z.number().min(0).max(0.02).optional(),
  saleBrokerageFeeRate: z.number().min(0).max(0.02).optional(),
  loanSetupCostRate: z.number().min(0).max(0.05).optional(),
  prepaymentPenaltyRate: z.number().min(0).max(0.05).optional(),
  // 세금 가정
  ownerType: z.enum(["individual", "corporation"] as const).optional(),
  isRegistered: z.boolean().optional(),
  aggregationType: z.enum(["separate", "comprehensive"] as const).optional(),
  commercialExpenseRatio: z.number().min(0).max(1).optional(),
  otherAnnualIncome: z.number().min(0).optional(),
  // 법인 전용 가정값
  corporateAnnualInterest: z.number().min(0).optional(),
  corporateAnnualDepreciation: z.number().min(0).optional(),
  corporateMaintCost: z.number().min(0).optional(),
  isNonBusinessLand: z.boolean().optional(),
  isVATRegistered: z.boolean().optional(),
  buildingPortionRatio: z.number().min(0).max(1).optional(),
  // 수익률 판단
  discountRate: z.number().min(0).max(0.5).optional(),
  hurdleRate: z.number().min(0).max(0.5).optional(),
});

// ── 법정 기본값 상수 ────────────────────────────────────────
// calculation-engine.md 기준
export const DEFAULT_ASSUMPTIONS: Required<
  Omit<
    Step5FormValues,
    "hurdleRate" | "corporateAnnualInterest" | "corporateAnnualDepreciation"
  >
> & {
  hurdleRate?: number;
  corporateAnnualInterest?: number;
  corporateAnnualDepreciation?: number;
} = {
  opexRatio: 0.25,
  vacancyRate: 0,
  depositConversionRate: 0.055,
  annualCapexAmount: 0,
  acquisitionTaxRate: 0.046,
  brokerageFeeRate: 0.009,
  saleBrokerageFeeRate: 0.009,
  loanSetupCostRate: 0,
  prepaymentPenaltyRate: 0,
  ownerType: "individual",
  isRegistered: false,
  aggregationType: "separate",
  commercialExpenseRatio: 0.4,
  otherAnnualIncome: 0,
  corporateAnnualInterest: undefined,
  corporateAnnualDepreciation: undefined,
  corporateMaintCost: 0,
  isNonBusinessLand: false,
  isVATRegistered: false,
  buildingPortionRatio: 0.6,
  discountRate: 0.065,
  hurdleRate: undefined,
};

// ── 타입 추출 ──────────────────────────────────────────────
export type Step1Schema = z.infer<typeof Step1Schema>;
export type Step2Schema = z.infer<typeof Step2Schema>;
export type Step3Schema = z.infer<typeof Step3Schema>;
export type Step4Schema = z.infer<typeof Step4Schema>;
export type Step5Schema = z.infer<typeof Step5Schema>;
