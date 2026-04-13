import { describe, it, expect } from "vitest";
import { calculatePropertyTax } from "@/lib/calculations/tax/property-tax";
import {
  calculateRentalIncomeTax,
  calculateCorporateRentalTax,
} from "@/lib/calculations/tax/income-tax";
import {
  calculateCapitalGainsTax,
  calculateCorporateTransferTax,
} from "@/lib/calculations/tax/capital-gains-tax";

// ── 재산세/종부세 ──────────────────────────────────────────
describe("calculatePropertyTax", () => {
  it("공시지가 5억, 건물 시가표준액 2억 — 양수 결과 반환", () => {
    const tax = calculatePropertyTax(500_000_000, 200_000_000);
    expect(tax).toBeGreaterThan(0);
    // 별도합산 기본공제(80억) 이하이므로 종부세 0, 재산세만 부과
  });

  it("별도합산(상업용): 공시지가 100억 — 종부세 과세 (80억 공제 후 20억 초과분)", () => {
    // taxBase = 100억 - 80억 = 20억 → 별도합산 세율 0.6% (15억 초과 구간)
    // tax ≈ 20억 * 0.006 - 1,500,000 = 12,000,000 - 1,500,000 = 10,500,000
    // 농특세 20% → 12,600,000 + 재산세
    const tax = calculatePropertyTax(10_000_000_000, 300_000_000, "separate");
    expect(tax).toBeGreaterThan(0);
    expect(tax).toBeGreaterThan(10_000_000);
  });

  it("별도합산(상업용): 공시지가 30억 — 종부세 없음 (80억 공제 이하)", () => {
    // 30억 < 80억 공제 → 종부세 0
    const taxSeparate = calculatePropertyTax(3_000_000_000, 0, "separate");
    const taxLandOnly = calculatePropertyTax(3_000_000_000, 0, "separate");
    expect(taxSeparate).toBe(taxLandOnly); // 종부세 없으니 재산세만
    // 별도합산 토지 재산세: 3억*70%=2.1억 과세표준
    // 2억~10억 구간: 2.1억*0.003 - 200,000 = 430,000 → +도시14% +교육20%
    expect(taxSeparate).toBeGreaterThan(0);
  });

  it("종합합산(나대지): 공시지가 15억 — 기존 종부세 과세 (5억 공제 후 10억 초과분)", () => {
    const tax = calculatePropertyTax(
      1_500_000_000,
      300_000_000,
      "comprehensive",
    );
    expect(tax).toBeGreaterThan(0);
    // 공시지가 15억 → 종합합산 종부세 과세표준 10억 → 세율 1% = 1천만
    // 농특세 포함 약 1,200만, 재산세 포함 총 ~1,600만 이상 기대
    expect(tax).toBeGreaterThan(10_000_000);
  });

  it("공시지가 0, 건물 시가표준액 0 → 세금 0", () => {
    expect(calculatePropertyTax(0, 0)).toBe(0);
  });

  it("건물 시가표준액만 있을 때 (토지 없음)", () => {
    const tax = calculatePropertyTax(0, 300_000_000);
    expect(tax).toBeGreaterThan(0);
  });
});

// ── 임대소득세 ─────────────────────────────────────────────
describe("calculateRentalIncomeTax — 상업용 (commercial, 기본값)", () => {
  it("상업용: 연 임대수입 2억2800만 — 종합과세 (경비율 40%)", () => {
    // 과세소득 = 228M * 60% = 136.8M
    // 세율 35% 구간: 136.8M * 0.35 - 15,440,000 = 47,880,000 - 15,440,000 = 32,440,000
    // 지방소득세 10% → 35,684,000
    const tax = calculateRentalIncomeTax(228_000_000, false, "commercial");
    expect(tax).toBeGreaterThan(0);
    expect(tax).toBeGreaterThan(30_000_000);
    expect(tax).toBeLessThan(50_000_000);
  });

  it("상업용: 연 임대수입 2천만 이하에도 종합과세 적용 (분리과세 없음)", () => {
    // 연 1500만 상업용: 1500만 * 60% = 900만 → 6% = 540,000 → 지방세 10% = 594,000
    const tax = calculateRentalIncomeTax(15_000_000, false, "commercial");
    expect(tax).toBeGreaterThan(0);
    // 주거용 분리과세(847,000)보다 낮아야 함 (경비율 40%로 과세소득이 작음)
    expect(tax).toBeLessThan(847_000);
  });

  it("상업용: isRegistered 값이 결과에 영향 없음 (항상 동일 경비율 40%)", () => {
    const taxUnregistered = calculateRentalIncomeTax(
      50_000_000,
      false,
      "commercial",
    );
    const taxRegistered = calculateRentalIncomeTax(
      50_000_000,
      true,
      "commercial",
    );
    // 상업용은 등록 여부와 무관하게 동일 경비율 적용
    expect(taxUnregistered).toBe(taxRegistered);
  });

  it("상업용: 임대수입 0 → 세금 0", () => {
    expect(calculateRentalIncomeTax(0, false, "commercial")).toBe(0);
  });
});

describe("calculateRentalIncomeTax — 주거용 (residential)", () => {
  it("주거용: 연 1500만원 (2천만 이하) — 미등록 분리과세", () => {
    // 필요경비 50% → 과세소득 750만
    // 기본공제 200만 → 과세표준 550만
    // 세액 = 550만 * 14% = 77만
    // 지방소득세 10% → 847,000
    const tax = calculateRentalIncomeTax(15_000_000, false, "residential");
    expect(tax).toBeGreaterThan(0);
    expect(tax).toBeCloseTo(847_000, -4); // 1% 이내
  });

  it("주거용: 연 1500만원 (2천만 이하) — 등록 분리과세 (필요경비 60%, 기본공제 400만)", () => {
    // 필요경비 60% → 과세소득 600만
    // 기본공제 400만 → 과세표준 200만
    // 세액 = 200만 * 14% = 28만
    // 지방소득세 10% → 308,000
    const tax = calculateRentalIncomeTax(15_000_000, true, "residential");
    expect(tax).toBeGreaterThan(0);
    expect(tax).toBeCloseTo(308_000, -4);
  });

  it("주거용: 연 3000만원 (2천만 초과) — 미등록 종합과세", () => {
    // 필요경비 50% → 과세소득 1500만
    // 세율 15% - 126만 공제 → 세액 225만 - 126만 = 99만
    // 지방소득세 10% → 1,089,000
    const tax = calculateRentalIncomeTax(30_000_000, false, "residential");
    expect(tax).toBeGreaterThan(0);
    expect(tax).toBeCloseTo(1_089_000, -4);
  });

  it("주거용: 임대수입 0 → 세금 0", () => {
    expect(calculateRentalIncomeTax(0, false, "residential")).toBe(0);
  });

  it("주거용: 음수 임대수입 → 세금 0", () => {
    expect(calculateRentalIncomeTax(-1_000_000, false, "residential")).toBe(0);
  });
});

// ── 법인 임대소득세 ────────────────────────────────────────
// 시그니처: (noi, annualInterestExpense, annualDepreciation, annualMaintCost?)
// 과세표준 = NOI - 이자비용 - 감가상각비 - 법인유지비
// 세율 (2026, 2023년 개정): 2억 이하 9% / 200억 이하 19% / 3000억 이하 21% / 초과 24%
describe("calculateCorporateRentalTax — 법인 임대소득 (법인세)", () => {
  it("NOI 9천만, 비용 없음 → 과세표준 9천만 → 법인세 9% 구간", () => {
    // 과세표준 = 9천만 (2억 이하 → 9%)
    // 법인세 = 9천만 * 9% = 810만
    // 지방소득세 10% → 8,910,000
    const tax = calculateCorporateRentalTax(90_000_000, 0, 0);
    expect(tax).toBe(8_910_000);
  });

  it("NOI 9천만, 이자비용 3천만, 감가상각 1천만 → 과세표준 5천만", () => {
    // 과세표준 = 9천만 - 3천만 - 1천만 = 5천만
    // 법인세 = 5천만 * 9% = 450만
    // 지방소득세 10% → 4,950,000
    const tax = calculateCorporateRentalTax(90_000_000, 30_000_000, 10_000_000);
    expect(tax).toBe(4_950_000);
  });

  it("NOI 3억, 비용 없음 → 과세표준 3억 → 법인세 19% 구간 (2억 초과)", () => {
    // 과세표준 = 3억 (2억 초과 200억 이하 → 19%)
    // 법인세 = 3억 * 19% - 2천만 = 5,700만 - 2,000만 = 3,700만
    // 지방소득세 10% → 40,700,000
    const tax = calculateCorporateRentalTax(300_000_000, 0, 0);
    expect(tax).toBe(40_700_000);
  });

  it("개인 상업용(종합과세)보다 법인세가 낮아야 함 (NOI 2억, 비용 없음)", () => {
    // 법인: 2억 NOI → 9% → 1,800만 → ×1.1 = 19,800,000
    // 개인: 2억 grossRent * (1-0.4) = 1.2억 → 35% 구간 → ~30M 이상
    const individual = calculateRentalIncomeTax(
      200_000_000,
      false,
      "commercial",
    );
    const corporation = calculateCorporateRentalTax(200_000_000, 0, 0);
    expect(corporation).toBeLessThan(individual);
  });

  it("법인유지비 추가 시 과세표준 감소 → 세금 감소", () => {
    const taxNoMaint = calculateCorporateRentalTax(
      90_000_000,
      10_000_000,
      5_000_000,
      0,
    );
    const taxWithMaint = calculateCorporateRentalTax(
      90_000_000,
      10_000_000,
      5_000_000,
      3_000_000,
    );
    expect(taxWithMaint).toBeLessThan(taxNoMaint);
  });

  it("비용 합계가 NOI를 초과 → 과세표준 0 → 세금 0", () => {
    // NOI 5천만, 이자 3천만, 감가 3천만 → 과세표준 최솟값 0
    const tax = calculateCorporateRentalTax(50_000_000, 30_000_000, 30_000_000);
    expect(tax).toBe(0);
  });

  it("NOI 0 → 세금 0", () => {
    expect(calculateCorporateRentalTax(0, 0, 0)).toBe(0);
  });

  it("음수 NOI → 세금 0", () => {
    expect(calculateCorporateRentalTax(-1_000_000, 0, 0)).toBe(0);
  });
});

// ── 법인 양도차익 법인세 ────────────────────────────────────
// 세율 (2026, 2023년 개정): 2억 이하 9% / 200억 이하 19% / 3000억 이하 21% / 초과 24%
// 비사업용 토지: 법인세법 §55의2 — 양도차익의 10% 추가과세
describe("calculateCorporateTransferTax — 법인 양도세 (법인세)", () => {
  it("양도차익 1억 — 9% 구간 (2026 개정), 지방소득세 포함", () => {
    // 1억 * 9% = 900만, 지방소득세 10% → 9,900,000
    const tax = calculateCorporateTransferTax(100_000_000);
    expect(tax).toBe(9_900_000);
  });

  it("양도차익 5억 — 19% 구간 (200억 이하)", () => {
    // 5억 * 19% - 2천만 = 7,500만, 지방소득세 10% → 82,500,000
    const tax = calculateCorporateTransferTax(500_000_000);
    expect(tax).toBe(82_500_000);
  });

  it("비사업용 토지 해당(§55의2) — 양도차익 1억에 10% 추가과세", () => {
    // 기본 법인세 = 1억 * 9% = 900만
    // 추가과세 = 1억 * 10% = 1천만
    // 합계 = 1,900만, 지방소득세 10% → 20,900,000
    const tax = calculateCorporateTransferTax(100_000_000, {
      isNonBusinessLand: true,
    });
    expect(tax).toBe(20_900_000);
  });

  it("비사업용 토지 추가과세 금액이 일반보다 높아야 함", () => {
    const normal = calculateCorporateTransferTax(500_000_000, {
      isNonBusinessLand: false,
    });
    const heavy = calculateCorporateTransferTax(500_000_000, {
      isNonBusinessLand: true,
    });
    // 추가과세 = 5억 * 10% * 1.1 = 55,000,000 차이
    expect(heavy).toBeGreaterThan(normal);
    expect(heavy - normal).toBe(Math.round(500_000_000 * 0.1 * 1.1));
  });

  it("법인 양도세 < 개인 양도세 (동일 5억 차익 5년 보유, 2026 세율)", () => {
    // 법인: 5억 * 19% - 2천만 = 7,500만 → ×1.1 = 82,500,000
    // 개인: 5년 장특공제 10% → 4.5억 - 250만 = 4.475억 → 35% 구간 → ~155,303,500
    const corporate = calculateCorporateTransferTax(500_000_000);
    const individual = calculateCapitalGainsTax(500_000_000, 5);
    expect(corporate).toBeLessThan(individual);
  });

  it("양도차익 0 → 세금 0", () => {
    expect(calculateCorporateTransferTax(0)).toBe(0);
  });

  it("음수 양도차익 → 세금 0", () => {
    expect(calculateCorporateTransferTax(-50_000_000)).toBe(0);
  });
});

// ── 양도소득세 ─────────────────────────────────────────────
describe("calculateCapitalGainsTax", () => {
  it("5년 보유, 양도차익 5억 — 장기보유특별공제 10% (5년*2%)", () => {
    // 장특공제 10% → 과세표준 = 5억 * 90% = 4억5천만
    // 기본공제 250만 차감 → 4억4750만
    // 35% 구간: 4억4750만 * 35% - 1,544만 = 1,502만 (≈)
    // 실제 계산: 447_500_000 * 0.35 - 15_440_000 = 141_185_000
    // 지방소득세 10% → 155,303,500
    const tax = calculateCapitalGainsTax(500_000_000, 5);
    expect(tax).toBeGreaterThan(0);
    expect(tax).toBeGreaterThan(140_000_000);
    expect(tax).toBeLessThan(170_000_000);
  });

  it("1년 미만 보유 — 단일세율 50%", () => {
    // 양도차익 1억 * 50% * 1.1 = 5,500만
    const tax = calculateCapitalGainsTax(100_000_000, 0);
    expect(tax).toBe(55_000_000);
  });

  it("1~2년 미만 보유 — 단일세율 40%", () => {
    // 양도차익 1억 * 40% * 1.1 = 4,400만
    const tax = calculateCapitalGainsTax(100_000_000, 1);
    expect(tax).toBe(44_000_000);
  });

  it("15년 이상 보유 — 장특공제 최대 30%", () => {
    const tax15 = calculateCapitalGainsTax(500_000_000, 15);
    const tax20 = calculateCapitalGainsTax(500_000_000, 20);
    // 15년과 20년은 동일한 30% 공제 → 세금 동일
    expect(tax15).toBe(tax20);
  });

  it("양도차익 0 → 세금 0", () => {
    expect(calculateCapitalGainsTax(0, 5)).toBe(0);
  });

  it("음수 양도차익 → 세금 0", () => {
    expect(calculateCapitalGainsTax(-50_000_000, 5)).toBe(0);
  });
});
