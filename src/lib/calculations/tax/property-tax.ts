// ── 재산세 / 종합부동산세 계산 (2026년 세율 기준) ──────────
// officialLandPrice: 개별공시지가 (원)
// buildingStandardPrice: 건물 시가표준액 (원)
// aggregationType: 종부세 합산 유형 (상업용은 별도합산, 나대지는 종합합산)
// 반환: 연간 보유세 합계 (재산세 + 종부세, 원)

// 종부세 합산 유형
// 'separate'      : 별도합산 — 꼬마빌딩 등 상업용 건물 부속 토지 (기본공제 80억)
// 'comprehensive' : 종합합산 — 나대지, 잡종지 등 (기본공제 5억)
export type AggregationType = "separate" | "comprehensive";

// 누진세율 구간 적용 헬퍼
function applyProgressiveRate(
  base: number,
  brackets: { limit: number; rate: number; deduction: number }[],
): number {
  for (const { limit, rate, deduction } of brackets) {
    if (base <= limit) {
      return Math.round(base * rate - deduction);
    }
  }
  // 최고 구간
  const last = brackets[brackets.length - 1];
  return Math.round(base * last.rate - last.deduction);
}

// ── 토지 재산세 (별도합산 과세 — 상업용 건물 부속 토지 기준) ─
// 과세표준 = 공시지가 * 공정시장가액비율(70%)
function calculateLandPropertyTax(officialLandPrice: number): number {
  const taxBase = Math.round(officialLandPrice * 0.7);

  // 별도합산 과세 토지 재산세 세율 (2026)
  const brackets = [
    { limit: 200_000_000, rate: 0.002, deduction: 0 },
    { limit: 1_000_000_000, rate: 0.003, deduction: 200_000 },
    { limit: Infinity, rate: 0.004, deduction: 1_200_000 },
  ];

  const tax = applyProgressiveRate(taxBase, brackets);
  // 도시지역분: 재산세액의 14%
  const urbanTax = Math.round(tax * 0.14);
  // 지방교육세: 재산세액의 20%
  const educationTax = Math.round(tax * 0.2);
  return tax + urbanTax + educationTax;
}

// ── 건물 재산세 (일반건축물 — 상업용 단일세율) ────────────
// 과세표준 = 시가표준액 * 공정시장가액비율(60%)
// 주택이 아닌 일반건축물(상업용): 단일세율 0.25%
function calculateBuildingPropertyTax(buildingStandardPrice: number): number {
  const taxBase = Math.round(buildingStandardPrice * 0.6);

  // 일반건축물(상업용) 단일세율 0.25%
  const tax = Math.round(taxBase * 0.0025);
  // 도시지역분: 재산세액의 14%
  const urbanTax = Math.round(tax * 0.14);
  // 지방교육세: 재산세액의 20%
  const educationTax = Math.round(tax * 0.2);
  return tax + urbanTax + educationTax;
}

// ── 종합부동산세 ───────────────────────────────────────────
// aggregationType에 따라 공제액·세율 구간이 달라짐
function calculateComprehensivePropertyTax(
  officialLandPrice: number,
  aggregationType: AggregationType,
): number {
  if (aggregationType === "separate") {
    // ── 별도합산 과세 토지 (상업용 건물 부속 토지) ───────
    // 기본공제: 80억, 세율: 0.5% / 0.6% / 0.7%
    const BASIC_DEDUCTION = 8_000_000_000; // 80억
    const taxBase = officialLandPrice - BASIC_DEDUCTION;

    if (taxBase <= 0) return 0;

    const brackets = [
      { limit: 1_500_000_000, rate: 0.005, deduction: 0 }, // 15억 이하
      { limit: 4_500_000_000, rate: 0.006, deduction: 1_500_000 }, // 45억 이하
      { limit: Infinity, rate: 0.007, deduction: 6_000_000 }, // 초과
    ];

    const tax = applyProgressiveRate(taxBase, brackets);
    const agriculturalTax = Math.round(tax * 0.2); // 농어촌특별세 20%
    return Math.max(0, tax + agriculturalTax);
  } else {
    // ── 종합합산 과세 토지 (나대지, 잡종지 등) ───────────
    // 기본공제: 5억, 세율: 1% / 2% / 3%
    const BASIC_DEDUCTION = 500_000_000; // 5억
    const taxBase = officialLandPrice - BASIC_DEDUCTION;

    if (taxBase <= 0) return 0;

    const brackets = [
      { limit: 1_500_000_000, rate: 0.01, deduction: 0 },
      { limit: 4_500_000_000, rate: 0.02, deduction: 15_000_000 },
      { limit: Infinity, rate: 0.03, deduction: 60_000_000 },
    ];

    const tax = applyProgressiveRate(taxBase, brackets);
    const agriculturalTax = Math.round(tax * 0.2); // 농어촌특별세 20%
    return Math.max(0, tax + agriculturalTax);
  }
}

// ── 통합 보유세 계산 ───────────────────────────────────────
// aggregationType 기본값: 'separate' (꼬마빌딩 상업용 기준)
export function calculatePropertyTax(
  officialLandPrice: number,
  buildingStandardPrice: number,
  aggregationType: AggregationType = "separate",
): number {
  const landTax = calculateLandPropertyTax(officialLandPrice);
  const buildingTax = calculateBuildingPropertyTax(buildingStandardPrice);
  const comprehensiveTax = calculateComprehensivePropertyTax(
    officialLandPrice,
    aggregationType,
  );

  return landTax + buildingTax + comprehensiveTax;
}
