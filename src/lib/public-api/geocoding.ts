import type { GeocodingResult } from "@/types/index";
import { isMockMode, mockFetchGeocoding } from "./mock/index";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";

// Naver Cloud Platform 지오코딩 API (JSON 응답, fetchPublicApi 미사용)
const API_URL = "https://naveropenapi.apigw.ntruss.com/map-geocode/v2/geocode";
const CACHE_NAME = "geocoding";

type NaverGeocodingResponse = {
  status: string;
  meta?: { totalCount: number };
  addresses?: Array<{
    roadAddress: string;
    jibunAddress: string;
    x: string;
    y: string;
  }>;
};

export async function fetchGeocoding(
  address: string,
): Promise<GeocodingResult | null> {
  if (isMockMode()) return mockFetchGeocoding(address);

  const cacheKey = buildCacheKey({ address });
  const cached = await getCachedResponse<GeocodingResult>(CACHE_NAME, cacheKey);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5_000);

    const url = `${API_URL}?query=${encodeURIComponent(address)}`;
    const response = await fetch(url, {
      headers: {
        "X-NCP-APIGW-API-KEY-ID":
          process.env.NEXT_PUBLIC_NAVER_MAPS_CLIENT_ID ?? "",
        "X-NCP-APIGW-API-KEY": process.env.NAVER_MAPS_CLIENT_SECRET ?? "",
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      console.warn("[fetchGeocoding] HTTP 오류:", response.status);
      return null;
    }

    const data: NaverGeocodingResponse = await response.json();

    if (data.status !== "OK" || !data.addresses?.length) {
      console.warn("[fetchGeocoding] 주소 검색 결과 없음:", address);
      return null;
    }

    const first = data.addresses[0];
    if (!first) return null;

    const result: GeocodingResult = {
      lat: parseFloat(first.y),
      lng: parseFloat(first.x),
      roadAddress: first.roadAddress || undefined,
      jibunAddress: first.jibunAddress || undefined,
    };

    await setCachedResponse(CACHE_NAME, cacheKey, result);
    return result;
  } catch (e) {
    console.warn("[fetchGeocoding] 실패:", e);
    return null;
  }
}
