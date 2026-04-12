import { describe, it, expect } from "vitest";
import {
  calculateGrossPotentialRent,
  calculateVacancyLoss,
  calculateNOI,
} from "@/lib/calculations/noi";
import type { LeaseUnit } from "@/types";

// ── 테스트 픽스처 ──────────────────────────────────────────
const makeUnit = (
  id: string,
  monthly_rent: number,
  is_vacant: boolean,
): LeaseUnit => ({
  id,
  property_id: "prop-1",
  floor: 1,
  unit_number: id,
  area: 50,
  monthly_rent,
  deposit: 0,
  is_vacant,
});

describe("calculateGrossPotentialRent", () => {
  it("정상 임대 — 공실 없음: 모든 호실 월세 합계 * 12", () => {
    const units = [
      makeUnit("A", 1_000_000, false),
      makeUnit("B", 1_500_000, false),
    ];
    // (1_000_000 + 1_500_000) * 12 = 30_000_000
    expect(calculateGrossPotentialRent(units)).toBe(30_000_000);
  });

  it("부분 공실 — is_vacant=true 호실 제외", () => {
    const units = [
      makeUnit("A", 1_000_000, false),
      makeUnit("B", 1_500_000, true), // 공실
    ];
    // 1_000_000 * 12 = 12_000_000
    expect(calculateGrossPotentialRent(units)).toBe(12_000_000);
  });

  it("전체 공실 — 결과 0", () => {
    const units = [
      makeUnit("A", 1_000_000, true),
      makeUnit("B", 1_500_000, true),
    ];
    expect(calculateGrossPotentialRent(units)).toBe(0);
  });

  it("빈 배열 — 결과 0", () => {
    expect(calculateGrossPotentialRent([])).toBe(0);
  });
});

describe("calculateVacancyLoss", () => {
  it("5% 공실률 적용", () => {
    expect(calculateVacancyLoss(30_000_000, 0.05)).toBe(1_500_000);
  });

  it("공실률 0% — 손실 없음", () => {
    expect(calculateVacancyLoss(30_000_000, 0)).toBe(0);
  });

  it("정수 반올림 처리", () => {
    // 30_000_001 * 0.05 = 1_500_000.05 → 1_500_000
    expect(calculateVacancyLoss(30_000_001, 0.05)).toBe(1_500_000);
  });
});

describe("calculateNOI", () => {
  it("정상 임대 케이스 — 공실 0, opexRatio 38%", () => {
    const units = [
      makeUnit("A", 1_000_000, false),
      makeUnit("B", 1_500_000, false),
    ];
    const result = calculateNOI(units, 0, 0.38);

    expect(result.grossRent).toBe(30_000_000);
    expect(result.vacancyLoss).toBe(0);
    expect(result.opex).toBe(11_400_000); // 30_000_000 * 0.38
    expect(result.noi).toBe(18_600_000); // 30_000_000 - 11_400_000
  });

  it("부분 공실 케이스 — is_vacant 제외 후 추가 vacancyRate 적용", () => {
    const units = [
      makeUnit("A", 1_000_000, false),
      makeUnit("B", 1_500_000, true), // is_vacant 공실
    ];
    // GPR = 1_000_000 * 12 = 12_000_000
    // vacancyLoss = 12_000_000 * 0.05 = 600_000
    // effectiveRent = 11_400_000
    // opex = 11_400_000 * 0.38 = 4_332_000
    // noi = 7_068_000
    const result = calculateNOI(units, 0.05, 0.38);

    expect(result.grossRent).toBe(12_000_000);
    expect(result.vacancyLoss).toBe(600_000);
    expect(result.opex).toBe(4_332_000);
    expect(result.noi).toBe(7_068_000);
  });

  it("전체 공실 케이스 — NOI 음수 (opex 없으므로 0)", () => {
    const units = [
      makeUnit("A", 1_000_000, true),
      makeUnit("B", 1_500_000, true),
    ];
    // GPR = 0, vacancyLoss = 0, opex = 0, noi = 0
    const result = calculateNOI(units, 0, 0.38);

    expect(result.grossRent).toBe(0);
    expect(result.vacancyLoss).toBe(0);
    expect(result.opex).toBe(0);
    expect(result.noi).toBe(0);
  });
});
