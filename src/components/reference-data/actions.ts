"use server";

import type {
  BuildingAutofillResult,
  NearbyTransactionResult,
  LeaseTransactionItem,
} from "@/types/index";
import { fetchGeocoding } from "@/lib/public-api/geocoding";
import { fetchBuildingRegister } from "@/lib/public-api/building-register";
import { fetchLandRegister } from "@/lib/public-api/land-register";
import { fetchLandPrice } from "@/lib/public-api/land-price";
import { fetchZoning } from "@/lib/public-api/zoning";
import { fetchBuildingStandardPrice } from "@/lib/public-api/building-standard-price";
import { fetchRealTransactions } from "@/lib/public-api/real-transaction";
import { fetchLeaseTransactions } from "@/lib/public-api/lease-transaction";

// ── 건물 정보 통합 조회 ─────────────────────────────────────────
// geocoding 실패 시에만 error 반환, 나머지 API 실패는 해당 필드 undefined 처리
export async function fetchBuildingInfo(
  address: string,
): Promise<{ data: BuildingAutofillResult } | { error: string }> {
  const geocoding = await fetchGeocoding(address);
  if (!geocoding) {
    return { error: "주소를 찾을 수 없습니다." };
  }

  const [
    buildingResult,
    landResult,
    landPriceResult,
    zoningResult,
    standardPriceResult,
  ] = await Promise.allSettled([
    fetchBuildingRegister(address),
    fetchLandRegister(address),
    fetchLandPrice(address),
    fetchZoning(geocoding.lat, geocoding.lng),
    fetchBuildingStandardPrice(address),
  ]);

  const buildingInfo =
    buildingResult.status === "fulfilled" && buildingResult.value
      ? buildingResult.value
      : undefined;

  const standardPriceRaw =
    standardPriceResult.status === "fulfilled" && standardPriceResult.value
      ? standardPriceResult.value
      : undefined;

  // 총 시가표준액 = 원/㎡ × 건축면적(㎡)
  const standardPriceWithTotal =
    standardPriceRaw?.standardPricePerSqm !== undefined &&
    buildingInfo?.totalArea !== undefined
      ? {
          standardPricePerSqm: standardPriceRaw.standardPricePerSqm,
          standardPriceTotal: Math.round(
            standardPriceRaw.standardPricePerSqm * buildingInfo.totalArea,
          ),
        }
      : standardPriceRaw;

  const data: BuildingAutofillResult = {
    geocoding,
    building: buildingInfo,
    land:
      landResult.status === "fulfilled" && landResult.value
        ? landResult.value
        : undefined,
    landPrice:
      landPriceResult.status === "fulfilled" && landPriceResult.value
        ? landPriceResult.value
        : undefined,
    zoning:
      zoningResult.status === "fulfilled" && zoningResult.value
        ? zoningResult.value
        : undefined,
    standardPrice: standardPriceWithTotal,
  };

  if (buildingResult.status === "rejected") {
    console.warn(
      "[fetchBuildingInfo] buildingRegister 실패:",
      buildingResult.reason,
    );
  }
  if (landResult.status === "rejected") {
    console.warn("[fetchBuildingInfo] landRegister 실패:", landResult.reason);
  }
  if (landPriceResult.status === "rejected") {
    console.warn("[fetchBuildingInfo] landPrice 실패:", landPriceResult.reason);
  }
  if (zoningResult.status === "rejected") {
    console.warn("[fetchBuildingInfo] zoning 실패:", zoningResult.reason);
  }
  if (standardPriceResult.status === "rejected") {
    console.warn(
      "[fetchBuildingInfo] standardPrice 실패:",
      standardPriceResult.reason,
    );
  }

  return { data };
}

// ── 주변 실거래가 조회 ──────────────────────────────────────────
// geocoding 실패 시 빈 배열 반환 (error 없음)
export async function fetchNearbyTransactions(
  address: string,
  radius: number = 500,
): Promise<{ data: NearbyTransactionResult }> {
  const geocoding = await fetchGeocoding(address);
  if (!geocoding) {
    return { data: { realTransactions: [], leaseTransactions: [] } };
  }

  const [realResult, leaseResult] = await Promise.allSettled([
    fetchRealTransactions(geocoding.lat, geocoding.lng, radius),
    fetchLeaseTransactions(address),
  ]);

  if (realResult.status === "rejected") {
    console.warn(
      "[fetchNearbyTransactions] realTransactions 실패:",
      realResult.reason,
    );
  }
  if (leaseResult.status === "rejected") {
    console.warn(
      "[fetchNearbyTransactions] leaseTransactions 실패:",
      leaseResult.reason,
    );
  }

  return {
    data: {
      realTransactions:
        realResult.status === "fulfilled" ? realResult.value : [],
      leaseTransactions:
        leaseResult.status === "fulfilled" ? leaseResult.value : [],
      geocoding,
    },
  };
}

// ── 주변 임대료 조회 ────────────────────────────────────────────
// 실패 시 빈 배열 반환
export async function fetchNearbyLeaseRates(
  address: string,
): Promise<{ data: LeaseTransactionItem[] }> {
  try {
    const result = await fetchLeaseTransactions(address);
    return { data: result };
  } catch (e) {
    console.warn("[fetchNearbyLeaseRates] 실패:", e);
    return { data: [] };
  }
}
