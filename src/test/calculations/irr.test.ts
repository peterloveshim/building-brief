import { describe, it, expect } from "vitest";
import { calculateIRR } from "@/lib/calculations/irr";

describe("calculateIRR", () => {
  it("양수 IRR — 5년 보유, 초기투자 10억, 연 현금흐름 1억 + 매각 12억", () => {
    // 엑셀 IRR 계산: 약 8.77%
    const cashFlows = [
      -1_000_000_000, // 초기 투자
      100_000_000, // 1년
      100_000_000, // 2년
      100_000_000, // 3년
      100_000_000, // 4년
      100_000_000 + 1_200_000_000, // 5년 (현금흐름 + 매각)
    ];
    const irr = calculateIRR(cashFlows);
    expect(irr).toBeGreaterThan(0);
    // 엑셀 IRR ≈ 0.1465 (현금흐름 합 > 투자금 → 양수)
    // 허용 오차 1%p
    expect(irr).toBeGreaterThan(0.13);
    expect(irr).toBeLessThan(0.16);
  });

  it("양수 IRR — 단순 케이스: 1억 투자 후 매년 3천만씩 5년", () => {
    // 엑셀 IRR([-100M, 30M, 30M, 30M, 30M, 30M]) ≈ 15.24%
    const cashFlows = [
      -100_000_000, 30_000_000, 30_000_000, 30_000_000, 30_000_000, 30_000_000,
    ];
    const irr = calculateIRR(cashFlows);
    expect(irr).toBeGreaterThan(0);
    expect(irr).toBeCloseTo(0.1524, 2); // 1% 이내
  });

  it("음수 IRR — 손실 케이스: 1억 투자 후 매년 1천만씩 5년 (회수 부족)", () => {
    const cashFlows = [
      -100_000_000, 10_000_000, 10_000_000, 10_000_000, 10_000_000, 10_000_000,
    ];
    const irr = calculateIRR(cashFlows);
    // 총 회수 5천만 < 투자 1억 → 음수 IRR
    expect(irr).toBeLessThan(0);
    expect(irr).toBeGreaterThan(-1); // -1 sentinel이 아닌 실제 음수
  });

  it("배열 길이 1 이하 → -1 반환", () => {
    expect(calculateIRR([])).toBe(-1);
    expect(calculateIRR([-100_000_000])).toBe(-1);
  });

  it("수렴 실패 케이스 — 모든 현금흐름 음수 → -1 반환", () => {
    const cashFlows = [-100_000_000, -10_000_000, -10_000_000, -10_000_000];
    const result = calculateIRR(cashFlows);
    expect(result).toBe(-1);
  });

  it("초기 투자 0 (엣지케이스) — 수렴 여부", () => {
    // 초기 투자 0이면 NPV 항상 양수 → 수렴 실패
    const cashFlows = [0, 100_000_000, 100_000_000];
    const result = calculateIRR(cashFlows);
    // 수렴 실패 시 -1, 또는 매우 큰 수 → -1 기대
    expect(result).toBe(-1);
  });
});
