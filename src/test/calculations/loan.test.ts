import { describe, it, expect } from "vitest";
import {
  calculateLoanSchedule,
  calculateAnnualDebtService,
} from "@/lib/calculations/loan";

// 엑셀 PMT(4%/12, 240, -300000000) = 1,817,928
// 오차 허용 1% → ±18,179

describe("calculateLoanSchedule — 원리금균등(equal_payment)", () => {
  const loanAmount = 300_000_000;
  const annualRate = 0.04;
  const termMonths = 240;
  const gracePeriods = 0;

  it("스케줄 길이가 termMonths와 일치", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "equal_payment",
    );
    expect(schedule.length).toBe(240);
  });

  it("첫 달 납입액이 엑셀 PMT 대비 1% 이내 (1,817,928 ± 18,179)", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "equal_payment",
    );
    const firstPayment = schedule[0].payment;
    expect(firstPayment).toBeGreaterThan(1_817_928 * 0.99);
    expect(firstPayment).toBeLessThan(1_817_928 * 1.01);
  });

  it("마지막 달 잔여원금이 0에 근접 (±10,000원)", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "equal_payment",
    );
    const lastBalance = schedule[schedule.length - 1].balance;
    expect(Math.abs(lastBalance)).toBeLessThan(10_000);
  });

  it("첫 달 이자 = 3억 * 4% / 12 = 1,000,000", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "equal_payment",
    );
    expect(schedule[0].interest).toBe(1_000_000);
  });

  it("거치기간 24개월 포함 시 스케줄 길이 240", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      24,
      "equal_payment",
    );
    expect(schedule.length).toBe(240);
    // 거치 기간 중 원금 0
    expect(schedule[0].principal).toBe(0);
    expect(schedule[23].principal).toBe(0);
    // 거치 종료 후 원금 납입 시작
    expect(schedule[24].principal).toBeGreaterThan(0);
  });
});

describe("calculateLoanSchedule — 원금균등(equal_principal)", () => {
  const loanAmount = 300_000_000;
  const annualRate = 0.04;
  const termMonths = 240;
  const gracePeriods = 0;

  it("스케줄 길이가 termMonths와 일치", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "equal_principal",
    );
    expect(schedule.length).toBe(240);
  });

  it("매월 고정 원금 = 3억 / 240 = 1,250,000", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "equal_principal",
    );
    // 첫 달 원금
    expect(schedule[0].principal).toBe(1_250_000);
  });

  it("첫 달 납입액 > 마지막 달 납입액 (이자 감소)", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "equal_principal",
    );
    expect(schedule[0].payment).toBeGreaterThan(
      schedule[schedule.length - 1].payment,
    );
  });

  it("마지막 달 잔여원금 0", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "equal_principal",
    );
    expect(schedule[schedule.length - 1].balance).toBe(0);
  });
});

describe("calculateLoanSchedule — 만기일시(bullet)", () => {
  const loanAmount = 300_000_000;
  const annualRate = 0.04;
  const termMonths = 60;
  const gracePeriods = 0;

  it("만기 전 달까지 원금 0, 마지막 달 원금 = 대출 원금", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "bullet",
    );
    // 마지막 달 이전 모든 원금 0
    for (let i = 0; i < schedule.length - 1; i++) {
      expect(schedule[i].principal).toBe(0);
    }
    // 마지막 달 원금 = 전체 대출금
    expect(schedule[schedule.length - 1].principal).toBe(loanAmount);
  });

  it("매월 이자 = 3억 * 4% / 12 = 1,000,000 (원금 감소 없으므로 고정)", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      gracePeriods,
      "bullet",
    );
    // 마지막 달 제외 이자 고정
    for (let i = 0; i < schedule.length - 1; i++) {
      expect(schedule[i].interest).toBe(1_000_000);
    }
  });

  it("거치기간 12개월 + 만기일시 48개월 = 총 60개월", () => {
    const schedule = calculateLoanSchedule(
      loanAmount,
      annualRate,
      termMonths,
      12,
      "bullet",
    );
    expect(schedule.length).toBe(60);
    // 거치기간(1~12): 원금 0
    expect(schedule[0].principal).toBe(0);
    expect(schedule[11].principal).toBe(0);
    // 마지막 달 원금 상환
    expect(schedule[59].principal).toBe(loanAmount);
    expect(schedule[59].balance).toBe(0);
  });
});

describe("calculateAnnualDebtService", () => {
  it("첫 해 12개월 납입액 합산", () => {
    const schedule = calculateLoanSchedule(
      300_000_000,
      0.04,
      240,
      0,
      "equal_payment",
    );
    const annualDebtService = calculateAnnualDebtService(schedule);
    // 월 약 1,817,928 * 12 ≈ 21,815,136
    expect(annualDebtService).toBeGreaterThan(21_000_000);
    expect(annualDebtService).toBeLessThan(22_500_000);
  });

  it("빈 스케줄 → 0", () => {
    expect(calculateAnnualDebtService([])).toBe(0);
  });
});
