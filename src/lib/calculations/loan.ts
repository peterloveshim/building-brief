import type { RepaymentMethod } from "@/types";

// ── 월별 상환 내역 ──────────────────────────────────────────
export type LoanPayment = {
  month: number; // 납입 회차 (1부터 시작)
  principal: number; // 원금 상환액 (원)
  interest: number; // 이자 납입액 (원)
  payment: number; // 납입 총액 = principal + interest (원)
  balance: number; // 잔여 원금 (원)
};

// ── 대출 상환 스케줄 계산 ──────────────────────────────────
// loanAmount: 대출 원금 (원, 정수)
// annualRate: 연이율 (0~1, 예: 0.04 = 4%)
// termMonths: 대출 기간 (개월)
// gracePeriodMonths: 거치 기간 (개월, 이 기간 동안 이자만 납입)
// method: 상환 방식
export function calculateLoanSchedule(
  loanAmount: number,
  annualRate: number,
  termMonths: number,
  gracePeriodMonths: number,
  method: RepaymentMethod,
): LoanPayment[] {
  if (loanAmount === 0 || termMonths === 0) return [];

  const monthlyRate = annualRate / 12;
  const schedule: LoanPayment[] = [];
  let balance = loanAmount;

  // 거치 기간: 이자만 납입
  for (let month = 1; month <= gracePeriodMonths; month++) {
    const interest = Math.round(balance * monthlyRate);
    schedule.push({
      month,
      principal: 0,
      interest,
      payment: interest,
      balance,
    });
  }

  // 상환 기간
  const repaymentMonths = termMonths - gracePeriodMonths;

  if (method === "equal_payment") {
    // 원리금균등: PMT = P * r / (1 - (1+r)^-n)
    const pmt =
      monthlyRate === 0
        ? Math.round(balance / repaymentMonths)
        : Math.round(
            (balance * monthlyRate) /
              (1 - Math.pow(1 + monthlyRate, -repaymentMonths)),
          );

    for (let i = 0; i < repaymentMonths; i++) {
      const month = gracePeriodMonths + i + 1;
      const interest = Math.round(balance * monthlyRate);
      const principal = Math.min(pmt - interest, balance);
      balance = balance - principal;

      schedule.push({
        month,
        principal,
        interest,
        payment: principal + interest,
        balance,
      });
    }
  } else if (method === "equal_principal") {
    // 원금균등: 매월 고정 원금 = 잔여원금 / 남은 개월
    const fixedPrincipal = Math.round(balance / repaymentMonths);

    for (let i = 0; i < repaymentMonths; i++) {
      const month = gracePeriodMonths + i + 1;
      const interest = Math.round(balance * monthlyRate);
      // 마지막 달은 잔여 원금 전부 상환
      const principal = i === repaymentMonths - 1 ? balance : fixedPrincipal;
      balance = balance - principal;

      schedule.push({
        month,
        principal,
        interest,
        payment: principal + interest,
        balance,
      });
    }
  } else {
    // 만기일시(bullet): 전 기간 이자만, 만기월에 원금 전액
    for (let i = 0; i < repaymentMonths; i++) {
      const month = gracePeriodMonths + i + 1;
      const interest = Math.round(balance * monthlyRate);
      const isLastMonth = i === repaymentMonths - 1;
      const principal = isLastMonth ? balance : 0;
      balance = isLastMonth ? 0 : balance;

      schedule.push({
        month,
        principal,
        interest,
        payment: principal + interest,
        balance,
      });
    }
  }

  return schedule;
}

// ── 연간 원리금 상환액 계산 ────────────────────────────────
// 첫 해 12개월 납입액 합계
export function calculateAnnualDebtService(schedule: LoanPayment[]): number {
  return schedule.slice(0, 12).reduce((sum, p) => sum + p.payment, 0);
}
