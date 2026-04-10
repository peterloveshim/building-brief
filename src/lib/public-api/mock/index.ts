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

import {
  MOCK_BUILDING_REGISTER,
  MOCK_LAND_REGISTER,
  MOCK_LAND_PRICE,
  MOCK_STANDARD_PRICE,
  MOCK_ZONING,
  MOCK_GEOCODING,
  MOCK_REAL_TRANSACTIONS,
  MOCK_LEASE_TRANSACTIONS,
  MOCK_AUTOFILL_RESULT,
} from "./fixtures";

// ── Mock 모드 활성화 여부 ──────────────────────────────────
export function isMockMode(): boolean {
  return process.env.USE_MOCK_PUBLIC_API === "true";
}

// ── 딜레이 유틸 (실제 API 레이턴시 시뮬레이션) ────────────
const delay = (ms: number): Promise<void> =>
  new Promise((r) => setTimeout(r, ms));

// ── Mock 함수 ──────────────────────────────────────────────

export async function mockFetchBuildingRegister(
  _address: string,
): Promise<BuildingRegisterInfo> {
  await delay(300);
  return MOCK_BUILDING_REGISTER;
}

export async function mockFetchLandRegister(
  _address: string,
): Promise<LandRegisterInfo> {
  await delay(300);
  return MOCK_LAND_REGISTER;
}

export async function mockFetchLandPrice(
  _address: string,
): Promise<LandPriceInfo> {
  await delay(300);
  return MOCK_LAND_PRICE;
}

export async function mockFetchBuildingStandardPrice(
  _address: string,
): Promise<BuildingStandardPriceInfo> {
  await delay(300);
  return MOCK_STANDARD_PRICE;
}

export async function mockFetchZoning(
  _lat: number,
  _lng: number,
): Promise<ZoningInfo> {
  await delay(300);
  return MOCK_ZONING;
}

export async function mockFetchGeocoding(
  _address: string,
): Promise<GeocodingResult> {
  await delay(200);
  return MOCK_GEOCODING;
}

export async function mockFetchRealTransactions(
  _lat: number,
  _lng: number,
  _radius?: number,
): Promise<RealTransactionItem[]> {
  await delay(400);
  return MOCK_REAL_TRANSACTIONS;
}

export async function mockFetchLeaseTransactions(
  _address: string,
): Promise<LeaseTransactionItem[]> {
  await delay(400);
  return MOCK_LEASE_TRANSACTIONS;
}

export async function mockFetchBuildingInfo(
  _address: string,
): Promise<BuildingAutofillResult> {
  await delay(500);
  return MOCK_AUTOFILL_RESULT;
}
