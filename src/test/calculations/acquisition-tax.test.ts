import { describe, it, expect } from "vitest";
import {
  calculateAcquisitionTax,
  calculateBrokerageFee,
} from "@/lib/calculations/tax/acquisition-tax";

// ── 취득세 ─────────────────────────────────────────────────
describe("calculateAcquisitionTax", () => {
  it("30억 상업용 건물: 취득세 4.6% = 138,000,000원", () => {
    // 취득세 4.0% + 지방교육세 0.4% + 농특세 0.2% = 4.6%
    expect(calculateAcquisitionTax(3_000_000_000)).toBe(138_000_000);
  });

  it("10억 물건: 4.6% = 46,000,000원", () => {
    expect(calculateAcquisitionTax(1_000_000_000)).toBe(46_000_000);
  });

  it("매수가 0 → 0원", () => {
    expect(calculateAcquisitionTax(0)).toBe(0);
  });

  it("음수 매수가 → 0원", () => {
    expect(calculateAcquisitionTax(-1_000_000)).toBe(0);
  });
});

it("법인 — 임대 목적 (과밀억제권역 아님): 개인과 동일 4.6%", () => {
  const individual = calculateAcquisitionTax(
    3_000_000_000,
    0.046,
    "individual",
  );
  const corporation = calculateAcquisitionTax(
    3_000_000_000,
    0.046,
    "corporation",
    false,
  );
  expect(corporation).toBe(individual);
  expect(corporation).toBe(138_000_000);
});

it("법인 — 과밀억제권역 일반 취득(§13 ②): 중과세율 8.6%", () => {
  // 30억 * 8.6% = 258,000,000 (표준세율 8% + 교육세 0.4% + 농특세 0.2%)
  const tax = calculateAcquisitionTax(
    3_000_000_000,
    0.046,
    "corporation",
    true,
  );
  expect(tax).toBe(258_000_000);
});

it("법인 중과 vs 일반: 중과세액이 약 1.87배", () => {
  // 8.6% / 4.6% ≈ 1.87
  const normal = calculateAcquisitionTax(
    3_000_000_000,
    0.046,
    "corporation",
    false,
  );
  const heavy = calculateAcquisitionTax(
    3_000_000_000,
    0.046,
    "corporation",
    true,
  );
  expect(heavy / normal).toBeCloseTo(1.87, 1);
});

// ── 중개수수료 ─────────────────────────────────────────────
describe("calculateBrokerageFee", () => {
  it("30억 거래: 상한 0.9% = 27,000,000원", () => {
    expect(calculateBrokerageFee(3_000_000_000)).toBe(27_000_000);
  });

  it("10억 거래: 0.9% = 9,000,000원", () => {
    expect(calculateBrokerageFee(1_000_000_000)).toBe(9_000_000);
  });

  it("매수가 0 → 0원", () => {
    expect(calculateBrokerageFee(0)).toBe(0);
  });
});
