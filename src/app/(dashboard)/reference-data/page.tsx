"use client";

import { useState } from "react";
import { AddressSearch } from "@/components/property/AddressSearch";
import { NaverMapView } from "@/components/property/NaverMapView";
import { BuildingInfoCard } from "@/components/property/BuildingInfoCard";
import { NearbyTransactionList } from "@/components/property/NearbyTransactionList";
import type {
  BuildingAutofillResult,
  RealTransactionItem,
  LeaseTransactionItem,
} from "@/types/index";

// Mock 데이터 (USE_MOCK_PUBLIC_API=true 환경에서 실제 API 호출 시 이와 유사한 결과 반환)
const MOCK_BUILDING_INFO: BuildingAutofillResult = {
  geocoding: { lat: 37.5012, lng: 127.0396 },
  building: {
    address: "서울특별시 강남구 테헤란로 427",
    mainUsage: "근린생활시설",
    floors: 6,
    totalArea: 1248.5,
    builtYear: 2008,
  },
  land: { landArea: 312.0, landCategory: "대" },
  landPrice: { officialLandPrice: 18_500_000, priceYear: 2025 },
  zoning: { zoningType: "일반상업지역", farLimit: 800, bcrLimit: 60 },
  standardPrice: { standardPriceTotal: 2_480_000_000 },
};

const MOCK_REAL_TRANSACTIONS: RealTransactionItem[] = [
  {
    price: 8_500_000_000,
    area: 312.0,
    floor: 1,
    contractDate: "2024-11",
    buildingType: "상업용",
  },
  {
    price: 7_200_000_000,
    area: 280.5,
    floor: 2,
    contractDate: "2024-08",
    buildingType: "상업용",
  },
  {
    price: 9_100_000_000,
    area: 350.0,
    floor: 1,
    contractDate: "2024-05",
    buildingType: "상업용",
  },
];

const MOCK_LEASE_TRANSACTIONS: LeaseTransactionItem[] = [
  {
    deposit: 50_000_000,
    monthlyRent: 3_500_000,
    area: 85.2,
    contractDate: "2025-01",
  },
  {
    deposit: 30_000_000,
    monthlyRent: 2_800_000,
    area: 66.1,
    contractDate: "2024-12",
  },
  { deposit: 0, monthlyRent: 4_200_000, area: 112.5, contractDate: "2024-11" },
];

export default function ReferenceDataPage() {
  const [selectedAddress, setSelectedAddress] = useState("");
  const [buildingInfo, setBuildingInfo] =
    useState<BuildingAutofillResult | null>(null);
  const [realTransactions, setRealTransactions] = useState<
    RealTransactionItem[]
  >([]);
  const [leaseTransactions, setLeaseTransactions] = useState<
    LeaseTransactionItem[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleAddressSelect = async (address: string) => {
    setSelectedAddress(address);
    setIsLoading(true);

    try {
      const res = await fetch(
        `/api/property/autofill?address=${encodeURIComponent(address)}`,
      );

      if (res.ok) {
        const json = await res.json();
        setBuildingInfo(json.data);
      } else {
        // 인증 없는 환경에서는 Mock 데이터로 대체
        setBuildingInfo(MOCK_BUILDING_INFO);
      }

      // 실거래가는 Mock 데이터 사용 (API는 인증 필요)
      setRealTransactions(MOCK_REAL_TRANSACTIONS);
      setLeaseTransactions(MOCK_LEASE_TRANSACTIONS);
    } catch {
      setBuildingInfo(MOCK_BUILDING_INFO);
      setRealTransactions(MOCK_REAL_TRANSACTIONS);
      setLeaseTransactions(MOCK_LEASE_TRANSACTIONS);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadDemo = () => {
    setSelectedAddress("서울특별시 강남구 테헤란로 427");
    setBuildingInfo(MOCK_BUILDING_INFO);
    setRealTransactions(MOCK_REAL_TRANSACTIONS);
    setLeaseTransactions(MOCK_LEASE_TRANSACTIONS);
  };

  return (
    <div className="mx-auto max-w-screen-2xl px-6 py-10">
      {/* 페이지 헤더 */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            Phase 2 — Reference Data
          </p>
          <h1 className="mt-1 text-2xl font-bold text-(--color-foreground)">
            건물 정보 자동 채움
          </h1>
          <p className="mt-1 text-sm text-(--color-muted)">
            주소를 입력하면 공공데이터 API로 건물 정보를 자동으로 조회합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLoadDemo}
          className="rounded-none border border-(--color-border) bg-white px-4 py-2 text-sm font-medium text-(--color-foreground) hover:bg-(--color-surface)"
        >
          데모 데이터 로드
        </button>
      </div>

      {/* 주소 검색 */}
      <div className="mb-6 border border-(--color-border) bg-white p-4">
        <label className="mb-2 block text-sm font-medium text-(--color-foreground)">
          주소 검색
        </label>
        <AddressSearch
          onSelect={handleAddressSelect}
          placeholder="예: 서울특별시 강남구 테헤란로 427"
          className="max-w-xl"
        />
        {selectedAddress && (
          <p className="mt-2 text-xs text-(--color-muted)">
            선택된 주소:{" "}
            <span className="font-medium text-(--color-foreground)">
              {selectedAddress}
            </span>
          </p>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-12 text-sm text-(--color-muted)">
          건물 정보를 불러오는 중...
        </div>
      )}

      {!isLoading && buildingInfo && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* 지도 + 건물 정보 */}
          <div className="flex flex-col gap-6 lg:col-span-1">
            <NaverMapView
              center={buildingInfo.geocoding}
              markers={
                buildingInfo.geocoding
                  ? [
                      {
                        lat: buildingInfo.geocoding.lat,
                        lng: buildingInfo.geocoding.lng,
                        label: selectedAddress,
                        type: "building",
                      },
                    ]
                  : []
              }
            />
            <BuildingInfoCard
              data={buildingInfo}
              onDataChange={(updated) => setBuildingInfo(updated)}
            />
          </div>

          {/* 실거래가 리스트 */}
          <div className="lg:col-span-2">
            <NearbyTransactionList
              realTransactions={realTransactions}
              leaseTransactions={leaseTransactions}
            />
          </div>
        </div>
      )}

      {!isLoading && !buildingInfo && (
        <div className="flex flex-col items-center justify-center border border-dashed border-(--color-border) bg-white py-24 text-center">
          <p className="text-sm font-medium text-(--color-foreground)">
            주소를 검색하거나 데모 데이터를 로드하세요
          </p>
          <p className="mt-1 text-xs text-(--color-muted)">
            공공데이터 API가 연결되면 실제 건물 정보가 표시됩니다.
          </p>
          <button
            type="button"
            onClick={handleLoadDemo}
            className="mt-6 rounded-none bg-(--color-foreground) px-5 py-2 text-sm font-medium text-white hover:bg-foreground/90"
          >
            데모 데이터 로드
          </button>
        </div>
      )}
    </div>
  );
}
