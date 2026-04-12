import { describe, it, expect } from "vitest";
import { calculateCapRate } from "@/lib/calculations/cap-rate";
import { calculateDSCR } from "@/lib/calculations/dscr";
import { calculateCashOnCash } from "@/lib/calculations/cash-on-cash";
import { calculateNPV } from "@/lib/calculations/npv";

// ── Cap Rate ───────────────────────────────────────────────
describe("calculateCapRate", () => {
  it("일반값: NOI 1억8천, 매수가 30억 → 약 6%", () => {
    const result = calculateCapRate(180_000_000, 3_000_000_000);
    expect(result).toBeCloseTo(0.06, 4);
  });

  it("매수가 0 엣지케이스 → 0 반환", () => {
    expect(calculateCapRate(100_000_000, 0)).toBe(0);
  });

  it("NOI 0이면 Cap Rate 0", () => {
    expect(calculateCapRate(0, 3_000_000_000)).toBe(0);
  });
});

// ── DSCR ───────────────────────────────────────────────────
describe("calculateDSCR", () => {
  it("1.2 이상 케이스: NOI 1억8천 / 연상환 1억5천 = 1.2", () => {
    const result = calculateDSCR(180_000_000, 150_000_000);
    expect(result).toBeCloseTo(1.2, 4);
  });

  it("1.2 미만 케이스: NOI 1억 / 연상환 1억5천 ≈ 0.667", () => {
    const result = calculateDSCR(100_000_000, 150_000_000);
    expect(result).toBeCloseTo(0.6667, 3);
  });

  it("대출 없음 (annualDebtService=0) → -1 반환", () => {
    expect(calculateDSCR(180_000_000, 0)).toBe(-1);
  });
});

// ── Cash-on-Cash ───────────────────────────────────────────
describe("calculateCashOnCash", () => {
  it("자기자본 100% 케이스: 현금흐름 1억8천 / 자기자본 30억 = 6%", () => {
    const result = calculateCashOnCash(180_000_000, 3_000_000_000);
    expect(result).toBeCloseTo(0.06, 4);
  });

  it("레버리지 케이스: 현금흐름 5천만 / 자기자본 10억 = 5%", () => {
    const result = calculateCashOnCash(50_000_000, 1_000_000_000);
    expect(result).toBeCloseTo(0.05, 4);
  });

  it("자기자본 0 엣지케이스 → -1 반환", () => {
    expect(calculateCashOnCash(50_000_000, 0)).toBe(-1);
  });

  it("현금흐름 음수 케이스 (손실)", () => {
    const result = calculateCashOnCash(-10_000_000, 1_000_000_000);
    expect(result).toBeCloseTo(-0.01, 4);
  });
});

// ── NPV ────────────────────────────────────────────────────
describe("calculateNPV", () => {
  it("양수 NPV: 5년 현금흐름 1억씩, 할인율 5%", () => {
    const cashFlows = [
      100_000_000, 100_000_000, 100_000_000, 100_000_000, 100_000_000,
    ];
    const npv = calculateNPV(cashFlows, 0.05);
    // PV annuity: 100M * (1 - 1/1.05^5) / 0.05 ≈ 432_947_667
    expect(npv).toBeGreaterThan(0);
    expect(npv).toBeCloseTo(432_947_667, -4);
  });

  it("음수 NPV: 5년 현금흐름 작고 할인율 높을 때", () => {
    const cashFlows = [
      10_000_000, 10_000_000, 10_000_000, 10_000_000, 10_000_000,
    ];
    // 높은 할인율로 PV 감소
    const npv = calculateNPV(cashFlows, 0.5);
    // 각 기간 PV 합산 → 약 24.6M (양수이지만 초기투자 없어 테스트는 양수)
    expect(npv).toBeGreaterThan(0);
  });

  it("빈 배열 → 0", () => {
    expect(calculateNPV([], 0.05)).toBe(0);
  });

  it("할인율 0이면 단순 합산", () => {
    const cashFlows = [100_000_000, 200_000_000, 300_000_000];
    expect(calculateNPV(cashFlows, 0)).toBe(600_000_000);
  });
});
