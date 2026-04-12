import type {
  BuildingRegisterInfo,
  LandRegisterInfo,
  LandPriceInfo,
  BuildingStandardPriceInfo,
  ZoningInfo,
  RealTransactionItem,
  LeaseTransactionItem,
  GeocodingResult,
  BuildingAutofillResult,
} from "@/types/index";

// ── 건축물대장 ─────────────────────────────────────────────
// 서울 강남구 테헤란로 427 기준 5층 근린생활시설
export const MOCK_BUILDING_REGISTER: BuildingRegisterInfo = {
  floors: 5,
  undergroundFloors: 1,
  totalArea: 820,
  mainUsage: "근린생활시설",
  builtYear: 2008,
  address: "서울특별시 강남구 테헤란로 427",
};

// ── 토지대장 ───────────────────────────────────────────────
export const MOCK_LAND_REGISTER: LandRegisterInfo = {
  landArea: 210,
  landCategory: "대",
  address: "서울특별시 강남구 역삼동 823-1",
};

// ── 개별공시지가 ───────────────────────────────────────────
// 강남 역삼동 일대 2024년 공시지가 (원/㎡)
export const MOCK_LAND_PRICE: LandPriceInfo = {
  officialLandPrice: 12500000,
  priceYear: 2024,
};

// ── 건물 시가표준액 ────────────────────────────────────────
// stdPrice 원본: 원/㎡, 총액은 reference-data/actions.ts에서 건축면적과 곱해 계산
// 850,000원/㎡ × 820㎡ = 697,000,000원 (약 6.97억)
export const MOCK_STANDARD_PRICE: BuildingStandardPriceInfo = {
  standardPricePerSqm: 850000,
  standardPriceTotal: 697000000,
};

// ── 용도지역 ───────────────────────────────────────────────
// 강남 테헤란로 일대: 일반상업지역
export const MOCK_ZONING: ZoningInfo = {
  zoningType: "일반상업지역",
  farLimit: 800,
  bcrLimit: 60,
};

// ── 지오코딩 ───────────────────────────────────────────────
export const MOCK_GEOCODING: GeocodingResult = {
  lat: 37.5012,
  lng: 127.0396,
  roadAddress: "서울특별시 강남구 테헤란로 427",
  jibunAddress: "서울특별시 강남구 역삼동 823-1",
};

// ── 실거래가 (3건) ─────────────────────────────────────────
// 강남 인근 근린상가 매매 실거래가 예시
export const MOCK_REAL_TRANSACTIONS: RealTransactionItem[] = [
  {
    price: 4200000000,
    area: 680,
    floor: 1,
    contractDate: "2024-09",
    buildingType: "근린생활시설",
  },
  {
    price: 3850000000,
    area: 610,
    floor: 1,
    contractDate: "2024-07",
    buildingType: "근린생활시설",
  },
  {
    price: 5100000000,
    area: 820,
    floor: 1,
    contractDate: "2024-05",
    buildingType: "상업용",
  },
];

// ── 임대차 실거래가 (3건) ──────────────────────────────────
// 강남 인근 상가 임대차 예시
export const MOCK_LEASE_TRANSACTIONS: LeaseTransactionItem[] = [
  {
    monthlyRent: 4500000,
    deposit: 50000000,
    area: 165,
    contractDate: "2024-10",
  },
  {
    monthlyRent: 3800000,
    deposit: 40000000,
    area: 132,
    contractDate: "2024-08",
  },
  {
    monthlyRent: 6200000,
    deposit: 80000000,
    area: 231,
    contractDate: "2024-06",
  },
];

// ── 자동 채움 전체 결과 ────────────────────────────────────
export const MOCK_AUTOFILL_RESULT: BuildingAutofillResult = {
  building: MOCK_BUILDING_REGISTER,
  land: MOCK_LAND_REGISTER,
  landPrice: MOCK_LAND_PRICE,
  zoning: MOCK_ZONING,
  standardPrice: MOCK_STANDARD_PRICE,
  geocoding: MOCK_GEOCODING,
};
